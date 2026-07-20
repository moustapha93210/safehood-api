import { Router } from "express";
import { getNeighborhoods, setSuperVolunteer } from "../controllers/neighborhoods.controller.ts";
import { authenticate, requireModerator } from "../middlewares/auth.middleware.ts";


const router = Router();


// Créer un handler pour les requêtes entrantes GET sur /neighborhoods
router.get("/", getNeighborhoods);

// Nommer le super volontaire d'un quartier (réservé aux modérateurs)
router.patch("/:id/super-volunteer", authenticate, requireModerator, setSuperVolunteer);



export default router;