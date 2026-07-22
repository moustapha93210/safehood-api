import type { Request, Response } from "express";
import { z } from "zod";
import { type CreateAlertInput, createAlertSchema, updateAlertStatusSchema, assignVolunteerSchema, completeAlertSchema } from "../schema/alert.schema.ts";
import { type AuthRequest } from "../type.ts";
import { type CreateAlertData, create, findAllAlerts, findAlertById, updateAlertStatus, deleteAlert, assignVolunteerToAlert, acceptAlertAssignment, rejectAlertAssignment, markAlertCompleted, createInterventionReport, findInterventionReportByAlertId, findAlertsByNeighborhoodId, findReportsByNeighborhoodId, closeAlert } from "../repositories/alerts.repository.ts";
import { findNeighborhoodById, findNeighborhoodManagedBySuperVolunteer } from "../repositories/neighborhoods.repository.ts";
import { findAlertTypeById } from "../repositories/alert-types.repository.ts";
import { findById as findUserById } from "../repositories/users.repository.ts";
import { getNeighborhoods } from "./neighborhoods.controller.ts";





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


// Assigne un volontaire à une alerte.
// Réservé aux modérateurs (portée illimitée) et aux super volontaires (portée limitée à leur quartier géré).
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


        // Autorisation au niveau ressource pour le super volontaire :
        // il ne peut agir que sur son propre quartier géré, et uniquement vers des
        // volontaires résidant dans ce même quartier.
        if(connectedUser.role === "super_volontaire")
        {
            const managedNeighborhood = await findNeighborhoodManagedBySuperVolunteer(connectedUser.id);

            if(!managedNeighborhood)
            {
                return res.status(403).json({ message: "No neighborhood is managed by this super volunteer" });
            }

            if(existingAlert.neighborhoodId !== managedNeighborhood.id)
            {
                return res.status(403).json({ message: "This alert is outside your managed neighborhood" });
            }

            if(targetVolunteer.neighborhoodId !== managedNeighborhood.id)
            {
                return res.status(400).json({ message: "This volunteer is not part of your managed neighborhood" });
            }
        }
        // Le modérateur, lui, n'a aucune restriction de quartier (gestion globale).


        // Proposition : statut -> "proposee" + lien vers le volontaire visé.
        // Le volontaire doit encore l'accepter (PATCH /alerts/:id/accept) pour que
        // l'intervention passe réellement "en cours" (statut "assignee").
        const updatedAlert = await assignVolunteerToAlert(alertId, resultAssign.data.volunteerId);


        const response = res.status(200).json({ alert: updatedAlert });

        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Le volontaire proposé accepte l'intervention (statut "proposee" -> "assignee").
// Autorisation au niveau ressource : il faut être précisément le volontaire visé par la proposition.
export const acceptAlert = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        if(existingAlert.assignedVolunteerId !== connectedUser.id)
        {
            return res.status(403).json({ message: "You are not the volunteer proposed for this alert" });
        }


        if(existingAlert.status !== "proposee")
        {
            return res.status(409).json({ message: "This alert is not currently proposed for acceptance" });
        }


        const updatedAlert = await acceptAlertAssignment(alertId);

        return res.status(200).json({ alert: updatedAlert });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Le volontaire proposé refuse l'intervention (statut "proposee" -> "nouvelle",
// assignedVolunteerId remis à null pour permettre une nouvelle proposition).
export const rejectAlert = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        if(existingAlert.assignedVolunteerId !== connectedUser.id)
        {
            return res.status(403).json({ message: "You are not the volunteer proposed for this alert" });
        }


        if(existingAlert.status !== "proposee")
        {
            return res.status(409).json({ message: "This alert is not currently proposed for acceptance" });
        }


        const updatedAlert = await rejectAlertAssignment(alertId);

        return res.status(200).json({ alert: updatedAlert });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Marque une alerte comme terminée. Autorisation au niveau ressource :
// il faut être le volontaire précisément assigné à CETTE alerte (pas juste avoir le rôle "volontaire").
// Un rapport d'intervention (texte libre) est obligatoire et est enregistré en base.
export const completeAlert = async (req: Request, res: Response) => {

    try {

        // Validation de l'id de l'URL
        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        // Validation du body (rapport d'intervention obligatoire)
        const resultComplete = completeAlertSchema.safeParse(req.body);

        if(!resultComplete.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultComplete.error)
            });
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

        const report = await createInterventionReport(alertId, connectedUser.id, resultComplete.data.report);


        const response = res.status(200).json({ alert: updatedAlert, report });

        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Consultation d'un rapport d'intervention. Réservé au modérateur (backoffice) et
