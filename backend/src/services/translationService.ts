import { Language } from "@prisma/client";
import { prisma } from "../lib/prisma";

const INTERNAL_EMAIL_DOMAIN = "@phone.nodjunta.gb";

// Devolve todas as traduções no formato { chave: texto }, já no idioma pedido
export async function getAllTranslations(language: Language) {
  const translations = await prisma.translation.findMany();

  const result: Record<string, string> = {};
  for (const t of translations) {
    // Se faltar o texto em crioulo, mostra o português em vez de ficar em branco
    result[t.key] = language === Language.CRIOULO ? t.crioulo || t.portugues : t.portugues;
  }

  return result;
}

// Usado pelo admin para cadastrar ou atualizar um texto traduzido
export async function upsertTranslation(key: string, portugues: string, crioulo: string) {
  return prisma.translation.upsert({
    where: { key },
    update: { portugues, crioulo },
    create: { key, portugues, crioulo },
  });
}

export async function updateUserLanguage(userId: string, language: any) {
  const wanted = String(language ?? "").toUpperCase();
  if (wanted !== Language.PORTUGUES && wanted !== Language.CRIOULO) {
    throw new Error("Idioma inválido. Use PORTUGUES ou CRIOULO.");
  }

  // Só devolve os dados públicos: nunca a senha
  const user = await prisma.user.update({
    where: { id: userId },
    data: { preferredLanguage: wanted as Language },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isVerified: true,
      preferredLanguage: true,
    },
  });

  return {
    ...user,
    email: String(user.email).endsWith(INTERNAL_EMAIL_DOMAIN) ? "" : user.email,
    phone: user.phone ?? "",
  };
}
