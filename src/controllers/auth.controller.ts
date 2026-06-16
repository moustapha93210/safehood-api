import { type Request, type Response } from "express";
import { z } from "zod";
import { registerSchema, type RegisterInput } from "../schema/auth.schema.ts";
import { findByEmail, create, type CreateUserData } from "../repositories/users.repository.ts";
import argon2 from "argon2";


export const register = async (req: Request, res: Response) => {
    try {
        
        // Validation de req.body avec Zod
        const resultRegister = registerSchema.safeParse(req.body);

        if(!resultRegister.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultRegister.error)
            });
        }


        // Les données sont bonnes ont cherche si l'email existe déjà
        const registerRecuperated: RegisterInput = {
            email: resultRegister.data.email,
            password: resultRegister.data.password,
            username: resultRegister.data.username,
            neighborhoodId: resultRegister.data.neighborhoodId
        };
        const existingUser = await findByEmail(registerRecuperated.email);

        if(existingUser)
        {
            return res.status(409).json({ message: "Email already used" });
        }


        // Hashage du mot de passe avec Argon2
        const hashedPassword = await argon2.hash(registerRecuperated.password);


        // Création et insertion de l'utilisateur
        const newUser: CreateUserData = {
            email: registerRecuperated.email,
            password: hashedPassword,
            username: registerRecuperated.username,
            role: "habitant",
            neighborhoodId: registerRecuperated.neighborhoodId

        };
        const userCreated = await create(newUser);


        const response = res.status(201).json({
            id: userCreated.id,
            email: userCreated.email,
            username: userCreated.username,
            role: userCreated.role,
            neighborhoodId: userCreated.neighborhoodId
        });

        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}