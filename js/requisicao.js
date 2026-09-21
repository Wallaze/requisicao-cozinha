/* ==========================================================================
   LÓGICA DA FICHA DE REQUISIÇÃO (REQUISICAO.JS)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const session = Storage.getSession();
  if (!session || !document.getElementById('categorias-container')) return;

  const storeId = session.storeId;
  const storeName = session.storeName;

  // Elementos do DOM
  const categoriesContainer = document.getElementById('categorias-container');
  const displayDatetime = document.getElementById('display-datetime');
  const displayResponsible = document.getElementById('display-responsible');
  const displayStatus = document.getElementById('display-status');
  const inputOperator = document.getElementById('input-operator-name');
  const btnReset = document.getElementById('btn-reset-form');
  const historicoList = document.getElementById('historico-list');
  const obsInput = document.getElementById('observacoes-input');
  const obsPrint = document.getElementById('observacoes-print');

  // 1. Data e Hora em Tempo Real
  const updateDateTime = () => {
    if (displayDatetime) {
      const now = new Date();
      displayDatetime.textContent = `${now.toLocaleDateString('pt-PT')} ${now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}`;
    }
  };
  updateDateTime();

  // 2. Sincronização do Responsável / Operador no Cabeçalho
  const syncOperatorName = () => {
    const savedOperator = localStorage.getItem(`operator_name_${storeId}`);
    const initialName = inputOperator && inputOperator.value.trim() ? inputOperator.value.trim() : (savedOperator || storeName);

    if (inputOperator) {
      inputOperator.value = initialName;
    }

    if (displayResponsible) {
      displayResponsible.textContent = initialName;
    }
  };

  syncOperatorName();

  if (inputOperator) {
    inputOperator.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      const finalVal = val !== '' ? val : storeName;

      if (displayResponsible) {
        displayResponsible.textContent = finalVal;
      }
      localStorage.setItem(`operator_name_${storeId}`, val);
    });
  }

  // 3. Carregar Categorias e Catálogo
  let categories = Storage.getCategories(storeId);
  let items = Storage.getItems(storeId);

  // 3.1 Criar categoria nova sem sair da tela (fica simples: um botão + prompt)
  const btnNovaCategoria = document.getElementById('btn-nova-categoria-rapida');
  if (btnNovaCategoria) {
    btnNovaCategoria.addEventListener('click', () => {
      const nome = prompt('Nome da nova categoria (ex: BEBIDAS):');
      if (!nome || !nome.trim()) return;

      const nomeFormatado = nome.trim().toUpperCase();
      if (categories.includes(nomeFormatado)) {
        alert('Essa categoria já existe.');
        return;
      }

      categories.push(nomeFormatado);
      Storage.saveCategories(storeId, categories);
      renderForm();
    });
  }

  // 4. Renderizar Formulário e Tabelas
  function renderForm() {
    categoriesContainer.innerHTML = '';

    categories.forEach(cat => {
      const section = document.createElement('section');
      section.className = 'section-block';

      const catTitle = document.createElement('h3');
      catTitle.className = 'category-title';
      catTitle.textContent = cat;

      const table = document.createElement('table');
      table.className = 'req-table';
      table.innerHTML = `
        <thead>
          <tr>
            <th class="col-item">Item / Preparo</th>
            <th class="col-stock">Qtd. Atual</th>
            <th class="col-req">Requisição (Cozinha Central)</th>
            <th class="col-action no-print"></th>
          </tr>
        </thead>
        <tbody id="tbody-${cat.replace(/\s+/g, '-')}">
        </tbody>
      `;

      section.appendChild(catTitle);
      section.appendChild(table);

      // Controles de Adição de Itens por Categoria
      const addRowDiv = document.createElement('div');
      addRowDiv.className = 'add-row-control no-print';
      addRowDiv.style.margin = '8px 0 15px 0';

      const catItems = items.filter(i => i.category === cat);
      let optionsHtml = `<option value="">-- Selecionar item do catálogo --</option>`;
      catItems.forEach(i => {
        optionsHtml += `<option value="${i.id}" data-stock="${i.stock || ''}">${i.name}</option>`;
      });

      addRowDiv.innerHTML = `
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
          <select class="dropdown-select-item" style="max-width: 250px;">
            ${optionsHtml}
          </select>
          <button type="button" class="btn btn-secondary btn-add-selected" style="padding: 6px 12px; font-size: 0.75rem;">+ Adicionar</button>
          <button type="button" class="btn btn-link btn-create-custom" style="padding: 6px 12px; font-size: 0.75rem; color: #d32f2f;">+ Criar Item Novo</button>
        </div>
      `;

      section.appendChild(addRowDiv);
      categoriesContainer.appendChild(section);

      const selectElem = addRowDiv.querySelector('select');
      const btnAdd = addRowDiv.querySelector('.btn-add-selected');
      const btnCreateCustom = addRowDiv.querySelector('.btn-create-custom');
      const tbody = table.querySelector('tbody');

      // Adicionar item selecionado do catálogo na tabela
      btnAdd.addEventListener('click', () => {
        const selectedId = selectElem.value;
        if (!selectedId) return;

        const selectedObj = items.find(i => i.id === selectedId);
        if (!selectedObj) return;

        const tr = document.createElement('tr');
        tr.dataset.itemId = selectedObj.id;
        tr.innerHTML = `
          <td class="col-item"><strong>${selectedObj.name}</strong></td>
          <td class="col-stock"><input type="number" min="0" step="any" inputmode="decimal" value="${selectedObj.stock || ''}" class="input-stock" aria-label="Quantidade atual de ${selectedObj.name}" placeholder="0"></td>
          <td class="col-req"><input type="number" min="0" step="any" inputmode="decimal" class="input-req input-req-highlight" aria-label="Quantidade a requisitar de ${selectedObj.name}" placeholder="0"></td>
          <td class="col-action no-print"><button type="button" class="btn-link btn-remove-row" aria-label="Remover ${selectedObj.name} da lista" style="color: red;">✖</button></td>
        `;

        tr.querySelector('.btn-remove-row').addEventListener('click', () => tr.remove());
        tbody.appendChild(tr);
        selectElem.value = '';
      });

      // Criar item novo sem recarregar/resetar a página
      btnCreateCustom.addEventListener('click', () => {
        const customName = prompt(`Digite o nome do novo item para a categoria "${cat}":`);
        if (!customName || !customName.trim()) return;

        const newItem = {
          id: 'item_' + Date.now(),
          category: cat,
          name: customName.trim(),
          stock: "",
          lastMovement: new Date().toISOString()
        };

        items.push(newItem);
        Storage.saveItems(storeId, items);

        const newOption = document.createElement('option');
        newOption.value = newItem.id;
        newOption.textContent = newItem.name;
        selectElem.appendChild(newOption);
        selectElem.value = newItem.id;
      });
    });
  }

  // 5. Renderizar Histórico de Requisições
  function renderHistory() {
    const history = Storage.getHistory(storeId);
    if (!historicoList) return;

    if (history.length === 0) {
      historicoList.innerHTML = `<p class="empty-msg">Nenhuma requisição registrada até o momento.</p>`;
      return;
    }

    historicoList.innerHTML = '';
    history.forEach((req, index) => {
      const card = document.createElement('div');
      card.className = 'history-card';
      card.innerHTML = `
        <div class="history-card-info">
          <h4>Requisição #${req.reqNumber || (history.length - index)} — ${req.date}</h4>
          <p>Responsável: ${req.responsible} | Itens: ${req.itemCount}</p>
        </div>
        <span class="status-badge status-generated">Enviado</span>
      `;
      historicoList.appendChild(card);
    });
  }

  // 6. Observações para a Visão de Impressão
  if (obsInput && obsPrint) {
    obsInput.addEventListener('input', () => {
      obsPrint.textContent = obsInput.value;
    });
  }

  // 7. Botão "Gerar nova lista" (Reset)
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Deseja iniciar uma nova lista de requisição? Todos os campos atuais serão limpos.')) {
        renderForm();
        if (obsInput) obsInput.value = '';
        if (obsPrint) obsPrint.textContent = '';

        if (displayStatus) {
          displayStatus.textContent = 'Pendente';
          displayStatus.className = 'status-badge status-pending';
        }

        // Oculta o botão novamente para a próxima requisição
        btnReset.classList.add('hidden');
      }
    });
  }

  renderForm();
  renderHistory();
});
