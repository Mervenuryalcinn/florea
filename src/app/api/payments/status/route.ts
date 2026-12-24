import { NextResponse } from "next/server";
import { iyzicoConfigured } from "@/lib/server/iyzico";

export function GET() {
  return NextResponse.json({ enabled: iyzicoConfigured(), provider: iyzicoConfigured() ? "iyzico" : null });
}
