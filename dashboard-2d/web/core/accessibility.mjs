/** App owns one status region. F4 does not create a live region. */
export function createStatusAnnouncer(region) {
  if (!region || region.nodeType !== 1) throw new TypeError('Elemen status diperlukan.');
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');
  let last = '';
  return {
    announce(message) {
      if (typeof message !== 'string') throw new TypeError('Pesan harus berupa teks.');
      if (message !== last) { region.textContent = message; last = message; }
    },
    clear() { region.textContent = ''; last = ''; }
  };
}
