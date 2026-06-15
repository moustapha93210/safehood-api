import type { Request, Response } from "express";
import {
  findAllNeighborhood,
  findNeighborhoodById,
  createNeighborhood,
} from "../repositories/quartiers.repository.ts";

export const neighborhoodController = {
  // Retourne la liste de tous les quartiers
  async listNeighborhoods(_req: Request, res: Response) {
    try {
      const neighborhoods = await findAllNeighborhood();
      res.json(neighborhoods);
    } catch (error) {
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // Retourne un quartier par son id
  async getNeighborhood(req: Request, res: Response) {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) {
        return res.status(400).json({ message: "Invalid id" });
      }
      const neighborhood = await findNeighborhoodById(id);
      if (!neighborhood) {
        return res.status(404).json({ message: "Neighborhood not found" });
      }
      res.json(neighborhood);
    } catch (error) {
      res.status(500).json({ message: "Erreur serveur" });
    }
  },

  // Crée un nouveau quartier
  async addNeighborhood(req: Request, res: Response) {
    try {
      const { name, city, zipCode } = req.body;

      if (!name || !city || !zipCode) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const neighborhood = await createNeighborhood({ name, city, zipCode });
      res.status(201).json(neighborhood);
    } catch (error) {
      res.status(500).json({ message: "Erreur serveur" });
    }
  },
};
