import { z } from "zod";



export const assignSuperVolunteerSchema = z.object({
    superVolunteerId: z.int().positive()
});

export type AssignSuperVolunteerInput = z.infer<typeof assignSuperVolunteerSchema>;