import { Router } from "express";
import pingRoutes from "./ping.routes.ts";
import authRoutes from "./auth.routes.ts";
import alertRoutes from "./alerts.routes.ts";

const router = Router();

router.use(pingRoutes);

// Monte toutes les routes liées à l'authentification sur le préfixe /auth
router.use("/auth", authRoutes);

// Monte toutes les routes liées aux alertes sur le préfixe /alerts
router.use("/alerts", alertRoutes);





export default router;