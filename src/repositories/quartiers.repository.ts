import { getDB } from "../db.ts";
import type { Neighborhood } from "../type.ts";
import type { RowDataPacket, ResultSetHeader } from "mysql2";

// Retourne tous les quartiers triés par nom
export const findAllNeighborhood = async (): Promise<Neighborhood[]> => {
    const pool = getDB();

    const result = await pool.query<RowDataPacket[]>("SELECT * FROM neighborhood ORDER BY name");
    const rows = result[0];
    return rows as Neighborhood[];
};

// Cherche un quartier par son id

export const findNeighborhoodById = async (id: number) : Promise<Neighborhood | null> => {
     const pool = getDB();

     const result = await pool.query<RowDataPacket[]>("SELECT * FROM neighborhood WHERE id = ? ", [id]);
     const rows = result[0];

     if (rows[0]) {
        return rows[0] as Neighborhood;
     }
     return null;
    };

type CreateNeighborhood = {
    name: string;
    city: string;
    zipCode: string;
};

// Crée un nouveau quartier
export const createNeighborhood = async (data: CreateNeighborhood): Promise<Neighborhood> => {
    const pool = getDB();

    const result = await pool.query<ResultSetHeader>(
        "INSERT INTO neighborhood (name, city, zipCode) VALUES (?, ?, ?)",
        [data.name, data.city, data.zipCode]
    );
    return {
        id: result[0].insertId,
        name: data.name,
        city: data.city,
        zipCode: data.zipCode,
    };
;
}