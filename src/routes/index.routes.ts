import { Router } from "express";

import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import alertRoutes from "./alert.routes";
import monsterRoutes from "./monster.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/alerts", alertRoutes);
router.use("/monsters", monsterRoutes);