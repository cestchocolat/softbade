import type { ToolProfile } from "../../app/tools/toolData";
import { getBillingColumns, getFreeAccess } from "./pricingDisplay";
import pricingSourceUrls from "./pricingSourceUrls.json";

function normalizePricingText(value: string) {
  return value.toLowerCase()
    .replace(/\bper month\b|\bmonthly\b|\/mo\b/g, "/month")
    .replace(/\bper year\b|\byearly\b|\/yr\b/g, "/year")
    .replace(/\b(?:or)\b/g, " ")
    .replace(/\.(?=\s|$)/g, "")
    .replace(/[^\p{L}\p{N}$€£¥₹₩฿.%]+/gu, " ")
    .trim();
}

function getAdditionalPricing(tool: ToolProfile) {
  const pricing = tool.actionCard.pricing;
  const planRows = tool.pricing.map((plan) => ({
    plan,
    billing: getBillingColumns(plan, pricing),
    monthly: [] as string[],
    annual: [] as string[],
    details: [] as { label: string; text: string }[],
  }));
  const details: { label: string; text: string }[] = [];

  // Only omit an extra value when the same information is already present.
  // In particular, preserve unique fees, units, limits and contract terms.
  const isRepresented = (text: string, period?: "monthly" | "annual", requireNamedPlan = false, planType?: "business" | "enterprise") => planRows.some(({ plan, billing }) => {
    const name = normalizePricingText(plan.plan);
    const value = normalizePricingText(text);
    const source = period ? billing[period] : `${plan.price} ${plan.details}`;
    const normalizedSource = normalizePricingText(source);
    const contains = (value: string) => ` ${normalizedSource} `.includes(` ${value} `);
    if (!value) return true;
    if (value === name) return true;
    const namedPlan = value.startsWith(`${name} `);
    if (!namedPlan && requireNamedPlan) return false;
    if (!namedPlan && planType && !name.includes(planType)) return false;
    if (contains(value)) return true;
    if (planType === "enterprise" && name.includes("enterprise") && value === "custom pricing" && normalizePricingText(plan.price) === "custom") return true;
    if (!namedPlan) return false;
    const remainder = value.slice(name.length).trim();
    if (contains(remainder)) return true;
    // A bare rate in an explicitly labelled billing field has the same
    // billing context as the rate in that plan's corresponding table cell.
    return Boolean(period && /^[\p{Sc}]\s?\d+(?:[.,]\d+)*$/u.test(remainder) && normalizedSource.startsWith(`${remainder} `));
  });
  const remaining = (text?: string, period?: "monthly" | "annual", planType?: "business" | "enterprise") => {
    if (!text?.trim()) return "";
    if (isRepresented(text, period, false, planType)) return "";
    const lines = text.split("\n").filter((line) => line.trim());
    // Multiline groups can share a plan name or billing qualifier. Retain
    // the complete original group unless every line is accounted for.
    return lines.every((line) => isRepresented(line, period, lines.length > 1, planType)) ? "" : text;
  };
  const addDetail = (label: string, text?: string, planType?: "business" | "enterprise") => {
    const extra = remaining(text, undefined, planType);
    if (label === "Starting price" && extra.startsWith("From ") && isRepresented(extra.slice(5))) return;
    if (!extra) return;
    if (/^(?:not available|not disclosed|not applicable|none|no)\.?$/i.test(extra) && planType === "business") return;
    const normalized = normalizePricingText(extra);
    const named = planRows.filter(({ plan }) => normalized.startsWith(`${normalizePricingText(plan.plan)} `));
    const typed = planType ? planRows.filter(({ plan }) => normalizePricingText(plan.plan) === planType) : [];
    const target = named.length === 1 ? named[0] : typed.length === 1 && named.length === 0 ? typed[0] : undefined;
    // A single named plan can receive its own detail directly. Leave
    // multi-plan summaries intact in the shared row.
    const otherPlanNamed = target && planRows.some(({ plan }) => plan !== target.plan && ` ${normalized} `.includes(` ${normalizePricingText(plan.plan)} `));
    if (target && !otherPlanNamed) target.details.push({ label, text: extra });
    else details.push({ label, text: extra });
  };

  const addBilling = (text: string | undefined, period: "monthly" | "annual") => {
    const extra = remaining(text, period);
    if (!extra) return "";
    const lines = extra.split("\n").filter((line) => line.trim());
    const matches = lines.map((line) => {
      const value = normalizePricingText(line);
      const named = planRows.filter(({ plan }) => value.startsWith(`${normalizePricingText(plan.plan)} `));
      const otherNamed = named.length === 1 && planRows.some(({ plan }) => plan !== named[0].plan && ` ${value} `.includes(` ${normalizePricingText(plan.plan)} `));
      return named.length === 1 && !otherNamed ? named[0] : undefined;
    });
    if (matches.some((match) => !match)) return extra;
    lines.forEach((line, index) => {
      if (!isRepresented(line, period, true)) matches[index]?.[period].push(line);
    });
    return "";
  };

  // Free access and trial information is already visible in the Hero and
  // the trial line above the table.
  addDetail("Starting price", pricing.startingPrice);
  addDetail("Business plan", pricing.teamPlan, "business");
  addDetail("Enterprise plan", pricing.enterprisePlan, "enterprise");

  return {
    monthly: addBilling(pricing.monthlyBilling, "monthly"),
    annual: addBilling(pricing.annualBilling, "annual"),
    details,
    planRows,
  };
}

