import { randomUUID } from "crypto";

// Ficheiros privados (documentos). A chave secreta fica SÓ no Render.
const BUCKET = "verificacoes";
const VIEW_SECONDS = 300;

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

const PATH_PATTERN = /^[A-Za-z0-9-]+\/[A-Za-z0-9-]+\.(jpg|png|pdf)$/;

function config() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!url || !key) {
    throw new Error("Armazenamento privado não configurado.");
  }
  return { base: `${url}/storage/v1`, key };
}

async function sign(route: string, body: object) {
  const { base, key } = config();
  const http: any = (globalThis as any).fetch;
  const response = await http(`${base}${route}`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    console.error("Storage privado:", response.status, await response.text());
    throw new Error("Não foi possível aceder ao ficheiro.");
  }
  return { base, data: await response.json() };
}

export function isPrivatePath(path: string): boolean {
  return PATH_PATTERN.test(path);
}

export function isOwnPath(path: string, userId: string): boolean {
  return isPrivatePath(path) && path.startsWith(`${userId}/`);
}

export async function createUploadUrl(userId: string, mime: string) {
  const extension = TYPES[mime];
  if (!extension) {
    throw new Error("Só são aceites fotos JPG, PNG ou PDF.");
  }
  const path = `${userId}/${randomUUID()}.${extension}`;
  const { base, data } = await sign(`/object/upload/sign/${BUCKET}/${path}`, {});
  return { path, uploadUrl: `${base}${data.url}` };
}

export async function createViewUrl(path: string) {
  if (!isPrivatePath(path)) {
    throw new Error("Ficheiro inválido.");
  }
  const { base, data } = await sign(`/object/sign/${BUCKET}/${path}`, {
    expiresIn: VIEW_SECONDS,
  });
  return `${base}${data.signedURL}`;
}
