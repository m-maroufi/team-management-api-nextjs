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
    const user = await getCurrentUser();
    if (!user || !checkUserPermision(user, Role.ADMIN)) {
      return NextResponse.json(
        {
          error: "you are not authorize to assign team",
        },
        { status: 401 },
      );
    }

    const { teamId } = await req.json();
    if (teamId) {
      const team = await prisma.team.findUnique({
        where: { id: teamId },
      });
      if (!team) {
        return NextResponse.json(
          {
            error: "team not found!.",
          },
          { status: 404, statusText: "bad request" },
        );
      }
    }
    // udate user team assignment

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        teamId: teamId,
      },
      include: {
        team: true,
      },
    });
    return NextResponse.json({
      user: updatedUser,
      message: teamId
        ? "user assigment to team successfully"
        : "user remove from team successfully",
    });
  } catch (error) {
    console.error("team assigment error:", error);
    return NextResponse.json(
      { error: "Internal server error. Something went wrong." },
      { status: 500 },
    );
  }
}
