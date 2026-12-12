import { prisma } from "../lib/prisma";

const INTERNAL_EMAIL_DOMAIN = "@phone.nodjunta.gb";

// Idiomas aceites pelo app: pt, en, fr
type Wanted = "PORTUGUES" | "INGLES" | "FRANCES";

// Aceita vários jeitos de escrever o idioma e devolve o valor guardado no banco
function normalizeLanguage(language: any): Wanted | null {
  const v = String(language ?? "")
    .trim()
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (["PORTUGUES", "PT", "PT-PT", "PT-BR"].includes(v)) return "PORTUGUES";
  if (["INGLES", "EN", "EN-US", "EN-GB", "ENGLISH"].includes(v)) return "INGLES";
  if (["FRANCES", "FR", "FR-FR", "FRENCH"].includes(v)) return "FRANCES";
  return null;
}

// Devolve todas as traduções no formato { chave: texto }, já no idioma pedido
export async function getAllTranslations(language: any) {
  const wanted = normalizeLanguage(language) ?? "PORTUGUES";
  const translations = await prisma.translation.findMany();

  const result: Record<string, string> = {};
  for (const row of translations) {
    const t = row as any;
    let text = t.portugues;
    // Se faltar o texto no idioma pedido, mostra o português em vez de ficar em branco
    if (wanted === "INGLES") text = t.ingles || t.portugues;
    if (wanted === "FRANCES") text = t.frances || t.portugues;
    result[t.key] = text;
  }

  return result;
}

// Usado pelo admin para cadastrar ou atualizar um texto traduzido
export async function upsertTranslation(
  key: string,
  portugues: string,
  ingles: string = "",
  frances: string = ""
) {
  const data: any = { portugues, ingles, frances };
  return prisma.translation.upsert({
    where: { key },
    update: data,
    create: { key, ...data },
  });
}

export async function updateUserLanguage(userId: string, language: any) {
  const wanted = normalizeLanguage(language);
  if (!wanted) {
    throw new Error("Idioma inválido. Use PORTUGUES, INGLES ou FRANCES.");
  }

  // Só devolve os dados públicos: nunca a senha
  const user = await prisma.user.update({
    where: { id: userId },
    data: { preferredLanguage: wanted as any },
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
