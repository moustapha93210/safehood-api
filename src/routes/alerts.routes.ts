import { Router } from "express";
import { createAlert, getAlerts, getAlertById, patchAlertStatus } from "../controllers/alerts.controller.ts";
import { authenticate } from "../middlewares/auth.middleware.ts";


const router = Router();

// Créer un handler pour les requêtes entrantes POST sur /alerts
router.post("/", authenticate, createAlert);

// Créer un handler pour les requêtes entrantes GET sur /alerts
router.get("/", authenticate, getAlerts);

// Créer un handler pour les requêtes entrantes GET sur /:id
router.get("/:id", authenticate, getAlertById);

// Créer un handler pour les requêtes entrantes PATCH sur /:id
router.patch("/:id", authenticate, patchAlertStatus);







export default router;