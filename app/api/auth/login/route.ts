import { generatToken, verifyPassword } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { password, email } = await req.json();
    // validate require fields
    if (!password || !email) {
      NextResponse.json(
        {
          error:
            "email and password is be required or not valid !. please check and send again",
        },
        { status: 400, statusText: "bad request" },
      );
    }

    // find existing user from databse
    const existingUser = await prisma.user.findUnique({
      where: { email: email },
      include: { team: true },
    });
    if (!existingUser) {
      return NextResponse.json(
        {
          error: "invalid credentials !.",
        },
        { status: 401, statusText: "unauthorize" },
      );
    }
    const isValidPassword = await verifyPassword(
      password,
      existingUser.password,
    );
    if (!isValidPassword) {
      return NextResponse.json(
        {
          error: "invalid credentials !.",
        },
        { status: 401, statusText: "inavlid password" },
      );
    }

    // generate toke
    const token = generatToken(existingUser.id);
    //create Response
    const response = NextResponse.json({
      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        role: existingUser.role,
        teamId: existingUser.teamId,
        team: existingUser.team,
        token,
      },
    });

    // set cookies at resopnse
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (error) {
    console.error(`login failed : ${error}`);
    return NextResponse.json(
      {
        error: "Internal server error,SomeTing went wrong",
      },
      { status: 500 },
    );
  }
}
