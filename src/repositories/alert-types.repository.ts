import { getDB } from "../db.ts";
import type { RowDataPacket } from "mysql2";
import type { AlertType } from "../type.ts";


export const findAllAlertTypes = async (): Promise<AlertType[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM alert_types");

    const rows = selectResult[0];


    return rows as AlertType[];
};