import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { password } = await req.json();
  if (password && password === process.env.ADD_PASSWORD) {
    return new NextResponse(null, { status: 200 });
  }
  return new NextResponse(null, { status: 401 });
}
