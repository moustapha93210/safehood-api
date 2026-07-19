import type { Response } from "express";
import type { AuthRequest } from "../type.ts";
import { findAll } from "../repositories/users.repository.ts";

export const getUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await findAll();
        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users" });
    }
};