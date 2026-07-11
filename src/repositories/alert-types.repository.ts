import { getDB } from "../db.ts";
import type { RowDataPacket } from "mysql2";
import type { AlertType } from "../type.ts";


export const findAllAlertTypes = async (): Promise<AlertType[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM alert_types");

    const rows = selectResult[0];


    return rows as AlertType[];
};


export const findAlertTypeById = async (id: number): Promise<AlertType | null> =>{

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM alert_types WHERE id = ?", [id]);

    const rows = selectResult[0];

    if(rows[0])
    {
        return rows[0] as AlertType;
    }
    return null;
}