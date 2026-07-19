import { Router } from "express";
import pingRoutes from "./ping.routes.ts";
import authRoutes from "./auth.routes.ts";
import alertRoutes from "./alerts.routes.ts";
import neighborhoodRoutes from "./neighborhoods.routes.ts";
import alertTypeRoutes from "./alert-types.routes.ts";
import userRoutes from "./users.routes.ts";


const router = Router();

router.use(pingRoutes);

// Monte toutes les routes liées à l'authentification sur le préfixe /auth
router.use("/auth", authRoutes);

// Monte toutes les routes liées aux alertes sur le préfixe /alerts
router.use("/alerts", alertRoutes);

// Monte toutes les routes liées aux quartiers sur le préfixe /neighborhoods
router.use("/neighborhoods", neighborhoodRoutes);

// Monte toutes les routes liées aux types d'alertes sur le préfixe /alert-types
router.use("/alert-types", alertTypeRoutes);

// Monte les routes d'administration des utilisateurs sur /admin/users
router.use("/admin/users", userRoutes);



export default router;