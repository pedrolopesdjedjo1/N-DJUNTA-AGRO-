import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET não está definido no ambiente.");
}

if (JWT_SECRET.length < 32) {
  console.warn(
    "[SEGURANÇA] JWT_SECRET é curto. Use um segredo com 40 caracteres ou mais."
  );
}

const SECRET: string = JWT_SECRET;
const JWT_EXPIRES_IN = "7d";

export interface TokenPayload {
  userId: string;
  role: string;
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(
    { userId: payload.userId, role: payload.role },
    SECRET,
    { expiresIn: JWT_EXPIRES_IN, algorithm: "HS256" }
  );
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, SECRET, { algorithms: ["HS256"] }) as TokenPayload;
}
