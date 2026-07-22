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


export type UpdateUserData = {
    username?: string;
    neighborhoodId?: number;
    password?: string;
    role?: UserRole;
};

export const updateUser = async (id: number, data: UpdateUserData): Promise<User | null> => {

    const pool = getDB();

    const fields: string[] = [];
    const values: (string | number)[] = [];

    if(data.username !== undefined)
    {
        fields.push("username = ?");
        values.push(data.username);
    }

    if(data.neighborhoodId !== undefined)
    {
        fields.push("neighborhoodId = ?");
        values.push(data.neighborhoodId);
    }

    if(data.password !== undefined)
    {
        fields.push("password = ?");
        values.push(data.password);
    }

    if(data.role !== undefined)
    {
        fields.push("role = ?");
        values.push(data.role);
    }

    if(fields.length === 0)
    {
        return findById(id);
    }

    values.push(id);

    await pool.query<ResultSetHeader>(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`, values);

    return findById(id);
};


export const updateUserRole = async (id: number, role: UserRole): Promise<User | null> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>("UPDATE users SET role = ? WHERE id = ?", [role, id]);

    return findById(id);
};


// Liste les volontaires (role = 'volontaire') d'un quartier donné.
// SELECT explicite SANS le password : on ne renvoie jamais de hash au client.
export const findVolunteersByNeighborhoodId = async (neighborhoodId: number): Promise<Omit<User, "password">[]> => {

    const pool = getDB();

    const selectResult = await pool.query<RowDataPacket[]>(
        `SELECT id, email, username, role, neighborhoodId
         FROM users
         WHERE role = 'volontaire' AND neighborhoodId = ?`,
        [neighborhoodId]
    );

    const rows = selectResult[0];

    return rows as Omit<User, "password">[];
};


export const deleteUser = async (id: number): Promise<void> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>("DELETE FROM users WHERE id = ?", [id]);
};


// JavaFX
export const demoteVolunteerToResident = async (userId: number): Promise<void> => {

    const pool = getDB();

    await pool.query<ResultSetHeader>(
        "UPDATE users SET role = 'habitant' WHERE id = ?",
        [userId]
    );
};