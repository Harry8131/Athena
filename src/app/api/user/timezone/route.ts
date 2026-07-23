import { auth } from "@clerk/nextjs/server";
import { updateUser } from "@/lib/db/queries/users";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { timezone } = await req.json();
  if (!timezone || typeof timezone !== "string") {
    return NextResponse.json({ error: "Invalid timezone" }, { status: 400 });
  }

  // Validate it's a real IANA timezone
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: timezone });
  } catch {
    return NextResponse.json({ error: "Invalid timezone" }, { status: 400 });
  }

  await updateUser(clerkId, { timezone });
  return NextResponse.json({ ok: true });
}
