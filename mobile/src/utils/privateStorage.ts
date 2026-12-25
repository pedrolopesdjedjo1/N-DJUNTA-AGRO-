import { api } from "../api/client";
import { SUPABASE_ANON_KEY } from "../config/supabase";

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function base64ToArrayBuffer(b64: string): ArrayBuffer {
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, "");
  const len = clean.length;
  const bytes = new Uint8Array(Math.floor((len * 3) / 4));
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const e1 = B64.indexOf(clean[i]);
    const e2 = B64.indexOf(clean[i + 1]);
    const e3 = i + 2 < len ? B64.indexOf(clean[i + 2]) : 0;
    const e4 = i + 3 < len ? B64.indexOf(clean[i + 3]) : 0;
    if (p < bytes.length) bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (p < bytes.length) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (p < bytes.length) bytes[p++] = ((e3 & 3) << 6) | e4;
  }
  return bytes.buffer;
}

// Envia uma foto para o bucket privado e devolve o caminho (não é um link público)
export async function uploadPrivateImage(base64: string): Promise<string> {
  const body = base64ToArrayBuffer(base64);
  if (body.byteLength < 1000) {
    throw new Error("A foto não foi lida corretamente. Escolha a foto de novo.");
  }

  const { data } = await api.post("/api/platform/files/upload-url", { mime: "image/jpeg" });

  const response = await fetch(data.uploadUrl, {
    method: "PUT",
    headers: { apikey: SUPABASE_ANON_KEY, "Content-Type": "image/jpeg" },
    body,
  });

  if (!response.ok) {
    throw new Error(`Falha ao enviar a foto (${response.status}).`);
  }
  return data.path;
}
