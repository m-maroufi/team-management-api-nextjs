import { Prisma } from "@/app/generated/prisma/client";
import { checkUserPermision, getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextResponse } from "next/server";

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ teamId: string }> },
) {
  try {
    // 1. Auth
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!checkUserPermision(currentUser, Role.ADMIN)) {
      return NextResponse.json(
        { error: "You do not have permission to delete this team" },
        { status: 403 },
      );
    }

    // 2. Params
    const { teamId } = await context.params;

    // 3. Delete
    const team = await prisma.team.delete({
      where: { id: teamId },
    });

    return NextResponse.json(
      {
        message: `Team "${team.name}" deleted successfully`,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete team error:", error);

    // Team not found
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
