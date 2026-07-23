"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MedicalLoader } from "./medical-loader";

export function OnboardingRedirect() {
  const router = useRouter();

  useEffect(() => {
    fetch("/api/onboarding/init")
      .then((r) => r.json())
      .then(({ redirect }) => {
        router.replace(redirect);
      })
      .catch(() => {
        router.replace("/onboarding/plan");
      });
  }, [router]);

  return <MedicalLoader />;
}
