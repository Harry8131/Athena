import { SignUp } from "@clerk/nextjs";
import Link from "next/link";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen bg-white">
      {/* Left Side: Full-height doctor image with overlay testimonial */}
      <div className="hidden lg:flex lg:w-[38%] flex-col justify-between pt-6 pb-12 px-12 relative overflow-hidden bg-slate-50 border-r border-[#E5E7EB]">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/login_doctor_bg.png"
            alt="Athena Doctor Background"
            className="w-full h-full object-cover"
          />
          {/* Soft overlay to guarantee text readability */}
          <div className="absolute inset-0 bg-white/10" />
        </div>

        {/* Logo at Top Left */}
        <div className="relative z-10">
          <Link href="/" className="text-3xl font-black text-[#0F172A]" style={{ fontFamily: "var(--font-cormorant-garamond), 'Cormorant Garamond', serif" }}>
            athena<span className="text-emerald-600">.</span>
          </Link>
        </div>

        {/* Testimonial Quote at Bottom */}
        <div className="relative z-10 bg-white/70 backdrop-blur-md border border-slate-200/50 p-6 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
          <p className="text-base font-medium text-[#0F172A] leading-relaxed">
            &ldquo;Athena completely changed how I prepared for the MCAT. The Socratic AI tutor felt like having a personal coach 24/7.&rdquo;
          </p>
        </div>
      </div>

      {/* Right Side: Sign Up Form */}
      <div
        className="flex-1 flex items-center justify-center p-8 relative overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #FFFFFF 0%, #F8FBFF 50%, #EDF6FF 100%)"
        }}
      >
        {/* Soft, subtle decorative medical-inspired blobs (3-8% opacity) */}
        <div className="absolute top-[20%] right-[15%] w-72 h-72 rounded-full bg-blue-400/5 blur-[80px] pointer-events-none" />
        <div className="absolute bottom-[20%] left-[10%] w-60 h-60 rounded-full bg-emerald-400/4 blur-[60px] pointer-events-none" />

        <div className="relative z-10">
          <SignUp />
        </div>
      </div>
    </div>
  );
}
