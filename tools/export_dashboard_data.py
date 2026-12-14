"""Export dashboard v1 aggregates from an authorized GTD events CSV."""

import argparse
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re


COLUMNS = ("eventid", "iyear", "region", "region_txt", "country", "country_txt")
EVENT_ID = re.compile(r"[0-9]{12}")
SOURCE_CODE = re.compile(r"(?:0|-?[1-9][0-9]*)")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def is_year(value):
    return type(value) is int and 1000 <= value <= 9999


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def validate_manifest(manifest):
    require(isinstance(manifest, dict), "Release manifest must be an object")
    fields = ("source", "sourceUrl", "release", "sourceSha256", "coverageEvidence")
    require(all(is_text(manifest.get(field)) for field in fields), "Missing release provenance")
    require(re.fullmatch(r"[0-9a-fA-F]{64}", manifest["sourceSha256"]), "Invalid sourceSha256")
    low, high = manifest.get("yearMin"), manifest.get("yearMax")
    require(is_year(low) and is_year(high) and low <= high, "Invalid yearMin/yearMax")
    years = manifest.get("coveredYears")
    require(isinstance(years, list) and years and all(is_year(y) and low <= y <= high for y in years)
            and years == sorted(set(years)), "coveredYears must be sorted, unique and within bounds")
    thresholds = manifest.get("positiveClassThresholds")
    require(isinstance(thresholds, list) and 1 <= len(thresholds) <= 5 and thresholds[0] == 1
            and all(type(n) is int and n > 0 for n in thresholds)
            and thresholds == sorted(set(thresholds)),
            "positiveClassThresholds must contain 1–5 increasing bounds starting at 1")
    return set(years)


def aggregate(events_path, covered):
    seen, regions, countries = {}, {}, {}
    counts = Counter()
    with events_path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.reader(stream, strict=True)
        header = next(reader, [])
        require(set(COLUMNS).issubset(header) and len(header) == len(set(header)),
                "Missing or duplicate CSV headers; required: " + ", ".join(COLUMNS))
        indices = [header.index(col) for col in COLUMNS]
        for row in reader:
            if not row:
                continue
            location = f"CSV line {reader.line_num}"
            require(len(row) == len(header), f"{location}: unexpected column count")
            event, year, region, region_label, country, country_label = (row[i].strip() for i in indices)
            require(EVENT_ID.fullmatch(event), f"{location}: invalid eventid (expected 12 digits)")
            require(re.fullmatch(r"[0-9]{4}", year) and int(year) in covered,
                    f"{location}: iyear is invalid or outside coveredYears: {year!r}")
            require(SOURCE_CODE.fullmatch(region) and SOURCE_CODE.fullmatch(country)
                    and region_label and country_label, f"{location}: invalid region or country code/label")

            key = (int(year), region, country)
            signature = (key, region_label, country_label)
            if event in seen:
                require(seen[event] == signature, f"{location}: conflicting duplicate eventid {event}")
                continue
            require(regions.setdefault(region, region_label) == region_label,
                    f"{location}: conflicting labels for region {region}")
            require(countries.setdefault(country, (country_label, region)) == (country_label, region),
                    f"{location}: conflicting label or region for country {country}")
            seen[event] = signature
            counts[key] += 1
    require(seen, "Events CSV has no observations")
    return regions, countries, counts, len(seen)


def verify_checks(checks, counts, total, covered):
    require(isinstance(checks, dict), "Missing independent checks")
    expected_total = checks.get("totalIncidents")
    require(type(expected_total) is int and expected_total == total,
            f"Global reconciliation failed: expected {expected_total!r}, got {total}")

    regional = checks.get("regionPeriod")
    require(isinstance(regional, dict), "Missing regionPeriod check")
    start, end, region = regional.get("startYear"), regional.get("endYear"), regional.get("regionId")
    require(is_year(start) and is_year(end) and start <= end and is_text(region), "Invalid regionPeriod check")
    regional_count = sum(n for (year, rid, _), n in counts.items() if rid == region and start <= year <= end)
    expected = regional.get("incidents")
    require(type(expected) is int and expected > 0 and regional_count == expected,
            f"Region-period reconciliation failed: expected {expected!r}, got {regional_count}")

    annual = checks.get("countryYear")
    require(isinstance(annual, dict), "Missing countryYear check")
    year, country = annual.get("year"), annual.get("countryId")
    require(is_year(year) and year in covered and is_text(country), "Invalid countryYear check")
    annual_count = sum(n for (y, _, cid), n in counts.items() if y == year and cid == country)
    expected = annual.get("incidents")
    require(type(expected) is int and expected > 0 and annual_count == expected,
            f"Country-year reconciliation failed: expected {expected!r}, got {annual_count}")


