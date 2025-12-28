import { Prisma } from "@/app/generated/prisma/client";
import { checkUserPermision, getCurrentUser } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    // 1. Auth
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!checkUserPermision(currentUser, Role.ADMIN)) {
      return NextResponse.json(
        { error: "You do not have permission to create a team" },
        { status: 403 },
      );
    }

    // 2. Parse body (ONLY ONCE)
    const body = await req.json();
    const { name, code, description } = body;

    if (!name || !code) {
      return NextResponse.json(
        { error: "Name and code are required" },
        { status: 400 },
      );
    }

    // 3. Create team
    const team = await prisma.team.create({
      data: {
        name,
        code,
        description,
      },
    });

    return NextResponse.json(
      {
        team,
        message: `${team.name} created successfully`,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create team error:", error);

    // Duplicate unique fields
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Team name or code already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
