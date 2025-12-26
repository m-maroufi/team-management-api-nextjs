export enum Role {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  USER = "USER",
  GUEST = "GUEST",
}
export interface IUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId?: string;
  team?: ITeam;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITeam {
  id: string;
  name: string;
  description?: string | null;
  code: string;
  members: IUser[];
  createdAt: Date;
  updatedAt: Date;
}
