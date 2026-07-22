import { getDB } from "../db.ts";
import { type RowDataPacket, type ResultSetHeader } from "mysql2";
import type { Alert, AlertStatus, InterventionReport, AlertWithVolunteerName } from "../type.ts";



export type CreateAlertData = {
    description: string;
    userId: number;
    alertTypeId: number;
    neighborhoodId: number;
};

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
        neighborhoodId: rows[0].neighborhoodId,
        assignedVolunteerId: rows[0].assignedVolunteerId
    }
    //console.log("newAlertCreated:", newAlertCreated);

    return newAlertCreated;

};


export const findAllAlerts = async (): Promise<Alert[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM alerts");
    //console.log("selectResult:", selectResult);

    const rows = selectResult[0];
    //console.log("rows:", rows);
    //console.log("selectResult[0]:", selectResult[0]);


    return rows as Alert[];
};


export const findAlertById = async(id: number): Promise<Alert | null> => {

    const pool = getDB();


    const result = await pool.query<RowDataPacket[]>("SELECT * FROM alerts WHERE id = ?", [id]);


    const rows = result[0];

    if(rows[0])
    {
        return rows[0] as Alert;
    }
    return null;

};


export const updateAlertStatus = async (id: number, status: AlertStatus): Promise<Alert | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>("UPDATE alerts SET status = ? WHERE id = ?", [status, id]);

    const updatedAlert = await findAlertById(id);


    return updatedAlert;
};


// Assignation = simple PROPOSITION désormais : le volontaire doit encore l'accepter
// (voir acceptAlertAssignment) avant que l'intervention soit réellement en cours.
export const assignVolunteerToAlert = async (id: number, volunteerId: number): Promise<Alert | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE alerts SET status = 'proposee', assignedVolunteerId = ? WHERE id = ?",
        [volunteerId, id]
    );

    const updatedAlert = await findAlertById(id);

    return updatedAlert;
};


export const acceptAlertAssignment = async (id: number): Promise<Alert | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE alerts SET status = 'assignee' WHERE id = ?",
        [id]
    );

    const updatedAlert = await findAlertById(id);

    return updatedAlert;
};


// Refus de la proposition : l'alerte repart à zéro (statut "nouvelle", plus de
// volontaire assigné) pour qu'un modérateur/super volontaire puisse en proposer
// un autre.
export const rejectAlertAssignment = async (id: number): Promise<Alert | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE alerts SET status = 'nouvelle', assignedVolunteerId = NULL WHERE id = ?",
        [id]
    );

    const updatedAlert = await findAlertById(id);

    return updatedAlert;
};


export const markAlertCompleted = async (id: number): Promise<Alert | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE alerts SET status = 'terminee' WHERE id = ?",
        [id]
    );

    const updatedAlert = await findAlertById(id);

    return updatedAlert;
};


// JavaFX
export const closeAlert = async (id: number): Promise<Alert | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE alerts SET status = 'cloturee' WHERE id = ?",
        [id]
    );

    const updatedAlert = await findAlertById(id);

    return updatedAlert;
};


export const deleteAlert = async (id: number): Promise<void> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>("DELETE FROM alerts WHERE id = ?", [id]);

};


export const createInterventionReport = async (alertId: number, volunteerId: number, content: string): Promise<InterventionReport> => {

    const pool = getDB();

    const insertResult = await pool.query<ResultSetHeader>(
        "INSERT INTO intervention_reports (alertId, volunteerId, content) VALUES (?, ?, ?)",
        [alertId, volunteerId, content]
    );

    const insertId = insertResult[0].insertId;

    const selectResult = await pool.query<RowDataPacket[]>("SELECT * FROM intervention_reports WHERE id = ?", [insertId]);

    const rows = selectResult[0];

    return rows[0] as InterventionReport;
};


export const findInterventionReportByAlertId = async (alertId: number): Promise<InterventionReport | null> => {

    const pool = getDB();

    const result = await pool.query<RowDataPacket[]>("SELECT * FROM intervention_reports WHERE alertId = ?", [alertId]);

    const rows = result[0];

    if(rows[0])
    {
        return rows[0] as InterventionReport;
    }
    return null;
};


// JavaFX
export const findAlertsByNeighborhoodId = async (neighborhoodId: number): Promise<AlertWithVolunteerName[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>(
        `SELECT alerts.*, users.username AS assignedVolunteerName
         FROM alerts
                  LEFT JOIN users ON users.id = alerts.assignedVolunteerId
         WHERE alerts.neighborhoodId = ?`,
        [neighborhoodId]
    );

    const rows = selectResult[0];

    return rows as AlertWithVolunteerName[];
};


//JavaX
// Récupère les rapports d'intervention des alertes d'un quartier donné.
// Utilisé pour associer chaque rapport à son alerte côté service (sans JOIN).
export const findReportsByNeighborhoodId = async (neighborhoodId: number): Promise<{ alertId: number; content: string }[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>(
        `SELECT alertId, content
         FROM intervention_reports
         WHERE alertId IN (SELECT id FROM alerts WHERE neighborhoodId = ?)
         ORDER BY id`,
        [neighborhoodId]
    );

    const rows = selectResult[0];

    return rows as { alertId: number; content: string }[];
};


// JavaFX
// Désassigne les alertes EN COURS (proposee/assignee) d'un volontaire et les repasse en "nouvelle".
// Les alertes terminees/cloturees/rejetees ne sont PAS touchées (historique préservé).
export const unassignActiveAlertsFromVolunteer = async (volunteerId: number): Promise<void> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        `UPDATE alerts
         SET status = 'nouvelle', assignedVolunteerId = NULL
         WHERE assignedVolunteerId = ? AND status IN ('proposee', 'assignee')`,
        [volunteerId]
    );
};