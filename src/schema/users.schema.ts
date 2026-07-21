import { z } from "zod";



export const updateProfileSchema = z.object({
    username: z.string().min(1).max(50).optional(),
    neighborhoodId: z.int().positive().optional(),
    currentPassword: z.string().min(1).max(128).optional(),
    newPassword: z.string().min(8).max(128).optional()
}).refine(
    (data) => !data.newPassword || !!data.currentPassword,
    { message: "currentPassword is required to set a newPassword", path: ["currentPassword"] }
);

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;



// Création d'un user par un modérateur : contrairement à /auth/register (public,
// limité à habitant/volontaire), un modérateur peut créer n'importe quel rôle,
// y compris moderateur et super_volontaire.
export const createUserByModeratorSchema = z.object({
    email: z.email().max(255),
    password: z.string().min(8).max(128),
    username: z.string().min(1).max(50),
    neighborhoodId: z.int().positive(),
    role: z.enum(["habitant", "moderateur", "volontaire", "super_volontaire"])
});

export type CreateUserByModeratorInput = z.infer<typeof createUserByModeratorSchema>;