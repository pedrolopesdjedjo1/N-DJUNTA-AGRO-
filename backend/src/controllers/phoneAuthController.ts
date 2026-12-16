import { Request, Response } from "express";
import { registerUser, loginUser } from "../services/phoneAuthService";

export async function register(req: Request, res: Response) {
  try {
    const { name, email, phone, password, role, location } = req.body;

    if (!name || !password || !role) {
      return res.status(400).json({ error: "Preencha nome, senha e perfil." });
    }

    if (!String(phone ?? "").trim() && !String(email ?? "").trim()) {
      return res.status(400).json({ error: "Informe o número de celular ou o e-mail." });
    }

    const result = await registerUser({ name, email, phone, password, role, location });
    return res.status(201).json(result);
  } catch (error: any) {
    return res.status(error?.status ?? 400).json({ error: error.message });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { identifier, phone, email, password } = req.body;

    if ((!identifier && !phone && !email) || !password) {
      return res.status(400).json({ error: "Preencha o número ou e-mail e a senha." });
    }

    const result = await loginUser({ identifier, phone, email, password });
    return res.status(200).json(result);
  } catch (error: any) {
    return res.status(error?.status ?? 401).json({ error: error.message });
  }
}
