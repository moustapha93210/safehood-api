import { z } from "zod";

export const registerSchema = z.object({
    email: z.email().max(255),
    password: z.string().min(8).max(128),
    username: z.string().min(1).max(50),
    neighborhoodId: z.int().positive(),
    role: z.enum(["habitant", "volontaire"]).default("habitant")
});

export type RegisterInput = z.infer<typeof registerSchema>;



export const loginSchema = z.object({
    email: z.email().max(255),
    password: z.string().min(1).max(128)
});

export type LoginInput = z.infer<typeof loginSchema>;