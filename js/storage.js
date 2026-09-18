/* ==========================================================================
   PERSISTÊNCIA LOCALSTORAGE & GESTÃO DE ESTOQUE POR LOJA
   ========================================================================== */

const Storage = {
  // Sessão Ativa
  getSession() {
    return JSON.parse(localStorage.getItem('lp_session')) || null;
  },

  setSession(sessionData) {
    localStorage.setItem('lp_session', JSON.stringify(sessionData));
  },

  clearSession() {
    localStorage.removeItem('lp_session');
  },

  // Categorias da Loja
  getCategories(storeId) {
    const key = `lp_categories_${storeId}`;
    let categories = JSON.parse(localStorage.getItem(key));
    if (!categories) {
      categories = [...SEED_DATA.defaultCategories];
      localStorage.setItem(key, JSON.stringify(categories));
    }
    return categories;
  },

  saveCategories(storeId, categories) {
    localStorage.setItem(`lp_categories_${storeId}`, JSON.stringify(categories));
  },

  // Catálogo de Itens da Loja
  getItems(storeId) {
    const key = `lp_items_${storeId}`;
    let items = JSON.parse(localStorage.getItem(key));

    if (!items) {
      items = JSON.parse(JSON.stringify(SEED_DATA.defaultItems));
      localStorage.setItem(key, JSON.stringify(items));
    }

    // Regra: Deletar itens sem movimentação há mais de 3 meses (90 dias)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const activeItems = items.filter(item => {
      if (!item.lastMovement) return true;
      return new Date(item.lastMovement) >= ninetyDaysAgo;
    });

    if (activeItems.length !== items.length) {
      localStorage.setItem(key, JSON.stringify(activeItems));
    }

    return activeItems;
  },

  saveItems(storeId, items) {
    localStorage.setItem(`lp_items_${storeId}`, JSON.stringify(items));
  },

  // Histórico de Pedidos (Últimos 5)
  getHistory(storeId) {
    return JSON.parse(localStorage.getItem(`lp_history_${storeId}`)) || [];
  },

  saveRequestToHistory(storeId, requestData) {
    let history = this.getHistory(storeId);
    history.unshift(requestData); // Adiciona no início
    if (history.length > 5) history = history.slice(0, 5); // Mantém os 5 mais recentes
    localStorage.setItem(`lp_history_${storeId}`, JSON.stringify(history));
  }
};
