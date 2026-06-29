import { getDB } from "../db.ts";
import { type RowDataPacket } from "mysql2";
import type { Neighborhood } from "../type.ts";


export const findAllNeighborhoods = async (): Promise<Neighborhood[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM neighborhoods");

    const rows = selectResult[0];


    return rows as Neighborhood[];
};