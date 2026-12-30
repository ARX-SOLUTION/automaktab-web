import type { LandingContent } from "@/content/uz";

interface PricingPlansProps {
  content: LandingContent["pricing"];
  demoAccess: "login" | "oneclick";
}

/** Demo and trial cards on /pricing. */
export default function PricingPlans({ content, demoAccess }: PricingPlansProps) {
  const demoShortBadge =
    demoAccess === "oneclick" ? content.demoCard.badgeOneClick : content.demoCard.badgeLogin;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
      {/* Demo Card */}
      <div className="border-[1.5px] border-[var(--c-ink)] rounded-[16px] p-4.5 flex flex-col gap-2">
        <span className="font-mono font-semibold text-[12px] text-[var(--c-muted)]">
          {content.demoCard.label}
        </span>
        <span className="font-display font-semibold text-[28px] leading-none text-[var(--c-ink)]">
          {content.demoCard.price}
        </span>
        <span className="font-body font-normal text-[15px] leading-[1.5] text-[var(--c-body-2)]">
          {content.demoCard.description} ({demoShortBadge})
        </span>
      </div>

      {/* Trial Card */}
      <div className="bg-[var(--c-ink)] text-white rounded-[16px] p-4.5 flex flex-col gap-2 shadow-sm">
        <span className="font-mono font-semibold text-[12px] text-[var(--c-on-dark-2)]">
          {content.trialCard.label}
        </span>
        <span className="font-display font-semibold text-[28px] leading-none text-white">
          {content.trialCard.badge}
        </span>
        <span className="font-body font-normal text-[15px] leading-[1.5] text-[var(--c-on-dark-2)]">
          {content.trialCard.description}
        </span>
      </div>
    </div>
  );
}
