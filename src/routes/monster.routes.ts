import { Router } from "express";
import { getMonsters, getMonsterById } from "../controllers/monster.controller";

const router = Router();

router.get("/", getMonsters);
router.get("/:id", getMonsterById);

export default router;