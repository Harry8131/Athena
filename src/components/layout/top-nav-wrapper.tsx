"use client";

import { usePathname } from "next/navigation";
import { TopNav } from "./top-nav";
import Link from "next/link";

const globalAccentLine = (
  <div
    style={{
      height: "3px",
      width: "100%",
      background: "linear-gradient(to right, #2563EB, #10B981, #2563EB)",
    }}
  />
);

export function TopNavWrapper() {
  const pathname = usePathname();

  if (pathname.startsWith("/onboarding")) {
    return null;
  }

  return (
    <>
      <TopNav />
      {globalAccentLine}
    </>
  );
}
