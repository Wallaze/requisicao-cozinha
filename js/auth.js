/* ==========================================================================
   AUTENTICAÇÃO POR PIN E GESTÃO DE SESSÃO
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const loginModal = document.getElementById('login-modal');
  const loginForm = document.getElementById('login-form');
  const userPinInput = document.getElementById('user-pin');
  const langSelect = document.getElementById('language-select');
  const btnLogout = document.getElementById('btn-logout');
  const storeNameBadge = document.getElementById('header-store-name');

  // Verificar se há sessão ativa
  const session = Storage.getSession();
  if (session) {
    if (loginModal) loginModal.classList.add('hidden');
    if (storeNameBadge) storeNameBadge.textContent = session.storeName;
  } else {
    if (loginModal) loginModal.classList.remove('hidden');
  }

  // Evento de Login
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const pin = userPinInput.value.trim();
      const store = SEED_DATA.stores.find(s => s.pin === pin);

      if (store) {
        const sessionData = {
          pin: store.pin,
          storeId: store.id,
          storeName: store.name,
          lang: langSelect.value,
          loginTime: new Date().toISOString()
        };
        Storage.setSession(sessionData);
        if (loginModal) loginModal.classList.add('hidden');
        window.location.reload();
      } else {
        alert('PIN incorreto. Tente novamente.');
        userPinInput.value = '';
      }
    });
  }

  // Logout
  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      Storage.clearSession();
      window.location.reload();
    });
  }
});
