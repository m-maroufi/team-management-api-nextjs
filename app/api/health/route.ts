import { NextResponse } from "next/server";
import { chechDBConnection } from "@/app/lib/db";

export async function GET() {
  const isConnected = await chechDBConnection();
  if (!isConnected) {
    return NextResponse.json(
      {
        status: "error",
        message: "database connection failed!",
      },
      { status: 503 },
    );
  }
  return NextResponse.json(
    {
      status: "ok",
      message: "database connection successfully!",
    },
    { status: 200 },
  );
}
