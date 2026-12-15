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
    <p class="time-coverage__missing" hidden></p>`;
  root.replaceChildren(panel);

  const controls = panel.querySelector('.time-coverage__controls');
  const start = controls.querySelector('[name="startYear"]');
  const end = controls.querySelector('[name="endYear"]');
  const reset = controls.querySelector('[data-reset]');
  const status = panel.querySelector('.time-coverage__status');
  const missing = panel.querySelector('.time-coverage__missing');

  const changePeriod = (event) => {
    if (event.target !== start && event.target !== end) return;
    dispatch({ type: 'SET_PERIOD', startYear: Number(start.value), endYear: Number(end.value) });
  };
  const resetPeriod = () => dispatch({ type: 'RESET' });
  controls.addEventListener('change', changePeriod);
  reset.addEventListener('click', resetPeriod);

  let optionMin, optionMax;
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
      const missingYears = model.missingYears;
      const text = missingYears?.length
        ? `Di periode aktif, data tidak tersedia untuk: ${missingYears.join(', ')}.`
        : '';
      missing.hidden = !text;
      if (missing.textContent !== text) missing.textContent = text;
    },
    destroy() {
      controls.removeEventListener('change', changePeriod);
      reset.removeEventListener('click', resetPeriod);
      panel.remove();
    },
  };
}
