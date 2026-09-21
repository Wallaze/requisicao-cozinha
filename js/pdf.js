/* ==========================================================================
   IMPRESSÃO NATIVA (WINDOW.PRINT) E COMPARTILHAMENTO VIA WHATSAPP (PDF.JS)
   ========================================================================== */

// Soma "atual" + "requisitado". Os campos agora são number, então é soma direta.
function somarEstoqueComRequisicao(valorAtual, valorRequisitado) {
  const atual = parseFloat(valorAtual);
  const req = parseFloat(valorRequisitado);

  if (!req) return valorAtual; // nada requisitado, não muda nada
  const base = isNaN(atual) ? 0 : atual;
  return String(base + req);
}

document.addEventListener('DOMContentLoaded', () => {
  const btnPrint = document.getElementById('btn-print');
  const btnShareWhatsapp = document.getElementById('btn-share-whatsapp');
  const displayStatus = document.getElementById('display-status');
  const inputOperator = document.getElementById('input-operator-name');

  const session = Storage.getSession();

  // 1. Preenchimento Automático do Operador / Responsável
  if (session && inputOperator) {
    const savedOperator = localStorage.getItem(`operator_name_${session.storeId}`);
    inputOperator.value = savedOperator || session.storeName;

    inputOperator.addEventListener('change', () => {
      localStorage.setItem(`operator_name_${session.storeId}`, inputOperator.value.trim());
    });
  }

  // 2. Contador Sequencial por Loja (001, 002, 003...)
  function getNextRequisitionNumber(storeId) {
    const key = `req_counter_${storeId}`;
    let current = parseInt(localStorage.getItem(key) || '0', 10) + 1;
    localStorage.setItem(key, current);
    return String(current).padStart(3, '0');
  }

  // 3. Função de Impressão Nativa com Formatação Customizada do Nome do PDF
  function handlePrint() {
    const currentSession = Storage.getSession();
    const storeId = currentSession ? currentSession.storeId : '1';
    const storeName = currentSession ? currentSession.storeName : 'Cozinha';

    // Obter o operador informado ou usar o nome da loja/cozinha como fallback
    const rawOperator = inputOperator && inputOperator.value.trim() ? inputOperator.value.trim() : storeName;

    // Gravar histórico sem resetar o formulário
    const rows = document.querySelectorAll('.req-table tbody tr');
    let reqNum = '001';

    // Atualiza o estoque de cada item (atual + requisitado), pra próxima lista
    // já abrir mostrando o que deve ter depois da reposição chegar.
    if (currentSession) {
      const itensAtualizados = Storage.getItems(storeId);
      let mudou = false;

      rows.forEach((row) => {
        const itemId = row.dataset.itemId;
        if (!itemId) return;

        const inputStock = row.querySelector('.input-stock');
        const inputReq = row.querySelector('.input-req');
        if (!inputStock || !inputReq) return;

        const novoValor = somarEstoqueComRequisicao(inputStock.value, inputReq.value);
        if (novoValor === inputStock.value) return; // nada requisitado ou não numérico

        const item = itensAtualizados.find((i) => i.id === itemId);
        if (item) {
          item.stock = novoValor;
          item.lastMovement = new Date().toISOString();
          mudou = true;
        }
      });

      if (mudou) Storage.saveItems(storeId, itensAtualizados);
    }

    if (rows.length > 0 && currentSession) {
      reqNum = getNextRequisitionNumber(storeId);
      const now = new Date();
      const dateFormatted = `${now.toLocaleDateString('pt-PT')} ${now.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}`;

      Storage.saveRequestToHistory(storeId, {
        reqNumber: reqNum,
        date: dateFormatted,
        responsible: rawOperator,
        itemCount: rows.length
      });

      // Atualizar lista de histórico na interface
      const historicoList = document.getElementById('historico-list');
      if (historicoList) {
        const history = Storage.getHistory(storeId);
        historicoList.innerHTML = history.map((req, idx) => `
          <div class="history-card">
            <div class="history-card-info">
              <h4>Requisição #${req.reqNumber || (history.length - idx)} — ${req.date}</h4>
              <p>Responsável: ${req.responsible} | Itens: ${req.itemCount}</p>
            </div>
            <span class="status-badge status-generated">Enviado</span>
          </div>
        `).join('');
      }
    }

    // Atualizar Badge de Status
    if (displayStatus) {
      displayStatus.textContent = 'Impresso / PDF';
      displayStatus.className = 'status-badge status-generated';
    }

    // Revelar o botão "Gerar nova lista" no topo
    const btnReset = document.getElementById('btn-reset-form');
    if (btnReset) {
      btnReset.classList.remove('hidden');
      btnReset.disabled = false;
    }

    // --- FORMATAÇÃO DO NOME DO PDF ---
    // Remove caracteres especiais e espaços do nome do operador/loja
    const cleanOperator = rawOperator
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .replace(/[^a-zA-Z0-9]/g, '_')   // Substitui espaços e símbolos por '_'
      .replace(/_+/g, '_');             // Evita múltiplos '_' seguidos

    const originalTitle = document.title;

    // Define o formato: Requisicao_006_nome_do_operador.pdf
    document.title = `Requisicao_${reqNum}_${cleanOperator}`;

    // Dispara a caixa de impressão
    window.print();

    // Restaura o título original
    document.title = originalTitle;
  }

  if (btnPrint) {
    btnPrint.addEventListener('click', handlePrint);
  }

  // 4. Envio de Resumo em Texto via WhatsApp
  if (btnShareWhatsapp) {
    btnShareWhatsapp.addEventListener('click', () => {
      const currentSession = Storage.getSession();
      const storeName = currentSession ? currentSession.storeName : 'Cozinha';
      const operator = inputOperator && inputOperator.value.trim() ? inputOperator.value.trim() : storeName;

      let summaryText = `*REQUISIÇÃO DIÁRIA - ${storeName.toUpperCase()}*\n`;
      summaryText += `*Responsável:* ${operator}\n`;
      summaryText += `*Data/Hora:* ${new Date().toLocaleString('pt-PT')}\n\n`;
      summaryText += `*ITENS SOLICITADOS:*\n`;

      const rows = document.querySelectorAll('.req-table tbody tr');
      let count = 0;

      rows.forEach(row => {
        const itemCell = row.cells[0];
        const reqInput = row.cells[2] ? row.cells[2].querySelector('input') : null;
        const reqVal = reqInput ? reqInput.value.trim() : '';

        if (reqVal && reqVal !== '' && reqVal !== '0') {
          const itemName = itemCell ? itemCell.textContent.trim() : 'Item';
          summaryText += `• ${itemName}: *${reqVal}*\n`;
          count++;
        }
      });

      if (count === 0) {
        alert('Preencha ao menos uma quantidade de requisição antes de partilhar.');
        return;
      }

      const encodedText = encodeURIComponent(summaryText);
      window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank');
    });
  }
});
