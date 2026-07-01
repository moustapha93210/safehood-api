import { getDB } from "../db.ts";
import { type RowDataPacket } from "mysql2";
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