export default function PricingComparisonTable({ tool }: { tool: ToolProfile }) {
  const pricing = tool.actionCard.pricing;
  const freeAccess = getFreeAccess(pricing);
  const trial = freeAccess.trial ?? (/\btrial\b/i.test(pricing.freePlan) && !/\b(?:no trial|after trial|trial ends|trial expiry)\b/i.test(pricing.freePlan) ? pricing.freePlan : undefined);
  const approvedEntry = freeAccess.freePlan === "3-day free trial" && pricing.freePlan.includes("Agentic");
  const notes: string[] = [];
  const addNote = (text?: string) => {
    if (text?.trim() && !notes.includes(text)) notes.push(text);
  };
  addNote(approvedEntry ? pricing.pricingNote?.replace(/^Three-day trial\.\s*/, "") : pricing.pricingNote);
  if (approvedEntry) {
    // The original approved table already contains the Agentic, Basic and
    // Plus billing facts; its supplemental notes contain the team and fees.
    addNote(pricing.teamPlan);
  }
  for (const con of tool.cons.filter((con) => /transaction fee|POS Pro/i.test(con))) addNote(con);
  const additional = approvedEntry ? undefined : getAdditionalPricing(tool);
  const hasAdditional = additional && (additional.monthly || additional.annual || additional.details.length > 0);
  const officialPricingUrl = (pricingSourceUrls as Record<string, string>)[tool.slug];

  return (
    <div className="tool-pricing-comparison">
      <style>{`
        .tool-pricing-comparison {
          color: var(--text-body);
          font-size: 15px;
          line-height: 1.65;
          overflow-wrap: anywhere;
        }
        .tool-pricing-comparison .pricing-trial {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 12px;
          margin: 0 0 var(--tool-item-gap);
        }
        .tool-pricing-comparison strong,
        .tool-pricing-comparison .pricing-plan-name,
        .tool-pricing-comparison .pricing-rate {
          color: var(--text-heading-primary);
          font-weight: 600;
        }
        .tool-pricing-comparison table {
          width: 100%;
          border-collapse: collapse;
          table-layout: fixed;
          text-align: left;
        }
        .tool-pricing-comparison thead th {
          padding: calc(var(--tool-item-gap) / 2) 14px;
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 600;
          line-height: 1.4;
          border-block: 1px solid rgba(148, 163, 184, 0.26);
        }
        .tool-pricing-comparison tbody tr {
          border-bottom: 1px solid rgba(148, 163, 184, 0.18);
        }
        .tool-pricing-comparison tbody th,
        .tool-pricing-comparison tbody td {
          padding: calc(var(--tool-item-gap) / 2) 14px;
          vertical-align: top;
          overflow-wrap: anywhere;
        }
        .tool-pricing-comparison thead th:first-child,
        .tool-pricing-comparison tbody th { padding-left: 0; }
        .tool-pricing-comparison thead th:last-child,
        .tool-pricing-comparison tbody td:last-child { padding-right: 0; }
        .tool-pricing-comparison .pricing-plan-name { font-size: 16px; }
        .tool-pricing-comparison .pricing-rate { line-height: 1.5; }
        .tool-pricing-comparison .pricing-condition,
        .tool-pricing-comparison .pricing-missing {
          color: var(--text-secondary);
          font-size: 13px;
        }
        .tool-pricing-comparison .pricing-condition { display: block; margin-top: 3px; }
        .tool-pricing-comparison .pricing-contract { display: block; margin-bottom: 7px; }
        .tool-pricing-comparison .pricing-additional { white-space: pre-line; }
        .tool-pricing-comparison .pricing-additional p { margin: 0; }
        .tool-pricing-comparison .pricing-additional p + p { margin-top: 8px; }
        .tool-pricing-comparison .pricing-plan-detail { margin: 8px 0 0; white-space: pre-line; }
        .tool-pricing-comparison .pricing-mobile-label { display: none; }
        .tool-pricing-comparison .pricing-notes { margin-top: var(--tool-item-gap); }
        .tool-pricing-comparison .pricing-notes h3 {
          margin: 0 0 var(--tool-heading-gap);
          color: var(--text-heading-primary);
          font-size: 18px;
        }
        .tool-pricing-comparison .pricing-notes p { margin: 0; white-space: pre-line; overflow-wrap: anywhere; }
        .tool-pricing-comparison .pricing-notes p + p { margin-top: var(--tool-item-gap); }
        .tool-pricing-comparison .pricing-footer {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: var(--tool-item-gap) 24px;
          margin-top: calc(var(--tool-item-gap) / 2);
          padding-top: calc(var(--tool-item-gap) / 2);
          border-top: 1px solid rgba(148, 163, 184, 0.18);
          font-size: 14px;
        }
        .tool-pricing-comparison table + .pricing-footer {
          border-top: 0;
        }
        .tool-pricing-comparison .pricing-footer a {
          color: #c4b5fd;
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        @media (max-width: 760px) {
          .tool-pricing-comparison table,
          .tool-pricing-comparison tbody { display: block; }
          .tool-pricing-comparison colgroup { display: none; }
          .tool-pricing-comparison thead {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip-path: inset(50%);
            white-space: nowrap;
          }
          .tool-pricing-comparison tbody tr {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: var(--tool-item-gap) 20px;
            padding: calc(var(--tool-item-gap) / 2) 0;
          }
          .tool-pricing-comparison tbody tr:first-child { border-top: 1px solid rgba(148, 163, 184, 0.26); }
          .tool-pricing-comparison tbody th,
          .tool-pricing-comparison tbody td { padding: 0; }
          .tool-pricing-comparison tbody th,
          .tool-pricing-comparison tbody td:last-child { grid-column: 1 / -1; }
          .tool-pricing-comparison .pricing-mobile-label {
            display: block;
            margin-bottom: 4px;
            color: var(--text-secondary);
            font-size: 12px;
            line-height: 1.4;
          }
          .tool-pricing-comparison .pricing-plan-name { font-size: 18px; }
          .tool-pricing-comparison .pricing-footer { align-items: flex-start; }
        }
      `}</style>

      {trial ? (
        <p className="pricing-trial"><strong>Free Trial</strong><span>{trial}</span></p>
      ) : null}

      <table aria-label={`${tool.name} pricing comparison`} role="table">
        <colgroup>
          <col style={{ width: "14%" }} />
          <col style={{ width: "21%" }} />
          <col style={{ width: "21%" }} />
          <col style={{ width: "44%" }} />
        </colgroup>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Plan</th>
            <th scope="col" role="columnheader">Monthly Billing</th>
            <th scope="col" role="columnheader">Annual Billing</th>
            <th scope="col" role="columnheader">Plan Details</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {tool.pricing.map((plan) => {
            const billing = getBillingColumns(plan, pricing);
            const extra = additional?.planRows.find((row) => row.plan === plan);
            return (
              <tr key={plan.plan} role="row">
                <th scope="row" role="rowheader" className="pricing-plan-name">{plan.plan}</th>
                <td role="cell">
                  <span className="pricing-mobile-label" aria-hidden="true">Monthly Billing</span>
                  {billing.monthly !== "—" || !extra?.monthly.length ? <span className={billing.monthly === "—" ? "pricing-missing" : "pricing-rate"} aria-label={billing.monthly === "—" ? "Price not listed" : undefined}>{billing.monthly}</span> : null}
                  {extra?.monthly.map((text) => <p className="pricing-plan-detail" key={text}>{text}</p>)}
                </td>
                <td role="cell">
                  <span className="pricing-mobile-label" aria-hidden="true">Annual Billing</span>
                  {billing.annual !== "—" || !extra?.annual.length ? <span className={billing.annual === "—" ? "pricing-missing" : "pricing-rate"} aria-label={billing.annual === "—" ? "Price not listed" : undefined}>{billing.annual}</span> : null}
                  {billing.annualCondition ? <span className="pricing-condition">{billing.annualCondition}</span> : null}
                  {extra?.annual.map((text) => <p className="pricing-plan-detail" key={text}>{text}</p>)}
                </td>
                <td role="cell">
                  <span className="pricing-mobile-label" aria-hidden="true">Plan Details</span>
                  {billing.otherPrice ? <strong className="pricing-contract">{billing.otherPrice}</strong> : null}
                  {plan.details}
                  {extra?.details.map((detail) => <p className="pricing-plan-detail" key={detail.label}><strong>{detail.label}:</strong> {detail.text}</p>)}
                </td>
              </tr>
            );
          })}
          {hasAdditional ? (
            <tr className="pricing-additional" role="row">
              <th scope="row" role="rowheader" className="pricing-plan-name">Additional pricing information</th>
              <td role="cell">
                <span className="pricing-mobile-label" aria-hidden="true">Monthly Billing</span>
                <span className={additional.monthly ? "pricing-rate" : "pricing-missing"} aria-label={additional.monthly ? undefined : "Price not listed"}>{additional.monthly || "—"}</span>
              </td>
              <td role="cell">
                <span className="pricing-mobile-label" aria-hidden="true">Annual Billing</span>
                <span className={additional.annual ? "pricing-rate" : "pricing-missing"} aria-label={additional.annual ? undefined : "Price not listed"}>{additional.annual || "—"}</span>
              </td>
              <td role="cell">
                <span className="pricing-mobile-label" aria-hidden="true">Plan Details</span>
                {additional.details.map((detail) => <p key={detail.label}><strong>{detail.label}:</strong> {detail.text}</p>)}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      {notes.length > 0 ? (
        <div className="pricing-notes">
          <h3>Pricing Notes</h3>
          {notes.map((note) => <p key={note}>{note}</p>)}
        </div>
      ) : null}

      <div className="pricing-footer">
        {pricing.pricingVerified ? <span>Pricing Verified: <strong>{pricing.pricingVerified}</strong></span> : null}
        <a href={officialPricingUrl || tool.websiteUrl} target="_blank" rel="noreferrer">{officialPricingUrl ? "View Official Pricing" : "View Official Website"} ↗</a>
      </div>
    </div>
  );
}
