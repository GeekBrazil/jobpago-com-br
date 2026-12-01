import { NextResponse } from "next/server";
import { autorizadoAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  const admin = autorizadoAdmin(req);
  return NextResponse.json({ ok: true, admin, pro: admin });
}

