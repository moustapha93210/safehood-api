import { Router } from "express";
import { neighborhoodController } from "../controllers/quartiers.controller.ts";

const router = Router();

router.get("/", neighborhoodController.listNeighborhoods);
router.get("/:id", neighborhoodController.getNeighborhood);
router.post("/", neighborhoodController.addNeighborhood);

export default router;
