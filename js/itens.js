/* ==========================================================================
   GESTÃO DO CATÁLOGO DE ITENS E CATEGORIAS (ITENS.JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const session = Storage.getSession();
  if (!session) return;

  const storeId = session.storeId;

  // Elementos do DOM
  const categoriesManageContainer = document.getElementById('categories-manage-container');
  const selectCategory = document.getElementById('new-item-category');
  const catalogContainer = document.getElementById('catalog-container');

  const formAddItem = document.getElementById('add-item-form');
  const formAddCategory = document.getElementById('add-category-form');

  let categories = Storage.getCategories(storeId);
  let items = Storage.getItems(storeId);

  // 1. Renderizar Badges de Gestão de Categorias (com opção de Exclusão)
  function renderCategoriesManagement() {
    if (!categoriesManageContainer) return;
    categoriesManageContainer.innerHTML = '';

    if (categories.length === 0) {
      categoriesManageContainer.innerHTML = '<span style="font-size:0.85em; color:#888;">Nenhuma categoria cadastrada.</span>';
      return;
    }

    categories.forEach(cat => {
      const badge = document.createElement('div');
      badge.className = 'category-badge-item';
      badge.style.display = 'inline-flex';
      badge.style.alignItems = 'center';
      badge.style.gap = '8px';
      badge.style.padding = '6px 12px';
      badge.style.background = '#f0f0f0';
      badge.style.border = '1px solid #ccc';
      badge.style.borderRadius = '20px';
      badge.style.fontSize = '0.85em';
      badge.style.fontWeight = 'bold';

      badge.innerHTML = `
        <span>${cat}</span>
        <button type="button" class="btn-delete-cat" data-cat="${cat}" style="background:none; border:none; color:#dc3545; cursor:pointer; font-weight:bold; font-size:1.1em; line-height:1; padding:0 2px;" title="Remover Categoria" aria-label="Remover categoria ${cat}">✖</button>
      `;

      // Evento de eliminação da categoria
      badge.querySelector('.btn-delete-cat').addEventListener('click', (e) => {
        const catToDelete = e.target.getAttribute('data-cat');

        // Validação: verificar se existem produtos vinculados
        const hasLinkedItems = items.some(item => item.category === catToDelete);
        if (hasLinkedItems) {
          alert(`Não é possível remover a categoria "${catToDelete}" pois existem produtos associados a ela.`);
          return;
        }

        if (confirm(`Tem certeza que deseja remover a categoria "${catToDelete}"?`)) {
          categories = categories.filter(c => c !== catToDelete);
          Storage.saveCategories(storeId, categories);
          refreshAll();
        }
      });

      categoriesManageContainer.appendChild(badge);
    });
  }

  // 2. Preencher Selector de Categorias no Formulário de Adição de Item
  function renderCategoryOptions() {
    if (!selectCategory) return;
    selectCategory.innerHTML = '<option value="" disabled selected>Selecione uma categoria...</option>';

    categories.forEach(cat => {
      const option = document.createElement('option');
      option.value = cat;
      option.textContent = cat;
      selectCategory.appendChild(option);
    });
  }

  // 3. Renderizar Tabelas do Catálogo Agrupadas por Categoria
  function renderCatalog() {
    if (!catalogContainer) return;
    catalogContainer.innerHTML = '';

    if (categories.length === 0) {
      catalogContainer.innerHTML = '<p class="text-muted">Nenhuma categoria criada até ao momento.</p>';
      return;
    }

    categories.forEach(cat => {
      const catItems = items.filter(i => i.category === cat);

      const categorySection = document.createElement('div');
      categorySection.className = 'category-group-block mt-20';

      let rowsHtml = '';
      if (catItems.length > 0) {
        catItems.forEach(item => {
          rowsHtml += `
            <tr>
              <td><strong>${item.name}</strong></td>
              <td>${item.stock || '—'}</td>
              <td style="text-align: center;">
                <button type="button" class="btn-link btn-delete-item" data-id="${item.id}" style="color: #dc3545; font-weight: bold; text-decoration: none;">Excluir</button>
              </td>
            </tr>
          `;
        });
      } else {
        rowsHtml = `<tr><td colspan="3" style="text-align: center; color: #888;">Nenhum produto cadastrado nesta categoria.</td></tr>`;
      }

      categorySection.innerHTML = `
        <h4 class="category-header-title" style="background: #222; color: #fff; padding: 8px 12px; margin-bottom: 0; border-radius: 4px 4px 0 0; text-transform: uppercase; font-size: 0.9em;">${cat}</h4>
        <table class="req-table" style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background-color: #f8f9fa;">
              <th style="text-align: left; padding: 8px; border: 1px solid #dee2e6;">Nome do Preparo / Insumo</th>
              <th style="text-align: left; padding: 8px; border: 1px solid #dee2e6; width: 30%;">Qtd. Padrão / Estoque</th>
              <th style="text-align: center; padding: 8px; border: 1px solid #dee2e6; width: 15%;">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      `;

      // Eventos para Botões de Eliminar Item
      categorySection.querySelectorAll('.btn-delete-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const itemId = e.target.getAttribute('data-id');
          if (confirm('Deseja remover este produto do catálogo?')) {
            items = items.filter(i => i.id !== itemId);
            Storage.saveItems(storeId, items);
            refreshAll();
          }
        });
      });

      catalogContainer.appendChild(categorySection);
    });
  }

  // 4. Atualizar toda a interface
  function refreshAll() {
    renderCategoriesManagement();
    renderCategoryOptions();
    renderCatalog();
  }

  // 5. Evento: Submeter Nova Categoria
  if (formAddCategory) {
    formAddCategory.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputCatName = document.getElementById('new-category-name');
      const nameVal = inputCatName ? inputCatName.value.trim() : '';

      if (!nameVal) return;

      const upperName = nameVal.toUpperCase();
      if (categories.includes(upperName)) {
        alert('Esta categoria já existe!');
        return;
      }

      categories.push(upperName);
      Storage.saveCategories(storeId, categories);
      inputCatName.value = '';
      refreshAll();
    });
  }

  // 6. Evento: Submeter Novo Produto
  if (formAddItem) {
    formAddItem.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputName = document.getElementById('new-item-name');
      const inputStock = document.getElementById('new-item-stock');

      const nameVal = inputName ? inputName.value.trim() : '';
      const catVal = selectCategory ? selectCategory.value : '';
      const stockVal = inputStock ? inputStock.value.trim() : '';

      if (!nameVal || !catVal) {
        alert('Preencha o nome do produto e selecione uma categoria.');
        return;
      }

      const newItem = {
        id: 'item_' + Date.now(),
        category: catVal,
        name: nameVal,
        stock: stockVal,
        lastMovement: new Date().toISOString()
      };

      items.push(newItem);
      Storage.saveItems(storeId, items);

      // Limpar formulário
      inputName.value = '';
      if (inputStock) inputStock.value = '';
      selectCategory.selectedIndex = 0;

      refreshAll();
    });
  }

  // Inicialização
  refreshAll();
});
