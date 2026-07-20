import type { Response } from "express";
import { z } from "zod";
import type { AuthRequest } from "../type.ts";
import { findAll, findById, updateUser, type UpdateUserData } from "../repositories/users.repository.ts";
import { findNeighborhoodById } from "../repositories/neighborhoods.repository.ts";
import { updateProfileSchema } from "../schema/users.schema.ts";
import argon2 from "argon2";

export const getUsers = async (req: AuthRequest, res: Response) => {
    try {
        const users = await findAll();
        res.status(200).json({ users });
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch users" });
    }
};


// Mise à jour du profil du user connecté : username, quartier, et/ou mot de passe
// (ancien mot de passe requis pour en fixer un nouveau).
export const updateProfile = async (req: AuthRequest, res: Response) => {

    try {

        const connectedUser = req.user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        const resultUpdate = updateProfileSchema.safeParse(req.body);

        if(!resultUpdate.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultUpdate.error)
            });
        }

        const { username, neighborhoodId, currentPassword, newPassword } = resultUpdate.data;


        if(username === undefined && neighborhoodId === undefined && newPassword === undefined)
        {
            return res.status(400).json({ message: "Nothing to update" });
        }


        const existingUser = await findById(connectedUser.id);

        if(!existingUser)
        {
            return res.status(404).json({ message: "User not found" });
        }


        const dataToUpdate: UpdateUserData = {};

        if(username !== undefined)
        {
            dataToUpdate.username = username;
        }


        if(neighborhoodId !== undefined)
        {
            const existingNeighborhood = await findNeighborhoodById(neighborhoodId);

            if(!existingNeighborhood)
            {
                return res.status(400).json({ message: "Neighborhood not found" });
            }

            dataToUpdate.neighborhoodId = neighborhoodId;
        }


        if(newPassword !== undefined)
        {
            // currentPassword est garanti présent ici par le schéma Zod (refine)
            const isCurrentPasswordValid = await argon2.verify(existingUser.password, currentPassword!);

            if(!isCurrentPasswordValid)
            {
                return res.status(401).json({ message: "Current password is incorrect" });
            }

            dataToUpdate.password = await argon2.hash(newPassword);
        }


        const updatedUser = await updateUser(connectedUser.id, dataToUpdate);

        if(!updatedUser)
        {
            return res.status(404).json({ message: "User not found" });
        }


        return res.status(200).json({
            id: updatedUser.id,
            email: updatedUser.email,
            username: updatedUser.username,
            role: updatedUser.role,
            neighborhoodId: updatedUser.neighborhoodId
        });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};