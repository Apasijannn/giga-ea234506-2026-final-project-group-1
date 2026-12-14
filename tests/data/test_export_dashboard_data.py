import csv
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

from tools.export_dashboard_data import build_dashboard


FIXTURES = Path(__file__).resolve().parents[1] / "fixtures"
HEADER = ("eventid", "iyear", "region", "region_txt", "country", "country_txt", "ignored")
EVENTS = (
    ("199200000001", "1992", "1", "R", "1", "A", "quoted, with comma"),
    ("199200000002", "1992", "1", "R", "2", "B", ""),
    ("199400000001", "1994", "1", "R", "1", "A", ""),
    ("199400000002", "1994", "2", "S", "3", "Unknown", ""),
    ("199500000001", "1995", "1", "R", "1", "A", ""),
)


class DashboardExportTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.folder = Path(directory.name)
        self.events = self.folder / "events.csv"
        self.manifest = {
            "source": "Synthetic export test",
            "sourceUrl": "https://example.test/fixture",
            "release": "fixture-v1",
            "sourceSha256": "a" * 64,
            "coverageEvidence": "Synthetic source covers 1992, 1994 and 1995",
            "yearMin": 1992,
            "yearMax": 1995,
            "coveredYears": [1992, 1994, 1995],
            "positiveClassThresholds": [1, 21],
            "checks": {
                "totalIncidents": 5,
                "regionPeriod": {"regionId": "1", "startYear": 1992, "endYear": 1994, "incidents": 3},
                "countryYear": {"countryId": "1", "year": 1995, "incidents": 1},
            },
        }
        self.write_events(EVENTS)

    def write_events(self, events, header=HEADER):
        with self.events.open("w", encoding="utf-8-sig", newline="") as stream:
            writer = csv.writer(stream)
            writer.writerow(header)
            writer.writerows(events)

    def add_crosswalk(self, crosswalk):
        self.manifest["geometry"] = {
            "source": "Synthetic polygons",
            "release": "fixture-v1",
            "license": "Test fixture",
            "attribution": "Project team",
            "countryToGeometry": crosswalk,
        }
        return FIXTURES / "countries.geo.json"

    def test_export_preserves_observations_and_missing_values(self):
        self.write_events((*reversed(EVENTS), EVENTS[0]))
        dataset = build_dashboard(self.events, self.manifest)
        meta = dataset["meta"]
        self.assertEqual(meta["totalIncidents"], 5)
        self.assertEqual(meta["coveredYears"], [1992, 1994, 1995])
        self.assertEqual(meta["classBreaks"], [1, 21])
        self.assertEqual(meta["inputSha256"], hashlib.sha256(self.events.read_bytes()).hexdigest())
        self.assertNotIn(EVENTS[0][0], json.dumps(dataset))
        self.assertEqual([(r["year"], r["countryId"], r["incidents"]) for r in dataset["rows"]], [
            (1992, "1", 1), (1992, "2", 1), (1994, "1", 1), (1994, "3", 1), (1995, "1", 1),
        ])
        unknown = next(country for country in dataset["countries"] if country["countryId"] == "3")
        self.assertEqual(unknown, {"countryId": "3", "label": "Unknown", "regionId": "2", "geometryId": None})

    def test_rejects_conflicting_duplicate(self):
        previous = EVENTS[0]
        self.write_events((*EVENTS, (previous[0], "1994", *previous[2:])))
        with self.assertRaisesRegex(ValueError, "conflicting duplicate eventid"):
            build_dashboard(self.events, self.manifest)

    def test_rejects_country_region_inconsistency(self):
        self.write_events((*EVENTS, ("199500000002", "1995", "2", "S", "1", "A", "")))
        with self.assertRaisesRegex(ValueError, "conflicting label or region for country 1"):
            build_dashboard(self.events, self.manifest)

    def test_refuses_observations_outside_release_coverage(self):
        self.write_events((*EVENTS, ("199300000001", "1993", "1", "R", "1", "A", "")))
        with self.assertRaisesRegex(ValueError, "outside coveredYears: '1993'"):
            build_dashboard(self.events, self.manifest)

    def test_validates_empty_and_malformed_source(self):
        self.write_events(())
        with self.assertRaisesRegex(ValueError, "no observations"):
            build_dashboard(self.events, self.manifest)
        self.write_events((EVENTS[0][:-1],))
        with self.assertRaisesRegex(ValueError, "unexpected column count"):
            build_dashboard(self.events, self.manifest)
        self.write_events((("1.992e11", *EVENTS[0][1:]),))
        with self.assertRaisesRegex(ValueError, "invalid eventid"):
            build_dashboard(self.events, self.manifest)
        self.write_events(((*EVENTS[0][:5], "", ""),))
        with self.assertRaisesRegex(ValueError, "invalid region or country"):
            build_dashboard(self.events, self.manifest)

    def test_refuses_each_incorrect_independent_check(self):
        checks = self.manifest["checks"]
        for key, expected, message in (
            ("totalIncidents", 4, "Global"),
            ("regionPeriod", {**checks["regionPeriod"], "incidents": 2}, "Region-period"),
            ("countryYear", {**checks["countryYear"], "incidents": 2}, "Country-year"),
        ):
            with self.subTest(key=key):
                manifest = {**self.manifest, "checks": {**checks, key: expected}}
                with self.assertRaisesRegex(ValueError, f"{message} reconciliation failed"):
                    build_dashboard(self.events, manifest)

    def test_refuses_class_breaks_the_map_cannot_render(self):
        for breaks in ([2], [1, 1], [1, 20, 10], [1, 2, 3, 4, 5, 6]):
            with self.subTest(breaks=breaks):
                with self.assertRaisesRegex(ValueError, "positiveClassThresholds"):
                    build_dashboard(self.events, {**self.manifest, "positiveClassThresholds": breaks})

    def test_preserves_country_without_geometry(self):
        path = self.add_crosswalk({"1": "shape-a", "2": "shape-b"})
        dataset = build_dashboard(self.events, self.manifest, path)
        self.assertEqual([country["geometryId"] for country in dataset["countries"]], ["shape-a", "shape-b", None])
        self.assertEqual(dataset["meta"]["geometry"]["sha256"], hashlib.sha256(path.read_bytes()).hexdigest())
        self.assertTrue(any(row["countryId"] == "3" for row in dataset["rows"]))

    def test_rejects_ambiguous_and_dangling_geometry_links(self):
        for mapping, message in (
            ({"1": "shape-a", "2": "shape-a"}, "more than one country"),
            ({"1": "no-shape"}, "unknown geometry ID"),
            ({"9": "shape-a"}, "unknown country"),
        ):
            with self.subTest(mapping=mapping):
                path = self.add_crosswalk(mapping)
                with self.assertRaisesRegex(ValueError, message):
                    build_dashboard(self.events, self.manifest, path)

    def test_rejects_invalid_polygons_and_incomplete_provenance(self):
        path = self.folder / "bad.geo.json"
        good_path = self.add_crosswalk({"1": "shape-a"})
        geo = json.loads(good_path.read_text(encoding="utf-8"))
        geo["features"][0]["geometry"]["coordinates"][0][-1] = [1, 1]
        path.write_text(json.dumps(geo), encoding="utf-8")
        with self.assertRaisesRegex(ValueError, "Invalid Polygon or MultiPolygon"):
            build_dashboard(self.events, self.manifest, path)
        del self.manifest["geometry"]["license"]
        with self.assertRaisesRegex(ValueError, "Missing geometry provenance"):
            build_dashboard(self.events, self.manifest, good_path)

    def test_cli_emits_valid_json_and_keeps_output_on_bad_manifest(self):
        manifest_path = self.folder / "manifest.json"
        manifest_path.write_text(json.dumps(self.manifest), encoding="utf-8")
        output = self.folder / "dashboard.json"
        command = [sys.executable, "tools/export_dashboard_data.py", "--events", str(self.events),
                   "--manifest", str(manifest_path), "--output", str(output)]
        success = subprocess.run(command, capture_output=True, text=True, check=True)
        self.assertEqual(success.stderr, "")
        original = output.read_bytes()
        self.assertEqual(json.loads(original)["meta"]["totalIncidents"], 5)
        self.manifest["coveredYears"] = [1992, 1992, 1995]
        manifest_path.write_text(json.dumps(self.manifest), encoding="utf-8")
        failure = subprocess.run(command, capture_output=True, text=True)
        self.assertEqual(failure.returncode, 1)
        self.assertIn("coveredYears must be sorted, unique", failure.stderr)
        self.assertEqual(output.read_bytes(), original)

    def test_shared_fixture_reconciles_and_retains_explicit_zero(self):
        data = json.loads((FIXTURES / "dashboard.json").read_text(encoding="utf-8"))
        region_totals = {region["regionId"]: 0 for region in data["regions"]}
        values = {}
        for row in data["rows"]:
            key = (row["countryId"], row["year"])
            self.assertNotIn(key, values)
            values[key] = row["incidents"]
            region_totals[row["regionId"]] += row["incidents"]
        self.assertEqual(region_totals, {"R": 64, "S": 10})
        self.assertEqual(sum(region_totals.values()), data["meta"]["totalIncidents"])
        self.assertEqual(values["B", 1995], 0)
        self.assertNotIn(("C", 1992), values)
        self.assertNotIn(("A", 1993), values)
