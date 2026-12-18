import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { get, put, password, phone, closeAccount } from "../controllers/settingsController";

const router = Router();

router.use(authMiddleware);

router.get("/", get);
router.put("/", put);
router.patch("/password", password);
router.patch("/phone", phone);
router.post("/delete-account", closeAccount);

export default router;
