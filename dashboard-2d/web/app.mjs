export function getDashboardRoots(page) {
  function requireSlot(id) {
    const matches = page.querySelectorAll(`#${id}`);
    if (matches.length !== 1) {
      throw new Error(`Slot #${id} harus ada tepat satu kali (ditemukan ${matches.length}).`);
    }
    return matches[0];
  }

  return {
    f1: requireSlot('f1-controls'),
    f2: { controls: requireSlot('f2-controls'), content: requireSlot('f2-content') },
    f3: { controls: requireSlot('f3-controls'), content: requireSlot('f3-content') },
    f4: requireSlot('f4-content'),
    f5: requireSlot('f5-content'),
    status: requireSlot('app-status'),
  };
}

try {
  getDashboardRoots(document);
} catch (error) {
  const status = document.getElementById('app-status');
  if (status) {
    status.textContent = 'Kerangka dashboard tidak lengkap. Panel belum dapat dipasang.';
  }
  console.error(error);
}
