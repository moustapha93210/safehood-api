import type { Request, Response } from "express";
import { findAllNeighborhoods } from "../repositories/neighborhoods.repository.ts";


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