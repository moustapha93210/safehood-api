import { Router } from "express";
import { createAlert } from "../controllers/alerts.controller.ts";
import { authenticate } from "../middlewares/auth.middleware.ts";


const router = Router();

router.post("/", authenticate, createAlert);




export default router;