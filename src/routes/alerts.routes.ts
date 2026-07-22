import { Router } from "express";
import { createAlert, getAlerts, getAlertById, patchAlertStatus, deleteAlertById, assignVolunteer, acceptAlert, rejectAlert, completeAlert, getAlertReport, getManagedAlerts, closeAlertController } from "../controllers/alerts.controller.ts";
import { authenticate, requireModerator, requireVolunteer, requireRoles } from "../middlewares/auth.middleware.ts";


const router = Router();

// Créer un handler pour les requêtes entrantes POST sur /alerts
router.post("/", authenticate, createAlert);

// Créer un handler pour les requêtes entrantes GET sur /alerts
router.get("/", authenticate, getAlerts);

// Liste des alertes du quartier géré par le super volontaire connecté (console JavaFX uniquement)
router.get("/managed", authenticate, requireRoles("super_volontaire"), getManagedAlerts);

// Créer un handler pour les requêtes entrantes GET sur /:id
router.get("/:id", authenticate, getAlertById);

// Créer un handler pour les requêtes entrantes PATCH sur /:id
router.patch("/:id", authenticate, requireModerator, patchAlertStatus);

// Assigner un volontaire à une alerte (modérateur : portée globale ; super volontaire : portée limitée
// à son quartier géré, vérifié dans le contrôleur). Ceci ne fait plus que PROPOSER l'intervention.
router.patch("/:id/assign", authenticate, requireRoles("moderateur", "super_volontaire"), assignVolunteer);

// Clôturer une alerte (modérateur : global ; super volontaire : son quartier géré, vérifié dans le contrôleur)
router.patch("/:id/close", authenticate, requireRoles("moderateur", "super_volontaire"), closeAlertController);

// Le volontaire proposé accepte l'intervention (statut "proposee" -> "assignee")
router.patch("/:id/accept", authenticate, requireVolunteer, acceptAlert);

// Le volontaire proposé refuse l'intervention (statut "proposee" -> "nouvelle", plus de volontaire assigné)
router.patch("/:id/reject", authenticate, requireVolunteer, rejectAlert);

// Marquer une alerte comme terminée (réservé aux volontaires ; l'autorisation
// au niveau ressource -- "est-ce bien LE volontaire assigné ?" -- est vérifiée dans le contrôleur)
router.patch("/:id/complete", authenticate, requireVolunteer, completeAlert);

// Consulter le rapport d'intervention d'une alerte (modérateur ou auteur du rapport)
router.get("/:id/report", authenticate, getAlertReport);

// Supprimer une alerte : modérateur (toujours) ou créateur de l'alerte (seulement si "nouvelle"),
// autorisation fine vérifiée dans le contrôleur
router.delete("/:id", authenticate, deleteAlertById);



export default router;