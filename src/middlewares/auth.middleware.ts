import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { type AuthRequest, type UserRole } from "../type.ts";



export const authenticate = async (req: Request, res: Response, next: NextFunction) => {

    const authHeader = req.headers["authorization"];
    //console.log("authHeader:", authHeader);

    if(!authHeader)
    {
        return res.status(401).json({ message: "Unauthorized" });
    }

    const splitted = authHeader?.split(" ");
    //console.log("splitted:", splitted);

    if(splitted[0] !== "Bearer")
    {
        return res.status(401).json({ message: "Invalid format" });
    }
    //console.log("splitted[0]:", splitted[0]);

    if(!splitted[1])
    {
        return res.status(401).json({ message: "Invalid format" });
    }

    const token = splitted[1];
    //console.log("splitted[1]:", splitted[1]);


    const jwtSecretRecuperated = process.env.JWT_SECRET;

    if(!jwtSecretRecuperated)
    {
        return res.status(500).json({ message: "JWT secret is missing" });
    }


    try {

        const payload = jwt.verify(token, jwtSecretRecuperated) as { id: number; role: UserRole };
        //console.log("payload:", payload);

        (req as AuthRequest).user = payload;
        //console.log("req.user: ", (req as AuthRequest).user);


        next();

    } catch(error) {

        return res.status(401).json({ message: "Invalid token" });
    }
};


export const requireModerator = async (req: Request, res: Response, next: NextFunction) => {

    const connectedUser = (req as AuthRequest).user;

    if(!connectedUser)
    {
        return res.status(401).json({ message: "Unauthorized" });
    }


    if(connectedUser.role !== "moderateur")
    {
        return res.status(403).json({ message: "Moderator access required" });
    }

    next();
};


export const requireVolunteer = async (req: Request, res: Response, next: NextFunction) => {

    const connectedUser = (req as AuthRequest).user;

    if(!connectedUser)
    {
        return res.status(401).json({ message: "Unauthorized" });
    }


    if(connectedUser.role !== "volontaire")
    {
        return res.status(403).json({ message: "Volunteer access required" });
    }

    next();
};


// Garde générique : autorise l'accès si l'utilisateur connecté a l'un des rôles fournis.
// Utile pour les actions ouvertes à plusieurs rôles (ex: assigner une alerte -> modérateur OU super volontaire).
export const requireRoles = (...roles: UserRole[]) => {

    return async (req: Request, res: Response, next: NextFunction) => {

        const connectedUser = (req as AuthRequest).user;

        if(!connectedUser)
        {
            return res.status(401).json({ message: "Unauthorized" });
        }

        if(!roles.includes(connectedUser.role))
        {
            return res.status(403).json({ message: `Access restricted to: ${roles.join(", ")}` });
        }

        next();
    };
};