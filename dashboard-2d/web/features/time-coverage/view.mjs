let nextId = 0;

export function mount(root, dispatch) {
  const doc = root.ownerDocument;
  const panel = doc.createElement('section');
  const id = `time-coverage-${++nextId}`;
  panel.className = 'time-coverage';
  panel.setAttribute('aria-labelledby', `${id}-title`);
  panel.innerHTML = `
    <header class="time-coverage__header">
      <div>
        <h2 id="${id}-title">Periode dan cakupan data</h2>
        <p>Cakupan sumber global, bukan jaminan data tersedia untuk tiap negara.</p>
      </div>
      <div class="time-coverage__controls" role="group" aria-label="Periode inklusif" hidden>
        <label>Dari <select name="startYear" aria-describedby="${id}-status"></select></label>
        <label>Sampai <select name="endYear" aria-describedby="${id}-status"></select></label>
        <button type="button" data-reset>Reset</button>
      </div>
    </header>
    <p class="time-coverage__status" id="${id}-status"></p>
    <div class="time-coverage__calendar" hidden>
      <ul class="time-coverage__years" aria-hidden="true"></ul>
      <p class="time-coverage__legend" aria-hidden="true">
        <span><i class="time-coverage__mark" data-covered="true"></i>Tersedia</span>
        <span><i class="time-coverage__mark" data-covered="false"></i>Tidak tersedia</span>
        <span><i class="time-coverage__mark" data-active="true"></i>Periode aktif</span>
      </p>
      <p class="time-coverage__missing"></p>
    </div>`;
  root.replaceChildren(panel);

  const controls = panel.querySelector('.time-coverage__controls');
  const start = controls.querySelector('[name="startYear"]');
  const end = controls.querySelector('[name="endYear"]');
  const reset = controls.querySelector('[data-reset]');
  const status = panel.querySelector('.time-coverage__status');
  const calendar = panel.querySelector('.time-coverage__calendar');
  const years = calendar.querySelector('.time-coverage__years');
  const missing = calendar.querySelector('.time-coverage__missing');

  const changePeriod = (event) => {
    if (event.target !== start && event.target !== end) return;
    dispatch({ type: 'SET_PERIOD', startYear: Number(start.value), endYear: Number(end.value) });
  };
  const resetPeriod = () => dispatch({ type: 'RESET' });
  controls.addEventListener('change', changePeriod);
  reset.addEventListener('click', resetPeriod);

  let optionMin, optionMax;
  let marks = [];
  return {
    render(model) {
      const { yearMin, yearMax, startYear, endYear } = model;
      controls.hidden = yearMin === undefined;
      if (!controls.hidden) {
        if (optionMin !== yearMin || optionMax !== yearMax) {
          const options = doc.createDocumentFragment();
          for (let year = yearMin; year <= yearMax; year++) {
            const option = doc.createElement('option');
            option.value = option.textContent = String(year);
            options.append(option);
          }
          start.replaceChildren(options.cloneNode(true));
          end.replaceChildren(options);
          optionMin = yearMin;
          optionMax = yearMax;
        }
        if (start.value !== String(startYear)) start.value = String(startYear);
        if (end.value !== String(endYear)) end.value = String(endYear);
      }

      const invalid = model.status === 'invalid-period';
      for (const select of [start, end]) {
        if (invalid) select.setAttribute('aria-invalid', 'true');
        else select.removeAttribute('aria-invalid');
      }
      status.dataset.error = String(invalid || model.status.endsWith('-error'));
      if (status.textContent !== model.message) status.textContent = model.message;
      calendar.hidden = !model.calendar;
      if (calendar.hidden) return;

      if (marks.length !== model.calendar.length || marks[0]?.textContent !== String(yearMin)) {
        const fragment = doc.createDocumentFragment();
        marks = model.calendar.map(({ year }) => {
          const item = doc.createElement('li');
          item.textContent = String(year);
          fragment.append(item);
          return item;
        });
        years.replaceChildren(fragment);
      }
      for (let index = 0; index < marks.length; index++) {
        const { covered, active } = model.calendar[index];
        const mark = marks[index];
        if (mark.dataset.covered !== String(covered)) mark.dataset.covered = String(covered);
        if (mark.dataset.active !== String(active)) mark.dataset.active = String(active);
      }
      const text = model.missingYears.length
        ? `Di periode aktif, data tidak tersedia untuk: ${model.missingYears.join(', ')}.`
        : 'Tidak ada tahun yang hilang dalam periode aktif.';
      if (missing.textContent !== text) missing.textContent = text;
    },
    destroy() {
      controls.removeEventListener('change', changePeriod);
      reset.removeEventListener('click', resetPeriod);
      panel.remove();
    },
  };
}
