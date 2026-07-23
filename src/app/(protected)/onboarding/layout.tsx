import Link from "next/link";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#ffffff' }}>
      <main className="mx-auto max-w-3xl">{children}</main>
    </div>
  );
}
