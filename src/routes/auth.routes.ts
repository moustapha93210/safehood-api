import { Router } from "express";
import { login, register, me } from "../controllers/auth.controller.ts";
import { authenticate } from "../middlewares/auth.middleware.ts";


const router = Router()

// Créer un handler pour les requêtes entrantes POST sur /register
router.post("/register", register);

// Créer un handler pour les requêtes entrantes POST sur /login
router.post("/login", login);


router.get("/me", authenticate, me);




export default router;