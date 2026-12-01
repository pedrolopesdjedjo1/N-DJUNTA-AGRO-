function lista<T extends string>(...valores: T[]) {
  return Object.fromEntries(valores.map((v) => [v, v])) as { [K in T]: K };
}

export const OrderStatus = lista("NOVO", "ACEITO", "EM_PREPARACAO", "PRONTO", "ENVIADO", "CONCLUIDO", "CANCELADO");
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const DeliveryStatus = lista("SOLICITADA", "ACEITA", "RECOLHIDA", "EM_TRANSITO", "ENTREGUE", "CANCELADA");
export type DeliveryStatus = (typeof DeliveryStatus)[keyof typeof DeliveryStatus];

export const TicketStatus = lista("ABERTO", "EM_ANALISE", "RESOLVIDO");
export type TicketStatus = (typeof TicketStatus)[keyof typeof TicketStatus];

export const TicketKind = lista("EMERGENCIA", "PEDIDO", "PAGAMENTO", "ENTREGA", "RECLAMACAO", "SUGESTAO", "OUTRO");
export type TicketKind = (typeof TicketKind)[keyof typeof TicketKind];

export const SosStatus = lista("ABERTO", "EM_RESGATE", "RESOLVIDO", "CANCELADO");
export type SosStatus = (typeof SosStatus)[keyof typeof SosStatus];

export const SosKind = lista("SOS", "MOTOR", "BARCO_AVARIADO", "COMBUSTIVEL", "HOMEM_AO_MAR", "MAU_TEMPO", "OUTRO");
export type SosKind = (typeof SosKind)[keyof typeof SosKind];

export const PromotionKind = lista("DESCONTO", "OFERTA_ESPECIAL", "DESTAQUE", "CAMPANHA");
export type PromotionKind = (typeof PromotionKind)[keyof typeof PromotionKind];

export const EventKind = lista("FEIRA", "EVENTO_CULTURAL", "MERCADO_LOCAL", "EXPOSICAO", "OUTRO");
export type EventKind = (typeof EventKind)[keyof typeof EventKind];

export const LearningCategory = lista(
  "GUIA", "CULTIVO", "COLHEITA", "CONSERVACAO", "PRAGAS", "CONSELHOS", "SEGURANCA_MAR",
  "MANUSEAMENTO", "NAVEGACAO", "MANUTENCAO", "SUSTENTAVEL", "TECNICA", "CURSO", "TUTORIAL",
  "VIDEO", "NEGOCIOS", "FOTOGRAFIA", "PRECOS", "VENDAS"
);
export type LearningCategory = (typeof LearningCategory)[keyof typeof LearningCategory];

export const CommunityPostKind = lista(
  "CONHECIMENTO", "VENDA_COLETIVA", "COMPRA_COLETIVA", "PARTILHA_EQUIPAMENTO", "EVENTO", "AVISO"
);
export type CommunityPostKind = (typeof CommunityPostKind)[keyof typeof CommunityPostKind];
