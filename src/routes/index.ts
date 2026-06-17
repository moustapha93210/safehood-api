import { Router } from "express";
import pingRoutes from "./ping.routes.ts";
import authRoutes from "./auth.routes.ts"

const router = Router();

router.use(pingRoutes);

// Monte toutes les routes liées à l'authentification sur le préfixe /auth
router.use("/auth", authRoutes);







export default router;