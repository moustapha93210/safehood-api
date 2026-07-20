import { z } from "zod";



export const createAlertSchema = z.object ({
    description: z.string().trim().min(5).max(1000),
    alertTypeId: z.int().positive(),
    neighborhoodId: z.int().positive()
});

export type CreateAlertInput = z.infer<typeof createAlertSchema>;



export const updateAlertStatusSchema = z.object({
    status: z.enum(["nouvelle", "en_cours", "cloturee", "rejetee"])
});

export type UpdateAlertStatus = z.infer<typeof updateAlertStatusSchema>;



export const assignVolunteerSchema = z.object({
    volunteerId: z.int().positive()
});

export type AssignVolunteerInput = z.infer<typeof assignVolunteerSchema>;



export const completeAlertSchema = z.object({
    report: z.string().trim().min(5).max(2000)
});

export type CompleteAlertInput = z.infer<typeof completeAlertSchema>;