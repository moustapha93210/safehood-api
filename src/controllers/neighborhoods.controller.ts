import type { Request, Response } from "express";
import { z } from "zod";
import { findAllNeighborhoods, findNeighborhoodById, assignSuperVolunteer } from "../repositories/neighborhoods.repository.ts";
import { assignSuperVolunteerSchema } from "../schema/neighborhoods.schema.ts";
import { findById as findUserById, updateUserRole } from "../repositories/users.repository.ts";


export const getNeighborhoods = async (req: Request, res: Response) => {

    try {

        // Récuperer tous les quartiers
        const neighborhoods = await findAllNeighborhoods();


        // Envoie d'une réponse HTTP 200
        const response = res.status(200).json({ neighborhoods: neighborhoods });

        return response;

    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Nomination du super volontaire d'un quartier. Réservé aux modérateurs (garde posée sur la route).
// Le user ciblé doit déjà être "volontaire" -- il est alors promu "super_volontaire" et rattaché au quartier.
export const setSuperVolunteer = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;
        const neighborhoodId = Number(idRecuperated);

        if(Number.isNaN(neighborhoodId) || !Number.isInteger(neighborhoodId) || neighborhoodId < 1)
        {
            return res.status(400).json({ message: "Invalid neighborhood id" });
        }


        const resultAssign = assignSuperVolunteerSchema.safeParse(req.body);

        if(!resultAssign.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultAssign.error)
            });
        }


        const existingNeighborhood = await findNeighborhoodById(neighborhoodId);

        if(!existingNeighborhood)
        {
            return res.status(404).json({ message: "Neighborhood not found" });
        }


        const targetUser = await findUserById(resultAssign.data.superVolunteerId);

        if(!targetUser)
        {
            return res.status(400).json({ message: "User not found" });
        }

        if(targetUser.role !== "volontaire" && targetUser.role !== "super_volontaire")
        {
            return res.status(400).json({ message: "User must already be a volunteer to become a super volunteer" });
        }


        // Promotion (idempotente si déjà super_volontaire) + rattachement au quartier
        if(targetUser.role !== "super_volontaire")
        {
            await updateUserRole(targetUser.id, "super_volontaire");
        }

        const updatedNeighborhood = await assignSuperVolunteer(neighborhoodId, targetUser.id);


        return res.status(200).json({ neighborhood: updatedNeighborhood });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};