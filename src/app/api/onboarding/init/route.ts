import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getUserByClerkId, createUser } from "@/lib/db/queries/users";
import { getOnboardingProgress } from "@/lib/db/queries/onboarding";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ redirect: "/sign-in" });
  }

  let user = await getUserByClerkId(userId);

  if (!user) {
    const clerkUser = await currentUser();
    if (clerkUser) {
      const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";
      const displayName =
        [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") ||
        undefined;
      user = await createUser({
        clerkId: clerkUser.id,
        email,
        displayName,
        avatarUrl: clerkUser.imageUrl || undefined,
      });
    }
  }

  if (!user) {
    return NextResponse.json({ redirect: "/sign-in" });
  }

  if (user.onboardingCompleted) {
    return NextResponse.json({ redirect: "/dashboard" });
  }

  const onboarding = await getOnboardingProgress(user.id);
  const step = onboarding?.currentStep ?? "plan";

  const redirectMap: Record<string, string> = {
    quiz: "/onboarding/quiz",
    schedule: "/onboarding/schedule",
    completed: "/onboarding/complete",
  };

  return NextResponse.json({
    redirect: redirectMap[step] ?? "/onboarding/plan",
  });
}
