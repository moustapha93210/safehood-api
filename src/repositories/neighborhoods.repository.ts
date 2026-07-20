import { getDB } from "../db.ts";
import { type RowDataPacket, type ResultSetHeader } from "mysql2";
import type { Neighborhood } from "../type.ts";


export const findAllNeighborhoods = async (): Promise<Neighborhood[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM neighborhoods");

    const rows = selectResult[0];


    return rows as Neighborhood[];
};


export const findNeighborhoodById = async(id: number): Promise<Neighborhood | null> => {

    const pool = getDB();


    const result = await pool.query<RowDataPacket[]>("SELECT * FROM neighborhoods WHERE id = ?", [id]);


    const rows = result[0];

    if(rows[0])
    {
        return rows[0] as Neighborhood;
    }
    return null;

};


export const findNeighborhoodManagedBySuperVolunteer = async (superVolunteerId: number): Promise<Neighborhood | null> => {

    const pool = getDB();

    const result = await pool.query<RowDataPacket[]>("SELECT * FROM neighborhoods WHERE superVolunteerId = ?", [superVolunteerId]);

    const rows = result[0];

    if(rows[0])
    {
        return rows[0] as Neighborhood;
    }
    return null;
};


export const assignSuperVolunteer = async (neighborhoodId: number, superVolunteerId: number): Promise<Neighborhood | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE neighborhoods SET superVolunteerId = ? WHERE id = ?",
        [superVolunteerId, neighborhoodId]
    );

    return findNeighborhoodById(neighborhoodId);
};