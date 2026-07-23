export const clerkAppearance = {
  variables: {
    colorPrimary: "#2563EB",         // primary blue
    colorBackground: "transparent",   // transparent so card blends with page
    colorText: "#0F172A",            // dark slate/navy
    colorTextSecondary: "#64748B",   // muted gray
    colorInputBackground: "#ffffff",
    colorNeutral: "#0F172A",
    colorDanger: "#ef4444",
    borderRadius: "1.25rem",          // rounded-2xl/rounded-[20px] equivalent
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif",
    fontSize: "14px",
  },
  elements: {
    rootBox: "w-full",

    // Card — fully invisible: no bg, no border, no shadow, no rounded corners
    card: "!bg-transparent !border-0 !shadow-none !rounded-none",
    cardBox: "!bg-transparent !border-0 !shadow-none !rounded-none",
    main: "!bg-transparent",

    // Header
    headerTitle: "!text-[#0F172A] font-bold tracking-tight !text-3xl",
    headerSubtitle: "!text-[#64748B] text-sm",

    // Social / OAuth buttons
    socialButtonsBlockButton:
      "!bg-white !border !border-[#E5E7EB] !text-[#0F172A] hover:!bg-slate-50 transition-colors rounded-xl",
    socialButtonsBlockButtonText: "!text-[#0F172A] font-semibold text-sm",

    // Divider
    dividerLine: "!bg-[#E5E7EB]",
    dividerText: "!text-[#64748B] text-xs font-medium",

    // Form labels & hints
    formFieldLabel: "!text-[#0F172A] text-sm font-medium",
    formFieldHintText: "!text-[#64748B] text-xs",

    // Input fields
    formFieldInput:
      "!bg-white !border-[#E5E7EB] !text-[#0F172A] placeholder:!text-slate-400 focus:!border-[#2563EB] focus:!ring-1 focus:!ring-[#2563EB] rounded-xl transition-all",
    formFieldInputShowPasswordButton: "!text-[#64748B] hover:!text-[#0F172A]",

    // Error / success
    formFieldSuccessText: "!text-[#10B981] text-xs",
    formFieldErrorText: "!text-red-500 text-xs",

    // Primary button — blue (matching START PREPARING button)
    formButtonPrimary:
      "!bg-gradient-to-r !from-blue-700 !via-blue-500 !to-blue-400 hover:!from-blue-600 hover:!via-blue-400 hover:!to-blue-300 !text-white shadow-[0_4px_12px_rgba(37,99,235,0.15)] transition-all font-bold py-2.5 rounded-xl border-none cursor-pointer",

    // Secondary button
    formButtonReset: "!text-[#64748B] hover:!text-[#0F172A] transition-colors text-sm font-medium",

    // Footer — transparent, no border, blends with page background
    footer: "!bg-transparent !border-t-0 !border-none !shadow-none",
    footerPages: "!bg-transparent",
    footerPagesLink: "!text-[#64748B] hover:!text-[#0F172A] text-sm",
    badge: "!bg-transparent !border-0 !shadow-none",
    internal: "!bg-transparent",
    footerAction: "!bg-transparent",
    footerActionText: "!text-[#64748B] text-sm",
    footerActionLink:
      "!text-[#10B981] font-semibold hover:!text-emerald-700 transition-colors",

    // Alerts
    alertText: "!text-[#0F172A] text-sm",
    alertIcon: "!text-[#2563EB]",

    // Identity preview
    identityPreviewText: "!text-[#0F172A] text-sm",
    identityPreviewEditButtonIcon: "!text-[#64748B] hover:!text-[#0F172A]",

    // UserButton popover
    userButtonPopoverCard:
      "!bg-white border border-[#E5E7EB] shadow-lg rounded-xl",
    userButtonPopoverActionButton:
      "hover:!bg-slate-50 !text-[#0F172A] transition-colors",
    userButtonPopoverActionButtonText: "!text-[#0F172A] text-sm font-medium",
    userButtonPopoverActionButtonIcon: "!text-[#64748B]",
    userButtonPopoverFooter: "border-t border-[#E5E7EB]",

    userPreviewMainIdentifier: "!text-[#0F172A] font-semibold",
    userPreviewSecondaryIdentifier: "!text-[#64748B] text-xs",
  },
};
