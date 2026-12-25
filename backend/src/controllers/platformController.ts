import { Router, Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { catalog, reportCreate, reportsMine, identityCreate, identityMine } from "../controllers/platformController";
import { createUploadUrl } from "../services/privateFileService";

// Rotas para todas as pessoas com conta (não só administradores).
// O authMiddleware entra no server.ts: app.use("/api/platform", authMiddleware, platformRoutes)
const router = Router();

router.get("/catalog", catalog);

router.post("/reports", reportCreate);
router.get("/reports/mine", reportsMine);

router.post("/identity", identityCreate);
router.get("/identity/mine", identityMine);

// Autorização temporária para enviar um documento para o bucket privado
router.post("/files/upload-url", async (req: AuthRequest, res: Response) => {
  try {
    return res.status(201).json(await createUploadUrl(req.userId!, String(req.body?.mime ?? "")));
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
});

export default router;
