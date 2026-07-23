import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "./db/queries/users";

export async function requireAdmin() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;
  const user = await getUserByClerkId(clerkId);
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail || user?.email !== adminEmail) return null;
  return user;
}
