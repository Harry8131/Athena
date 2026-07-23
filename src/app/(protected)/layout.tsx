import { auth } from "@clerk/nextjs/server";
import { TopNavWrapper } from "@/components/layout/top-nav-wrapper";
import { MissedSessionReset } from "@/components/layout/missed-session-reset";
import { getUserByClerkId } from "@/lib/db/queries/users";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId: clerkId } = await auth();

  if (clerkId) {
    const user = await getUserByClerkId(clerkId);
    if (user?.resetRequired) {
      return <MissedSessionReset />;
    }
  }

  return (
    <div className="min-h-screen">
      <TopNavWrapper />
      <main>{children}</main>
    </div>
  );
}
