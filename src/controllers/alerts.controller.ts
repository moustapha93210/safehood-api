import type { Request, Response } from "express";
import { z } from "zod";
import { type CreateAlertInput, createAlertSchema } from "../schema/alert.schema.ts";
import { type AuthRequest } from "../type.ts";
import { type CreateAlertData, create } from "../repositories/alerts.repository.ts";



export const createAlert = async (req: Request, res: Response) => {
    try {

        // Validation de req.body avec zod
        const resultAlert = createAlertSchema.safeParse(req.body)

        if(!resultAlert.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultAlert.error)
            });
        }


        // Récupération des données validées
        const alertRecuperated: CreateAlertInput = {
            description: resultAlert.data.description,
            alertTypeId: resultAlert.data.alertTypeId,
            neighborhoodId: resultAlert.data.neighborhoodId
        };


        // Récupération de l'utilisateur connecté
        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message : "Unauthorized" });
        }


        // Construction des données pour le repository
        const newAlertData: CreateAlertData = {
            description: alertRecuperated.description,
            userId: connectedUser.id,
            alertTypeId: alertRecuperated.alertTypeId,
            neighborhoodId: alertRecuperated.neighborhoodId
        };
        const createdAlert = await create(newAlertData);


        // Envoie d'une réponse HTTP 201
        const response = res.status(201).json({ alert: createdAlert });

        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}