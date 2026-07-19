import { Router } from "express";
import { createAlert, getAlerts, getAlertById, patchAlertStatus, deleteAlertById, assignVolunteer, completeAlert } from "../controllers/alerts.controller.ts";
import { authenticate, requireModerator, requireVolunteer } from "../middlewares/auth.middleware.ts";


const router = Router();

// Créer un handler pour les requêtes entrantes POST sur /alerts
router.post("/", authenticate, createAlert);

// Créer un handler pour les requêtes entrantes GET sur /alerts
router.get("/", authenticate, getAlerts);

// Créer un handler pour les requêtes entrantes GET sur /:id
router.get("/:id", authenticate, getAlertById);

// Créer un handler pour les requêtes entrantes PATCH sur /:id
router.patch("/:id", authenticate, requireModerator, patchAlertStatus);

// Assigner un volontaire à une alerte (réservé aux modérateurs)
router.patch("/:id/assign", authenticate, requireModerator, assignVolunteer);

// Marquer une alerte comme terminée (réservé aux volontaires ; l'autorisation
// au niveau ressource -- "est-ce bien LE volontaire assigné ?" -- est vérifiée dans le contrôleur)
router.patch("/:id/complete", authenticate, requireVolunteer, completeAlert);

// Créer un handler pour les requêtes entrantes DELETE sur /:id
router.delete("/:id", authenticate, requireModerator, deleteAlertById);






export default router;