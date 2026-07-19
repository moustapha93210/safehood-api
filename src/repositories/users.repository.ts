import { getDB } from "../db.ts";
import type { User, UserRole } from "../type.ts";
import type { RowDataPacket, ResultSetHeader } from "mysql2";


export const findByEmail = async (email: string): Promise<User | null> => {

    const pool = getDB();


    const result = await pool.query<RowDataPacket[]>("SELECT * FROM users WHERE email = ?", [email])
    //console.log(result[0]);
    //console.log(result);
    const rows = result[0];

    if(rows[0])
    {
        //console.log(rows[0]);
        //console.log(rows);
        return rows[0] as User;
    }
    return null;
}


export const findById = async (id: number): Promise<User | null> => {

    const pool = getDB();

    const result = await pool.query<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [id]);
    const rows = result[0];

    if(rows[0])
    {
        return rows[0] as User;
    }
    return null;
}


export type CreateUserData = {
    email: string;
    password: string;
    username: string;
    role: UserRole;
    neighborhoodId: number;
};

export const create = async (data: CreateUserData): Promise<User> => {

    const pool = getDB();

    const result = await pool.query<ResultSetHeader>("INSERT INTO users (email, password, username, role, neighborhoodId) VALUES (?, ?, ?, ?, ?)", [data.email, data.password, data.username, data.role, data.neighborhoodId])
    //console.log(result);

    return {
        id: result[0].insertId,
        email: data.email,
        password: data.password,
        username: data.username,
        role: data.role,
        neighborhoodId: data.neighborhoodId,
    };
}

export const findAll = async (): Promise<Omit<User, "password">[]> => {

    const pool = getDB();

    const result = await pool.query<RowDataPacket[]>(
        "SELECT id, email, username, role, neighborhoodId FROM users ORDER BY username ASC"
    );
    const rows = result[0];

    return rows as Omit<User, "password">[];
}