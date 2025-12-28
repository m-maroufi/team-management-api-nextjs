import { checkUserPermision, getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  try {
    const { userId } = await context.params;
    const currentUser = await getCurrentUser();
    if (!currentUser || !checkUserPermision(currentUser, Role.ADMIN)) {
      return NextResponse.json(
        {
          error: "you are not authorize to assign team",
        },
        { status: 401 },
      );
    }
    // prevent user from changing their own Role
    if (userId == currentUser.id) {
      return NextResponse.json(
        {
          error: "you are can not chane omn role.",
        },
        { status: 401 },
      );
    }

    const { role } = await req.json();
    // validate role
    const validRoles = [Role.USER, Role.MANAGER];

    if (!validRoles.includes(role)) {
      return NextResponse.json(
        {
          error:
            "invalid role or you can not have more than on admin role user!.",
        },
        { status: 404, statusText: "bad request" },
      );
    }

    // udate user team assignment

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        role: role,
      },
      include: {
        team: true,
      },
    });
    return NextResponse.json({
      user: updatedUser,
      message: `user role updated to ${role} successfully.`,
    });
  } catch (error) {
    console.error("role assigment error:", error);
    if (
      error instanceof Error &&
      error.message.includes("Record to update not found")
    ) {
      return NextResponse.json({ error: "user not found." }, { status: 404 });
    }
    return NextResponse.json(
      { error: "Internal server error. Something went wrong." },
      { status: 500 },
    );
  }
}
