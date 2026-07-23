import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { updateUser } from "@/lib/db/queries/users";

export async function POST() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await updateUser(clerkId, { resetRequired: false });

  return NextResponse.json({ ok: true });
}
