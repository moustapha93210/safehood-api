import { Router } from "express";
import { getAlerts, getAlertById, createAlert, updateAlertStatus } from "../controllers/alert.controller";

const router = Router();

router.get("/", getAlerts);
router.get("/:id", getAlertById);
router.post("/", createAlert);
router.post("/:d/status", updateAlertStatus);

export default router;