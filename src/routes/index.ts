import { Router } from "express";
import pingRoutes from "./ping.routes.ts";

const router = Router();

router.use(pingRoutes);






export default router;