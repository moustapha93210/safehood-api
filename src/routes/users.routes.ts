import { Router } from "express";
import { getUsers } from "../controllers/users.controller.ts";
import { authenticate, requireModerator } from "../middlewares/auth.middleware.ts";

const router = Router();

// Réservé aux modérateurs, comme PATCH/DELETE sur les alertes
router.get("/", authenticate, requireModerator, getUsers);

export default router;