def valid_position(position):
    return (isinstance(position, list) and len(position) >= 2
            and all(type(value) in (int, float) and abs(value) < float("inf") for value in position)
            and -180 <= position[0] <= 180 and -90 <= position[1] <= 90)


def valid_polygon(polygon):
    return isinstance(polygon, list) and bool(polygon) and all(
        isinstance(ring, list) and len(ring) >= 4 and ring[0] == ring[-1] and all(map(valid_position, ring))
        for ring in polygon
    )


def geometry_ids(path):
    collection = read_json(path)
    require(isinstance(collection, dict) and collection.get("type") == "FeatureCollection"
            and isinstance(collection.get("features"), list), "Expected a GeoJSON FeatureCollection")
    ids = set()
    for number, feature in enumerate(collection["features"], 1):
        require(isinstance(feature, dict) and feature.get("type") == "Feature",
                f"Invalid GeoJSON feature {number}")
        feature_id = feature.get("id")
        require(is_text(feature_id) or type(feature_id) is int, f"Missing GeoJSON Feature.id at feature {number}")
        feature_id = str(feature_id)
        require(feature_id not in ids, f"Duplicate GeoJSON ID: {feature_id}")
        geometry = feature.get("geometry")
        require(isinstance(geometry, dict), f"Missing geometry for {feature_id}")
        coords, kind = geometry.get("coordinates"), geometry.get("type")
        if kind == "MultiPolygon":
            valid = isinstance(coords, list) and bool(coords) and all(map(valid_polygon, coords))
        else:
            valid = kind == "Polygon" and valid_polygon(coords)
        require(valid, f"Invalid Polygon or MultiPolygon for {feature_id}")
        ids.add(feature_id)
    return ids


def validate_geometry(spec, path, countries):
    if spec is None and path is None:
        return {}, None
    require(isinstance(spec, dict) and path is not None, "Provide both manifest geometry and --geometry")
    provenance = ("source", "release", "license", "attribution")
    require(all(is_text(spec.get(field)) for field in provenance), "Missing geometry provenance")
    crosswalk = spec.get("countryToGeometry")
    require(isinstance(crosswalk, dict), "Missing countryToGeometry crosswalk")
    ids = geometry_ids(path)
    used = set()
    for country, feature in crosswalk.items():
        require(country in countries, f"Crosswalk refers to unknown country: {country}")
        require(is_text(feature) and feature in ids, f"Crosswalk for {country} has an unknown geometry ID")
        require(feature not in used, f"Geometry {feature} maps to more than one country")
        used.add(feature)
    meta = {field: spec[field] for field in provenance}
    meta["sha256"] = sha256(path)
    return crosswalk, meta


def build_dashboard(events_path, manifest, geometry_path=None):
    covered = validate_manifest(manifest)
    regions, countries, counts, total = aggregate(events_path, covered)
    verify_checks(manifest.get("checks"), counts, total, covered)
    crosswalk, geo_meta = validate_geometry(manifest.get("geometry"), geometry_path, countries)
    meta_keys = ("source", "sourceUrl", "release", "sourceSha256", "coverageEvidence", "yearMin", "yearMax",
                 "coveredYears")
    meta = {key: manifest[key] for key in meta_keys}
    meta.update(schemaVersion=1, inputSha256=sha256(events_path), totalIncidents=total,
                classBreaks=manifest["positiveClassThresholds"])
    if geo_meta is not None:
        meta["geometry"] = geo_meta
    return {
        "meta": meta,
        "regions": [{"regionId": region, "label": regions[region]} for region in sorted(regions)],
        "countries": [
            {"countryId": country, "label": label, "regionId": region, "geometryId": crosswalk.get(country)}
            for country, (label, region) in sorted(countries.items())
        ],
        "rows": [
            {"year": year, "regionId": region, "countryId": country, "incidents": counts[year, region, country]}
            for year, region, country in sorted(counts)
        ],
    }


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--events", required=True, type=Path)
    parser.add_argument("--manifest", required=True, type=Path)
    parser.add_argument("--geometry", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    try:
        inputs = (path.resolve() for path in (args.events, args.manifest, args.geometry) if path is not None)
        require(args.output.resolve() not in inputs, "Output must differ from all inputs")
        dashboard = build_dashboard(args.events, read_json(args.manifest), args.geometry)
        with args.output.open("w", encoding="utf-8", newline="\n") as stream:
            json.dump(dashboard, stream, ensure_ascii=False, separators=(",", ":"))
            stream.write("\n")
    except (OSError, ValueError, csv.Error) as error:
        parser.exit(1, f"Export failed: {error}\n")


if __name__ == "__main__":
    main()
