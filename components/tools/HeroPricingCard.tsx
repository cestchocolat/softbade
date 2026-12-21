import type { ToolProfile } from "../../app/tools/toolData";
import { getBillingAvailability, getBusinessAvailability, getFreeAccess } from "./pricingDisplay";

type PricingRow = [label: string, value: string];

export default function HeroPricingCard({ tool }: { tool: ToolProfile }) {
  const pricing = tool.actionCard.pricing;
  const freeAccess = getFreeAccess(pricing);
  const freeTrialDuration = freeAccess.trial?.match(/\b\d+[- ](?:day|week|month) free trial\b/i)?.[0];
  const trial = freeTrialDuration ?? (freeAccess.trial === "Available" ? "Trial available" : freeAccess.trial);
  const onlyTrial = /^no(?:[.!]?$|\b(?!-|\s+(?:charge|cost|subscription fee|monthly fee)))/i.test(freeAccess.freePlan);
  const freePlan = trial && freeAccess.freePlan !== "3-day free trial"
    ? onlyTrial ? trial : `${freeAccess.freePlan}\n${trial}`
    : freeAccess.freePlan;
  const rows: PricingRow[] = [
    ["Free Plan", freePlan],
  ];
  rows.push(
    ["Annual Billing", getBillingAvailability(tool, "annual")],
    ["Monthly Billing", getBillingAvailability(tool, "monthly")],
    ["Business Plan", getBusinessAvailability(tool)],
    ["Pricing Verified", pricing.pricingVerified],
  );

  return (
    <div>
      <h2 style={{ margin: "0 0 10px", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase" }}>
        Pricing
      </h2>
      <div style={{ display: "grid", gap: "8px" }}>
        {rows.filter(([, value]) => value).map(([label, value]) => (
          <div
            key={label}
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: "14px",
              borderRadius: "14px",
              border: "1px solid rgba(148, 163, 184, 0.18)",
              padding: "10px 12px",
              background: "var(--tool-detail-row-background, rgba(15, 23, 42, 0.56))",
            }}
          >
            <span style={{ color: "var(--text-secondary)", fontSize: "13px", flexShrink: 0, maxWidth: "45%" }}>{label}</span>
            <span style={{ color: "var(--text-body)", fontSize: "13px", fontWeight: 600, textAlign: "right", whiteSpace: "pre-line", minWidth: 0, overflowWrap: "anywhere" }}>
              {value}
            </span>
          </div>
        ))}
      </div>
      <a href="#pricing" style={{ display: "inline-block", marginTop: "16px", marginBottom: "8px", color: "#c4b5fd", fontSize: "13px", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px" }}>
        View Full Pricing Details ↓
      </a>
    </div>
  );
}