// au volontaire qui en est l'auteur.
export const getAlertReport = async (req: Request, res: Response) => {

    try {

        const idRecuperated = req.params.id;
        const alertId = Number(idRecuperated);

        if(Number.isNaN(alertId) || !Number.isInteger(alertId) || alertId < 1)
        {
            return res.status(400).json({ message: "Invalid alert id" });
        }


        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        const report = await findInterventionReportByAlertId(alertId);

        if(!report)
        {
            return res.status(404).json({ message: "Report not found" });
        }


        if(connectedUser.role !== "moderateur" && connectedUser.id !== report.volunteerId)
        {
            return res.status(403).json({ message: "Access restricted to the moderator or the report's author" });
        }


        return res.status(200).json({ report });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


// Suppression d'une alerte : le modérateur peut toujours (garde de rôle posée sur la route),
// et le créateur de l'alerte peut supprimer la sienne tant qu'elle n'a pas encore été prise en charge.
export const deleteAlertById = async (req: Request, res: Response) => {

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


        // Vérification si l'alerte existe
        const existingAlert = await findAlertById(alertId);

        if(!existingAlert)
        {
            return res.status(404).json({ message: "Alert not found" });
        }


        // Autorisation : modérateur (portée illimitée) OU créateur de l'alerte, mais seulement
        // si elle est encore "nouvelle" (pas déjà prise en charge par un volontaire/super volontaire).
        const isModerator = connectedUser.role === "moderateur";
        const isOwner = existingAlert.userId === connectedUser.id;

        if(!isModerator && !isOwner)
        {
            return res.status(403).json({ message: "You are not allowed to delete this alert" });
        }

        if(!isModerator && isOwner && existingAlert.status !== "nouvelle")
        {
            return res.status(409).json({ message: "You can only delete an alert that has not been taken in charge yet" });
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


// Gérer les alertes du quartier du super volontaire JavaFX
export const getManagedAlerts = async (req: Request, res: Response) => {

    try {

        // Récupération de l'utilisateur connecté
        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }


        // Trouver le quartier géré par ce super volontaire
        const managedNeighborhood = await findNeighborhoodManagedBySuperVolunteer(connectedUser.id);

        // Si aucun quartier géré
        if(!managedNeighborhood)
        {
            return res.status(403).json({ message: "No neighborhood is managed by this super volunteer" });
        }


        // Récupérer les alertes de ce quartier
        const alerts = await findAlertsByNeighborhoodId(managedNeighborhood.id);

        const reports = await findReportsByNeighborhoodId(managedNeighborhood.id);

        // Une alerte peut avoir PLUSIEURS rapports : on accumule tous les contenus dans un tableau par alertId
        const reportsByAlertId = new Map<number, string[]>();
        for (const report of reports)
        {
            const existing = reportsByAlertId.get(report.alertId);

            if (existing)
            {
                existing.push(report.content);
            }
            else
            {
                reportsByAlertId.set(report.alertId, [report.content]);
            }
        }

        const alertsWithReport = alerts.map((alerte) => ({

            id: alerte.id,
            description: alerte.description,
            status: alerte.status,
            createdAt: alerte.createdAt,
            userId: alerte.userId,
            alertTypeId: alerte.alertTypeId,
            neighborhoodId: alerte.neighborhoodId,
            assignedVolunteerId: alerte.assignedVolunteerId,
            assignedVolunteerName: alerte.assignedVolunteerName,
            interventionReport: reportsByAlertId.get(alerte.id)?.join(" | ") ?? null,
        }));

        const response = res.status(200).json({ alerts: alertsWithReport });

        return response;

    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }

};


export const closeAlertController = async (req: Request, res: Response) => {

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


        // Autorisation au niveau ressource pour le super volontaire :
        // il ne peut clôturer QUE les alertes de son quartier géré.
        if(connectedUser.role === "super_volontaire")
        {
            const managedNeighborhood = await findNeighborhoodManagedBySuperVolunteer(connectedUser.id);

            if(!managedNeighborhood)
            {
                return res.status(403).json({ message: "No neighborhood is managed by this super volunteer" });
            }

            if(existingAlert.neighborhoodId !== managedNeighborhood.id)
            {
                return res.status(403).json({ message: "This alert is outside your managed neighborhood" });
            }
        }
        // Le modérateur n'a aucune restriction de quartier.


        const updatedAlert = await closeAlert(alertId);


        const response = res.status(200).json({ alert: updatedAlert });

        return response;

    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};