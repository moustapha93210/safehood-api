import { getDB } from "../db.ts";
import { type RowDataPacket, type ResultSetHeader } from "mysql2";
import type { Alert } from "../type.ts";



export type CreateAlertData = {
    description: string;
    userId: number;
    alertTypeId: number;
    neighborhoodId: number;
}

export const create = async (data: CreateAlertData): Promise<Alert> => {

    const pool = getDB();

    const insertResult = await pool.query<ResultSetHeader>("INSERT INTO alerts (description, userId, alertTypeId, neighborhoodId) VALUES (?, ?, ?, ?)", [data.description, data.userId, data.alertTypeId, data.neighborhoodId]);
    //console.log("insertResult:", insertResult);

    const insertId = insertResult[0].insertId;
    //console.log("insertId:", insertId);

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM alerts WHERE id = ?", [insertId]);
    //console.log("selectResult:", selectResult);

    const rows = selectResult[0];
    //console.log("rows:", rows);

    if(!rows[0])
    {
        throw new Error("Alert created but not found");
    }

    const newAlertCreated: Alert = {
        id: insertId,
        description: rows[0].description,
        status: rows[0].status,
        createdAt: rows[0].createdAt,
        userId: rows[0].userId,
        alertTypeId: rows[0].alertTypeId,
        neighborhoodId: rows[0].neighborhoodId
    }
    //console.log("newAlertCreated:", newAlertCreated);

    return newAlertCreated;

};

