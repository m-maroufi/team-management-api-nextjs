import { Prisma } from "@/app/generated/prisma/client";
import { getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    // Authenticate the current user
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "You are not authenticated. Please login." },
        { status: 401 }
      );
    }

    // Get query parameters
    const searchParams = req.nextUrl.searchParams;
    const teamIdParam = searchParams.get("teamId");
    const roleParam = searchParams.get("role");

    // Base where clause depending on the user's role
    const where: Prisma.UserWhereInput = {};

    if (user.role === Role.ADMIN) {
      // Admin can see everyone → no base filter
    } else if (user.role === Role.MANAGER) {
      // Manager: only users from their own team
      where.teamId = user.teamId;

      // Manager can see regular users (USER) and themselves (MANAGER of this team)
      // Other managers (from different teams) are automatically excluded due to teamId filter
      where.role = { in: [Role.USER, Role.MANAGER] };

      // Optional: exclude themselves from the list (uncomment if manager should not see their own record)
      // where.id = { not: user.id };
    } else {
      // Regular user: only other USERs in their own team (no admins, no managers)
      where.teamId = user.teamId;
      where.role = Role.USER;
    }

    // Apply role filter from query params (safe because it's applied within allowed scope)
    if (roleParam && Object.values(Role).includes(roleParam as Role)) {
      if (user.role !== Role.ADMIN) {
        // Non-admins can only filter by roles they are allowed to see
        const allowedRoles =
          user.role === Role.MANAGER ? [Role.USER, Role.MANAGER] : [Role.USER];

        if (!allowedRoles.includes(roleParam as Role)) {
          return NextResponse.json(
            { error: "You are not allowed to filter by this role." },
            { status: 403 }
          );
        }
      }
      where.role = roleParam as Role;
    }

    // Apply teamId filter from query params – only admin or own team allowed
    if (teamIdParam) {
      if (user.role !== Role.ADMIN && teamIdParam !== user.teamId) {
        return NextResponse.json(
          { error: "Unauthorized: You can only view users in your own team." },
          { status: 403 }
        );
      }
      where.teamId = teamIdParam;
    }

    // Fetch users with selected fields
    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ users });
  } catch (error) {
    console.error("Get users error:", error);
    return NextResponse.json(
      { error: "Internal server error. Something went wrong." },
      { status: 500 }
    );
  }
}