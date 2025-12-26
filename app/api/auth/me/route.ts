import { getCurrentUser } from "@/app/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        {
          error: "you are not authenticationed, please login to site",
        },
        {
          status: 401,
        },
      );
    }
    return NextResponse.json(
      {
        user,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        error: "Internal server error,SomeTing went wrong",
      },
      { status: 500 },
    );
  }
}
