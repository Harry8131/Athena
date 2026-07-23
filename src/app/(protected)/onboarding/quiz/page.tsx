import { OnboardingQuizOverlay } from "@/components/onboarding/quiz/onboarding-quiz-overlay";

export default function QuizPage() {
  return (
    <div
      className="relative min-h-screen"
      style={{ background: "linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 50%, #EDF6FF 100%)" }}
    >
      {/* Subtle background decoration blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-blue-400/[0.04] blur-[80px]" />
        <div className="absolute -bottom-40 -right-32 w-[500px] h-[500px] rounded-full bg-emerald-400/[0.04] blur-[80px]" />
      </div>
      {/* Content */}
      <div className="relative z-10">
        <OnboardingQuizOverlay />
      </div>
    </div>
  );
}
