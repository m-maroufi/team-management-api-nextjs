import { generatToken, hasdPassword } from "@/app/lib/auth";
import { prisma } from "@/app/lib/db";
import { Role } from "@/app/types";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, password, email, teamCode } = await req.json();
    // validate require fields
    if (!name || !password || !email) {
      NextResponse.json(
        {
          error:
            "name , email and password is be required or not valid !. please check and send again",
        },
        { status: 400, statusText: "bad request" },
      );
    }

    // find existing user from databse
    const existingUser = await prisma.user.findUnique({
      where: { email: email },
    });
    // console.log(existingUser)
    if (existingUser) {
     return NextResponse.json(
        {
          error:
            "user with this email already exists !. please enter new email or go to login page ",
        },
        { status: 409, statusText: "bad request" },
      );
    }

    // get team
    let teamId: string | undefined;
    if (teamCode) {
      const team = await prisma.team.findUnique({
        where: { code: teamCode },
      });
      if (!team) {
      return  NextResponse.json(
          {
            error: "please enter valid team code",
          },
          { status: 400, statusText: "bad request" },
        );
      }

      teamId = team?.id;
    }

    const hashedPassword = await hasdPassword(password);

    // first user become ADMIN , and other user become User Role
    const userCount = await prisma.user.count();
    const role = userCount === 0 ? Role.ADMIN : Role.USER;
    // create user to database
    const user = await prisma.user.create({
      data: {
        name: name,
        email: email,
        password: hashedPassword,
        role: role,
        teamId: teamId,
      },
      include: {
        team: true,
      },
    });

    // generate toke
    const token = generatToken(user.id);
    //create Response
    const response = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        teamId: user.teamId,
        team: user.team,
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
    console.error(`Register faile : ${error}`);
    return NextResponse.json(
      {
        error: "Internal server error,SomeTing went wrong",
      },
      { status: 500 },
    );
  }
}
