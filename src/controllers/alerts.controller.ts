import type { Request, Response } from "express";
import { z } from "zod";
import { type CreateAlertInput, createAlertSchema, updateAlertStatusSchema, assignVolunteerSchema } from "../schema/alert.schema.ts";
import { type AuthRequest } from "../type.ts";
import { type CreateAlertData, create, findAllAlerts, findAlertById, updateAlertStatus, deleteAlert, assignVolunteerToAlert, markAlertCompleted } from "../repositories/alerts.repository.ts";
import { findNeighborhoodById } from "../repositories/neighborhoods.repository.ts";
import { findAlertTypeById } from "../repositories/alert-types.repository.ts";
import { findById as findUserById } from "../repositories/users.repository.ts";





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


        const existingNeighborhood = await findNeighborhoodById(alertRecuperated.neighborhoodId);

        if(!existingNeighborhood)
        {
            return res.status(400).json({ message: "Neighborhood not found" });
        }


        const existingAlertType = await findAlertTypeById(alertRecuperated.alertTypeId);

        if(!existingAlertType)
        {
            return res.status(400).json({ message: "Alert type not found" });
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
};


export const getAlerts = async (req: Request, res: Response) => {

    try {

        // Récuperer toutes les alertes
        const alerts = await findAllAlerts();


        // Envoie d'une réponse HTTP 200
        const response = res.status(200).json({ alerts: alerts });

        return response;


    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const getAlertById = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;

        // Conversion en Number
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        // Vérification si l'alerte existe
        const alert = await findAlertById(alertId);

        if(!alert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        const response = res.status(200).json({ alert });


        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const patchAlertStatus = async (req: Request, res: Response) => {

    try {

        // Validation de l'id de l'URL
        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        // Validation du body avec Zod
        const statusRecuperated = updateAlertStatusSchema.safeParse(req.body);

        if(!statusRecuperated.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(statusRecuperated.error)
            });
        }


        // Vérification de l'existence de l'alerte
        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message:  "Alert not found"});
        }


        // Mise à jour du status
        const patchedAlert = await updateAlertStatus(alertId, statusRecuperated.data.status);



        // Envoie de la réponse Http
        const response = res.status(200).json({ alert: patchedAlert });


        return response;


    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }

};


// Assigne un volontaire à une alerte. Réservé aux modérateurs (garde de rôle posée sur la route).
export const assignVolunteer = async (req: Request, res: Response) => {

    try {

        // Validation de l'id de l'URL
        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        // Validation du body avec Zod
        const resultAssign = assignVolunteerSchema.safeParse(req.body);

        if(!resultAssign.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultAssign.error)
            });
        }


        // Vérification de l'existence de l'alerte
        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        // Vérification que le volontaire ciblé existe et a bien le rôle "volontaire"
        const targetVolunteer = await findUserById(resultAssign.data.volunteerId);

        if(!targetVolunteer)
        {
            return res.status(400).json({ message: "Volunteer not found" });
        }

        if(targetVolunteer.role !== "volontaire")
        {
            return res.status(400).json({ message: "Target user is not a volunteer" });
        }


        // Assignation : statut -> "assignee" + lien vers le volontaire
        const updatedAlert = await assignVolunteerToAlert(alertId, resultAssign.data.volunteerId);


        const response = res.status(200).json({ alert: updatedAlert });

        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Marque une alerte comme terminée. Autorisation au niveau ressource :
// il faut être le volontaire précisément assigné à CETTE alerte (pas juste avoir le rôle "volontaire").
export const completeAlert = async (req: Request, res: Response) => {

    try {

        // Validation de l'id de l'URL
        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        // Récupération de l'utilisateur connecté
        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        // Vérification de l'existence de l'alerte
        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        // Autorisation au niveau ressource : le volontaire connecté doit être celui assigné à cette alerte
        if(existingAlert.assignedVolunteerId !== connectedUser.id)
        {
            return res.status(403).json({ message: "You are not the volunteer assigned to this alert" });
        }


        // L'alerte doit être en cours d'intervention pour pouvoir être marquée terminée
        if(existingAlert.status !== "assignee")
        {
            return res.status(409).json({ message: "Alert must be assigned before it can be marked as completed" });
        }


        const updatedAlert = await markAlertCompleted(alertId);


        const response = res.status(200).json({ alert: updatedAlert });

        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const deleteAlertById = async (req: Request, res: Response) => {

    try {

        // Validation de l'id de l'URL
        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        // Vérification si l'alerte existe
        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        // Suppresion de l'alerte
        await deleteAlert(alertId);


        // Envoie de la réponse Http
        const response = res.status(200).json({ message: "Alert deleted" });
        // const response = res.status(204).send(); // convention REST

        return response;

    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};