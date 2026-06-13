import { Router } from "express";
import { getUsers, getUserById, updateUser } from "../controllers/user.controller";

const router = Router();
 
router.get("/", getUsers);
router.get("/:id", getUserById);
router.get("/:id", updateUser);

export default router;