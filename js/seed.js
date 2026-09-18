/* ==========================================================================
   SEED DATA — DADOS INICIAIS DO SISTEMA
   ========================================================================== */

const SEED_DATA = {
  // Configuração das Lojas e PINs
  stores: [
    { pin: "1234", id: "loja_1", name: "Loja 1 — Cozinha Central" },
    { pin: "2222", id: "loja_2", name: "Loja 2 — Baixa / Chiado" },
    { pin: "3333", id: "loja_3", name: "Loja 3 — Cascais" }
  ],

  // Categorias Fixas Padrão
  defaultCategories: [
    "PROTEÍNAS & PREPAROS BASE",
    "FERMENTADOS & CONSERVAS",
    "MOLHOS"
  ],

  // Catálogo Padrão Inicial
  defaultItems: [
    { id: "item_1", category: "PROTEÍNAS & PREPAROS BASE", name: "Beef Pastrami", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_2", category: "PROTEÍNAS & PREPAROS BASE", name: "Turkey", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_3", category: "PROTEÍNAS & PREPAROS BASE", name: "Salmão", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_4", category: "PROTEÍNAS & PREPAROS BASE", name: "Vegetariano", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_5", category: "PROTEÍNAS & PREPAROS BASE", name: "Caldo de Beef", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_6", category: "FERMENTADOS & CONSERVAS", name: "Saurkraut", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_7", category: "FERMENTADOS & CONSERVAS", name: "Kimchi", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_8", category: "FERMENTADOS & CONSERVAS", name: "Pickles", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_9", category: "MOLHOS", name: "Molho de Mostarda", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_10", category: "MOLHOS", name: "Molho Mil Ilhas", stock: "", lastMovement: new Date().toISOString() },
    { id: "item_11", category: "MOLHOS", name: "Molho de Queijo", stock: "", lastMovement: new Date().toISOString() }
  ]
};
