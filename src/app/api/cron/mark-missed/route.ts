import { NextResponse } from "next/server";
import { markPastSessionsMissed } from "@/lib/db/queries/sessions";
import { setResetRequiredForUsers } from "@/lib/db/queries/users";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const affectedUserIds = await markPastSessionsMissed();
  await setResetRequiredForUsers(affectedUserIds);

  return NextResponse.json({
    marked: affectedUserIds.length,
    userIds: affectedUserIds,
  });
}
