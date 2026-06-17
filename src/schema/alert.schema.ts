import { z } from "zod";



export const createAlertSchema = z.object ({
    description: z.string().trim().min(5).max(1000),
    alertTypeId: z.int().positive(),
    neighborhoodId: z.int().positive()
});

export type CreateAlertInput = z.infer<typeof createAlertSchema>;