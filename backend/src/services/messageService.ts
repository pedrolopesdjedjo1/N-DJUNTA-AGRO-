import { prisma } from "../lib/prisma";

const MAX_LENGTH = 2000;
const MAX_PER_MINUTE = 30;
const MAX_LOADED = 500;

interface SendMessageInput {
  senderId: string;
  receiverId: string;
  productId?: string;
  content: string;
}

export async function sendMessage(data: SendMessageInput) {
  const receiverId = String(data.receiverId ?? "");
  const content = String(data.content ?? "").trim();
  const productId = data.productId ? String(data.productId) : undefined;

  if (data.senderId === receiverId) {
    throw new Error("Você não pode enviar mensagem para si mesmo.");
  }
  if (!content) {
    throw new Error("Escreva a mensagem.");
  }
  if (content.length > MAX_LENGTH) {
    throw new Error(`Mensagem demasiado longa (máximo ${MAX_LENGTH} letras).`);
  }

  const receiver = await prisma.user.findUnique({
    where: { id: receiverId },
    select: { id: true, isActive: true },
  });
  if (!receiver || !receiver.isActive) {
    throw new Error("Destinatário não encontrado.");
  }

  if (productId) {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) {
      throw new Error("Produto não encontrado.");
    }
  }

  const recent = await prisma.message.count({
    where: {
      senderId: data.senderId,
      createdAt: { gte: new Date(Date.now() - 60 * 1000) },
    },
  });
  if (recent >= MAX_PER_MINUTE) {
    throw new Error("Está a enviar mensagens depressa demais. Espere um minuto.");
  }

  return prisma.message.create({
    data: {
      senderId: data.senderId,
      receiverId,
      productId,
      content,
    },
  });
}

// Lista a conversa entre dois usuários (opcionalmente sobre um produto específico)
export async function getConversation(userId: string, otherUserId: string, productId?: string) {
  const latest = await prisma.message.findMany({
    where: {
      productId: typeof productId === "string" && productId ? productId : undefined,
      OR: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: MAX_LOADED,
  });

  // Devolve as últimas mensagens, da mais antiga para a mais recente
  return latest.reverse();
}

// Lista todas as conversas recentes do usuário (uma por pessoa com quem ele fala)
export async function listMyConversations(userId: string) {
  const messages = await prisma.message.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    orderBy: { createdAt: "desc" },
    take: MAX_LOADED,
    include: {
      sender: { select: { id: true, name: true } },
      receiver: { select: { id: true, name: true } },
      product: { select: { id: true, title: true } },
    },
  });

  // Agrupa por "outra pessoa" e mantém só a mensagem mais recente de cada uma
  const conversationsMap = new Map<string, (typeof messages)[number]>();

  for (const message of messages) {
    const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
    const key = `${otherUserId}-${message.productId ?? "geral"}`;

    if (!conversationsMap.has(key)) {
      conversationsMap.set(key, message);
    }
  }

  return Array.from(conversationsMap.values());
}

export async function markAsRead(messageId: string, userId: string) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });

  if (!message) {
    throw new Error("Mensagem não encontrada.");
  }

  if (message.receiverId !== userId) {
    throw new Error("Você não tem permissão para marcar esta mensagem como lida.");
  }

  return prisma.message.update({
    where: { id: messageId },
    data: { isRead: true },
  });
}

// Apaga uma mensagem (só quem enviou pode apagar)
export async function deleteMessage(messageId: string, userId: string) {
  const message = await prisma.message.findUnique({ where: { id: messageId } });

  if (!message) {
    throw new Error("Mensagem não encontrada.");
  }

  if (message.senderId !== userId) {
    throw new Error("Você só pode apagar as suas próprias mensagens.");
  }

  await prisma.message.delete({ where: { id: messageId } });

  return { id: messageId, deleted: true };
}
