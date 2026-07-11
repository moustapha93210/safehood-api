import { Router } from "express";
import { getNeighborhoods } from "../controllers/neighborhoods.controller.ts";


const router = Router();


// Créer un handler pour les requêtes entrantes GET sur /neighborhoods
router.get("/", getNeighborhoods);



export default router;