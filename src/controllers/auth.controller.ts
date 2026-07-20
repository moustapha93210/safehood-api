import type { Request, Response } from "express";
import { z } from "zod";
import { loginSchema, registerSchema, type RegisterInput, type LoginInput } from "../schema/auth.schema.ts";
import { findByEmail, create, type CreateUserData } from "../repositories/users.repository.ts";
import argon2 from "argon2";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { AuthRequest } from "../type.ts";
import { findNeighborhoodById } from "../repositories/neighborhoods.repository.ts";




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
            neighborhoodId: resultRegister.data.neighborhoodId,
            role: resultRegister.data.role
        };
        const existingUser = await findByEmail(registerRecuperated.email);

        if(existingUser)
        {
            return res.status(409).json({ message: "Email already used" });
        }


        // Vérification que le quartier existe (évite un 500 sur FK inexistante)
        const existingNeighborhood = await findNeighborhoodById(registerRecuperated.neighborhoodId);

        if(!existingNeighborhood)
        {
            return res.status(400).json({ message: "Neighborhood not found" });
        }


        // Hashage du mot de passe avec Argon2
        const hashedPassword = await argon2.hash(registerRecuperated.password);


        // Création et insertion de l'utilisateur
        const newUser: CreateUserData = {
            email: registerRecuperated.email,
            password: hashedPassword,
            username: registerRecuperated.username,
            role: registerRecuperated.role,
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
};


export const login = async (req: Request, res: Response) => {
    try {

        // Valider le body avec Zod
        const resultLogin = loginSchema.safeParse(req.body);

        if(!resultLogin.success)
        {
            return res.status(400).json({
                message: "Bad Request",
                error: z.treeifyError(resultLogin.error)
            });
        }


        // Chercher l’utilisateur par email
        const loginRecuperated: LoginInput = {
            email: resultLogin.data.email,
            password: resultLogin.data.password
        };
        const existingUser = await findByEmail(loginRecuperated.email);

        if(!existingUser)
        {
            return res.status(401).json({ message: "Invalid credentials" });
        }


        // Vérifier le mot de passe avec argon2.verify
        const isPasswordValid = await argon2.verify(existingUser.password, loginRecuperated.password);

        if(!isPasswordValid)
        {
            return res.status(401).json({ message: "Invalid credentials" });
        }


        // Récupération du JWT_SECRET
        const jwtSecretRecuperated = process.env.JWT_SECRET;

        if(!jwtSecretRecuperated)
        {
            return res.status(500).json({ message: "JWT secret is missing" });
        }


        // Création du payload
        const tokenPayload = {
            id: existingUser.id,
            role: existingUser.role
        };


        // Génération du JWT
        const jwtExpiresInRecuperated = process.env.JWT_EXPIRES_IN

        if(!jwtExpiresInRecuperated)
        {
            return res.status(500).json({ message: "JWT expiration is missing" });
        }

        // Convertir jwtExpiresInRecuperated en un type SignOptions que la fonction jwt.sign() accepte
        const options: SignOptions = {
            expiresIn: jwtExpiresInRecuperated as SignOptions["expiresIn"]
        };

        const token = jwt.sign(tokenPayload, jwtSecretRecuperated, options);


        // Réponse 200 avec token + user sans password
        const response = res.status(200).json({
            token: token,
            user: tokenPayload
        });


        return response;

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};


export const me = async (req: Request, res: Response) => {
    try {

        const user = (req as AuthRequest).user;

        return res.status(200).json({ user });

    } catch(error) {

        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
};