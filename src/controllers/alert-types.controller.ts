import type { Request, Response } from "express";
import { findAllAlertTypes } from "../repositories/alert-types.repository.ts";


export const getAlertTypes = async (req: Request, res: Response) => {

    try {

        // Récuperer tous les types d'alertes
        const alertTypes = await findAllAlertTypes();


        // Envoie d'une réponse HTTP 200
        const response = res.status(200).json({ alertTypes: alertTypes });

        return response;
        
    } catch (error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" }); 
    }
};