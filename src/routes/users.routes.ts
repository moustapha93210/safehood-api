import { Router } from "express";
import { getUsers, updateProfile, createUser, getManagedVolunteers, updateUserByModerator, deleteUserByModerator, demoteVolunteer } from "../controllers/users.controller.ts";
import { authenticate, requireModerator, requireRoles } from "../middlewares/auth.middleware.ts";

const router = Router();

// Réservé aux modérateurs, comme PATCH/DELETE sur les alertes
router.get("/", authenticate, requireModerator, getUsers);

// Création d'un user par un modérateur (tous rôles, y compris moderateur/super_volontaire)
router.post("/", authenticate, requireModerator, createUser);

// Mise à jour de son propre profil (username, quartier, mot de passe)
router.patch("/me", authenticate, updateProfile);

// Volontaires du quartier géré (console super volontaire)
router.get("/managed-volunteers", authenticate, requireRoles("super_volontaire"), getManagedVolunteers);

// IMPORTANT : ces deux routes génériques /:id doivent rester APRÈS les routes
// littérales ci-dessus (/me, /managed-volunteers), sinon Express les intercepterait
// en interprétant "me"/"managed-volunteers" comme une valeur de :id.

// Modification d'un user quelconque par un modérateur (username, quartier, rôle)
router.patch("/:id", authenticate, requireModerator, updateUserByModerator);

// Suppression d'un user par un modérateur
router.delete("/:id", authenticate, requireModerator, deleteUserByModerator);

// Rétrograder un volontaire de mon quartier en habitant (console super volontaire)
router.patch("/:id/demote", authenticate, requireRoles("super_volontaire"), demoteVolunteer);


export default router;