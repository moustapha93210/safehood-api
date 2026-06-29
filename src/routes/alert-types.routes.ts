import { Router } from "express";
import { getAlertTypes } from "../controllers/alert-types.controller.ts";
import { authenticate } from "../middlewares/auth.middleware.ts";



const router = Router();


// Créer un handler pour les requêtes entrantes GET sur /alert-types
router.get("/", authenticate, getAlertTypes);



export default router;