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