# Sistema de Requisição de Cozinha — Let's Pastrami

PWA de requisição de insumos para rede de lojas, trocando lista solta no WhatsApp por ficha padronizada e fácil de conferir.

O **Sistema de Requisição de Cozinha** é uma aplicação web progressiva (*PWA-ready*) desenvolvida para padronizar e otimizar a comunicação interna entre as lojas da rede **Let's Pastrami** (Portugal) e a sua Cozinha Central.

A plataforma substitui o envio informal de listas de faltas em texto livre no WhatsApp por fichas operacionais padronizadas, alinhadas à identidade visual da marca e preparadas para impressão nativa ou geração estática de PDF.

---

## 🎯 Problema & Solução

* **O Problema**: A comunicação de reposição de insumos (pastrami, fermentados, molhos, etc.) entre os líderes de cada loja e a Cozinha Central ocorria por mensagens soltas em grupos de WhatsApp. A ausência de padrão gerava ruídos de interpretação, retrabalho na conferência e erros de separação.
* **A Solução**: Uma interface diária limpa e acessível via navegador web onde o líder preenche a quantidade atual e a quantidade requisitada dos itens. O sistema consolida as informações em um layout estruturado, gera o documento padronizado (com nomeação automática do PDF, ex: `Requisicao_001_Nome.pdf`), registra a transação no histórico da loja e facilita o compartilhamento no canal oficial.

---

## 🚀 Principais Funcionalidades

* **Fluxo de Impressão Nativo (`window.print`)**: Formatação do título do documento antes do disparo da caixa de diálogo do sistema operacional para geração padronizada de arquivos PDF.
* **Criação de Itens Dinâmicos**: Adição de novos insumos/produtos diretamente no formulário de requisição via prompt, sem a necessidade de recarregar a página ou perder dados preenchidos.
* **Controle de Sessão e Reset**: O botão *"Gerar nova lista"* permanece oculto durante o preenchimento inicial e é revelado após o envio/impressão, permitindo a limpeza controlada para o próximo turno.
* **Envio de Resumo via WhatsApp**: Formatação automática dos itens requisitados em mensagem de texto para envio rápido em grupos.
* **Central de Ajuda Integrada**: Guia rápido de uso, caixa de sugestões e suporte direto via WhatsApp para o desenvolvedor.

---

## 💻 Tecnologias Utilizadas (Fase Local / MVP)

* **Front-end**: HTML5 semântico, CSS3 (Design System modular com CSS Custom Properties e suporte a `@media print`) e JavaScript Vanilla (ES6+).
* **Processamento de Impressão/PDF**: Disparo via API nativa `window.print()` com alteração temporária de `document.title`.
* **Persistência de Dados**: `localStorage` (isolamento de estado, histórico de requisições e sessão por loja/PIN).
* **Tipografia & Layout**: CSS Grid / Flexbox para telas operacionais e Tabelas HTML Nativas (`<table>`) para garantias de alinhamento e legibilidade na conversão estática para impressão/PDF.

---

## 📂 Estrutura do Projeto

```text
.
├── index.html          # Interface principal (Ficha de Requisição + Histórico)
├── itens.html          # Gerenciamento de Estoque e Catálogo Local
├── ajuda.html          # Central de Ajuda, Guia de Uso e Suporte Técnico
├── README.md           # Documentação técnica do projeto
├── css/
│   └── style.css       # Design System + Regras de Impressão (@media print)
└── js/
    ├── seed.js         # Dados iniciais (Categorias, Itens Padrão e PINs)
    ├── storage.js      # Camada de persistência local (abstração p/ API futura)
    ├── auth.js         # Gestão de autenticação por PIN e sessões
    ├── requisicao.js   # Lógica do formulário de requisição, cadastro dinâmico e histórico
    └── print.js        # Disparo de impressão/PDF nativo e integração com WhatsApp
