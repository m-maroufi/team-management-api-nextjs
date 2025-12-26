import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { prisma } from "./db";
import { IUser, Role } from "../types";

const JWT_SECRET = process.env.JWT_SECRET!;

export const hasdPassword = async (password: string): Promise<string> => {
  const hasdPassword = bcrypt.hashSync(password, 12);
  return hasdPassword;
};

export const verifyPassword = async (
  password: string,
  hasdPassword: string,
): Promise<boolean> => {
  return bcrypt.compareSync(password, hasdPassword);
};

export const generatToken = (userId: string): string => {
  const token = jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
  return token;
};

export const verifyToken = (token: string): { userId: string } => {
  return jwt.verify(token, JWT_SECRET) as { userId: string };
};

export const getCurrentUser = async (): Promise<IUser | null> => {
  try {
    // red cookies and get jwt token
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
      return null;
    }
    //extract userId from jwt token
    const decode = verifyToken(token);
    // get user information from database
    const userFromDB = await prisma.user.findUnique({
      where: { id: decode.userId },
    });
    if (!userFromDB) {
      return null;
    }
    const { password, ...user } = userFromDB;
    return user as IUser;
  } catch (error) {
    console.log(error);
    return null;
  }
};

export const checkUserPermision = (
  user: IUser,
  requiredRole: Role,
): boolean => {
  const roleHierarchy = {
    [Role.GUEST]: 0,
    [Role.USER]: 1,
    [Role.MANAGER]: 2,
    [Role.ADMIN]: 3,
  };
  return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
};
