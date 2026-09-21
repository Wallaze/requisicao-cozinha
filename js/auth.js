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
    renderLanguageToggle(session);
  } else {
    if (loginModal) loginModal.classList.remove('hidden');
  }

  // Botão de idioma no cabeçalho — troca entre PT/EN sem precisar sair da sessão.
  // Observação: hoje só guarda a preferência (session.lang); a tradução dos
  // textos da tela ainda não está implementada.
  function renderLanguageToggle(sessaoAtual) {
    const headerInfo = document.querySelector('.header-user-info');
    if (!headerInfo || document.getElementById('btn-trocar-idioma')) return;

    const botao = document.createElement('button');
    botao.id = 'btn-trocar-idioma';
    botao.type = 'button';
    botao.className = 'btn-link';
    botao.setAttribute('aria-label', 'Trocar idioma da aplicação');
    botao.textContent = (sessaoAtual.lang || 'pt').toUpperCase();

    botao.addEventListener('click', () => {
      const novoIdioma = sessaoAtual.lang === 'en' ? 'pt' : 'en';
      const sessaoAtualizada = { ...Storage.getSession(), lang: novoIdioma };
      Storage.setSession(sessaoAtualizada);
      window.location.reload();
    });

    headerInfo.insertBefore(botao, headerInfo.firstChild);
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
