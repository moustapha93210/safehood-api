import type { Request } from "express";



export type UserRole = "habitant" | "moderateur" | "volontaire" | "super_volontaire";

export type AlertStatus = "nouvelle" | "en_cours" | "proposee" | "assignee" | "terminee" | "cloturee" | "rejetee";

export type Neighborhood = {
  id: number;
  name: string;
  city: string;
  zipCode: string;
  superVolunteerId: number | null;
};

export type AlertType = {
  id: number;
  label: string;
  defaultSeverity: number;
  icon: string;
};

export type User = {
  id: number;
  email: string;
  password: string;
  username: string;
  role: UserRole;
  neighborhoodId: number;
};

export type Alert = {
  id: number;
  description: string;
  status: AlertStatus;
  createdAt: Date;
  userId: number;
  alertTypeId: number;
  neighborhoodId: number;
  assignedVolunteerId: number | null;
};

export type InterventionReport = {
  id: number;
  alertId: number;
  volunteerId: number;
  content: string;
  createdAt: Date;
};


export type AuthRequest = Request & {
  user?: {
    id: number;
    role: UserRole;
  };
};


// Pour JavaFX
export type AlertWithVolunteerName = Alert & {
  assignedVolunteerName: string | null;
  interventionReport: string | null;
};