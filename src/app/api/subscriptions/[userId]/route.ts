import { NextResponse } from "next/server";

const wsBase =
  process.env.NEXT_PUBLIC_BASE_URL_WEB_SOCKET || "http://localhost:3333";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const response = await fetch(`${wsBase}/subscriptions/${userId}`, {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json().catch(() => []);
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    return NextResponse.json([], { status: 200 });
  }
}
