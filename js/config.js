/* =====================================================================
   VM IMPORTS — INFORMAÇÕES DA LOJA
   ---------------------------------------------------------------------
   Aqui ficam os dados que aparecem em vários lugares do site
   (faixa do topo, "Como comprar", perguntas frequentes e rodapé).
   Mudou o prazo, o WhatsApp ou a forma de pagamento? Troque aqui.
   Os textos ficam sempre entre aspas.
   ===================================================================== */

const LOJA = {
  nome: "VM IMPORTS",
  slogan: "Essência única, estilo inesquecível!",

  // WhatsApp: só números, com 55 + DDD + número
  whatsapp: "5537998259520",
  instagram: "iimports_vm", // sem o @

  cidade: "Santo Antônio do Monte - MG",

  // Prazo
  prazoChegada: "cerca de 7 dias",   // tempo até o produto chegar na loja
  prazoResumo: "Chega em ~7 dias",   // versão curta, usada na faixa do topo

  // Entrega
  entregaCidade: "Entrega grátis em Santo Antônio do Monte",
  entregaRegiao: "Cidades da região: entregamos com frete por conta do cliente",
  entregaCorreios: "Outras cidades: enviamos pelos Correios (frete por conta do cliente)",

  // Pagamento
  pagamentos: ["Pix", "Dinheiro", "Cartão em até 3x"],
  avisoCartao: "No cartão, os juros do parcelamento ficam por conta do cliente.",
};
