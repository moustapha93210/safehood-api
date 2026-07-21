import { Router } from "express";
import { getUsers, updateProfile, createUser } from "../controllers/users.controller.ts";
import { authenticate, requireModerator } from "../middlewares/auth.middleware.ts";

const router = Router();

// Réservé aux modérateurs, comme PATCH/DELETE sur les alertes
router.get("/", authenticate, requireModerator, getUsers);

// Création d'un user par un modérateur (tous rôles, y compris moderateur/super_volontaire)
router.post("/", authenticate, requireModerator, createUser);

// Mise à jour de son propre profil (username, quartier, mot de passe)
router.patch("/me", authenticate, updateProfile);

export default router;