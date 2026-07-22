import type { Request, Response } from "express";
import { z } from "zod";
import type { AuthRequest } from "../type.ts";
import { findAll, findById, findByEmail, create, updateUser, deleteUser, findVolunteersByNeighborhoodId, type UpdateUserData, type CreateUserData } from "../repositories/users.repository.ts";
import { findNeighborhoodById, findNeighborhoodManagedBySuperVolunteer } from "../repositories/neighborhoods.repository.ts";
import { updateProfileSchema, createUserByModeratorSchema } from "../schema/users.schema.ts";
import { demoteVolunteerToResident } from "../repositories/users.repository.ts";
import argon2 from "argon2";
import { unassignActiveAlertsFromVolunteer } from "../repositories/alerts.repository.ts";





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


// Création d'un user par un modérateur (n'importe quel rôle, contrairement à /auth/register).
// Réservé aux modérateurs (garde de rôle posée sur la route).
export const createUser = async (req: AuthRequest, res: Response) => {

    try {

        const resultCreate = createUserByModeratorSchema.safeParse(req.body);

        if(!resultCreate.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultCreate.error)
            });
        }


        const existingUser = await findByEmail(resultCreate.data.email);

        if(existingUser)
        {
            return res.status(409).json({ message: "Email already used" });
        }


        const existingNeighborhood = await findNeighborhoodById(resultCreate.data.neighborhoodId);

        if(!existingNeighborhood)
        {
            return res.status(400).json({ message: "Neighborhood not found" });
        }


        const hashedPassword = await argon2.hash(resultCreate.data.password);

        const newUser: CreateUserData = {
            email: resultCreate.data.email,
            password: hashedPassword,
            username: resultCreate.data.username,
            role: resultCreate.data.role,
            neighborhoodId: resultCreate.data.neighborhoodId
        };

        const createdUser = await create(newUser);


        return res.status(201).json({
            id: createdUser.id,
            email: createdUser.email,
            username: createdUser.username,
            role: createdUser.role,
            neighborhoodId: createdUser.neighborhoodId
        });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Liste les volontaires du quartier géré par le super volontaire connecté.
// Portée déduite du token (jamais d'un paramètre client) -> pas d'IDOR.
export const getManagedVolunteers = async (req: Request, res: Response) => {

    try {

        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        const managedNeighborhood = await findNeighborhoodManagedBySuperVolunteer(connectedUser.id);

        if(!managedNeighborhood)
        {
            return res.status(403).json({ message: "No neighborhood is managed by this super volunteer" });
        }


        const volunteers = await findVolunteersByNeighborhoodId(managedNeighborhood.id);


        return res.status(200).json({ users: volunteers });

    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Mise à jour d'un user QUELCONQUE par un modérateur : username, quartier, et/ou rôle.
// Réservé aux modérateurs (garde de rôle posée sur la route).
export const updateUserByModerator = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;
        const userId = Number(idRecuperated);

        if(Number.isNaN(userId) || !Number.isInteger(userId) || userId < 1)
        {
            return res.status(400).json({ message: "Invalid user id" });
        }


        const resultUpdate = createUserByModeratorSchema.safeParse(req.body);

        if(!resultUpdate.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultUpdate.error)
            });
        }


        const existingUser = await findById(userId);

        if(!existingUser)
        {
            return res.status(404).json({ message: "User not found" });
        }


        const dataToUpdate: UpdateUserData = {};

        if(resultUpdate.data.username !== undefined)
        {
            dataToUpdate.username = resultUpdate.data.username;
        }

        if(resultUpdate.data.role !== undefined)
        {
            dataToUpdate.role = resultUpdate.data.role;
        }

        if(resultUpdate.data.neighborhoodId !== undefined)
        {
            const existingNeighborhood = await findNeighborhoodById(resultUpdate.data.neighborhoodId);

            if(!existingNeighborhood)
            {
                return res.status(400).json({ message: "Neighborhood not found" });
            }

            dataToUpdate.neighborhoodId = resultUpdate.data.neighborhoodId;
        }


        const updatedUser = await updateUser(userId, dataToUpdate);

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


// Suppression d'un user par un modérateur. Réservé aux modérateurs.
// Un user ayant créé des alertes (alerts.userId, FK RESTRICT) ne peut pas être
// supprimé tant que ces alertes existent -> on renvoie un 409 clair plutôt
// qu'un 500 brut sur l'erreur SQL de contrainte.
export const deleteUserByModerator = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;
        const userId = Number(idRecuperated);

        if(Number.isNaN(userId) || !Number.isInteger(userId) || userId < 1)
        {
            return res.status(400).json({ message: "Invalid user id" });
        }


        const connectedUser = (req as AuthRequest).user;

        if(connectedUser && connectedUser.id === userId)
        {
            return res.status(400).json({ message: "You cannot delete your own account" });
        }


        const existingUser = await findById(userId);

        if(!existingUser)
        {
            return res.status(404).json({ message: "User not found" });
        }


        await deleteUser(userId);


        return res.status(200).json({ message: "User deleted" });

    } catch(error: any) {

        if(error?.code === "ER_ROW_IS_REFERENCED_2" || error?.errno === 1451)
        {
            return res.status(409).json({
                message: "Cannot delete this user: they still have linked data (alerts created, reports, etc.)"
            });
        }

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// JavaFX
export const demoteVolunteer = async (req: Request, res: Response) => {

    try {

        // Validation de l'id de l'URL
        const idRecuperated = req.params.id;
        const targetUserId = Number(idRecuperated);

        if(Number.isNaN(targetUserId) || !Number.isInteger(targetUserId) || targetUserId < 1)
        {
            return res.status(400).json({ message: "Invalid user id" });
        }


        // Récupération de l'utilisateur connecté
        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        // Trouver le quartier géré par ce super volontaire
        const managedNeighborhood = await findNeighborhoodManagedBySuperVolunteer(connectedUser.id);

        if(!managedNeighborhood)
        {
            return res.status(403).json({ message: "No neighborhood is managed by this super volunteer" });
        }


        // Vérifier que la cible existe
        const targetUser = await findById(targetUserId);

        if(!targetUser)
        {
            return res.status(404).json({ message: "User not found" });
        }


        // La cible doit être un volontaire (on ne rétrograde pas un modérateur ou un super volontaire)
        if(targetUser.role !== "volontaire")
        {
            return res.status(400).json({ message: "Target user is not a volunteer" });
        }


        // La cible doit appartenir au quartier géré (anti-IDOR)
        if(targetUser.neighborhoodId !== managedNeighborhood.id)
        {
            return res.status(403).json({ message: "This volunteer is not part of your managed neighborhood" });
        }


        // Désassigner ses alertes en cours AVANT de le rétrograder
        // (il ne peut plus intervenir, donc ses alertes actives repartent en "nouvelle")
        await unassignActiveAlertsFromVolunteer(targetUserId);


        // Rétrogradation
        await demoteVolunteerToResident(targetUserId);


        return res.status(200).json({ message: "Volunteer demoted to resident" });

    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};