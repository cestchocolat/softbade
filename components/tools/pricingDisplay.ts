import type { ToolProfile } from "../../app/tools/toolData";

type BillingPeriod = "monthly" | "annual";
type Availability = "Available" | "Not Available" | "Not Disclosed";
type Plan = ToolProfile["pricing"][number];
type Pricing = ToolProfile["actionCard"]["pricing"];

const money = /(?:[$€£¥₹₩฿]|\b(?:USD|EUR|GBP|CAD|AUD|INR|JPY|BRL|SGD|NZD|CHF)\b)\s*\d/i;
const annualTerms = /\b(?:annual(?:ly)?|yearly|per year)\b|\/(?:year|yr)\b/i;
const monthlyTerms = /\b(?:monthly|per month|month-to-month)\b|\/(?:month|mo)\b/i;
const annualUnavailable = /\b(?:no|without)\s+(?:(?:standard|fixed|separate)\s+)*(?:annual|yearly)\s+(?:subscription|plan|licen[cs]e|prepayment)\b|\bmonthly only\b|\bno subscription\b/i;
const monthlyUnavailable = /\b(?:no|without)\s+(?:(?:standard|fixed|separate|flat)\s+)*monthly\s+(?:subscription|plan|licen[cs]e|fee)\b|\bannual(?:ly)? only\b|\bno subscription\b/i;
const undisclosed = /\b(?:unknown|not (?:disclosed|verified|published|listed|shown|stated|confirmed)|not publicly (?:disclosed|listed|specified|available)|no (?:public |universal |separate |standard public )?(?:\w+ )?(?:price|rate|discount|amount|fee matrix)(?:s)? (?:published|listed|shown|displayed|disclosed|confirmed|specified)|confirm (?:terms|quote)|coming soon)\b/i;

function splitOptions(price: string) {
  return price.split(/\s*;\s*|\s+or\s+|\s*\n\s*/).filter(Boolean);
}

function pricePeriod(price: string): BillingPeriod | undefined {
  if (!money.test(price)) return undefined;
  if (/\b(?:three|two|[2-9])[- ]year term\b|\b(?:one-time|lifetime|perpetual)\b/i.test(price)) return undefined;

  const annual = annualTerms.test(price) && !/\bno annual (?:commitment|subscription|plan)\b/i.test(price);
  const monthly = monthlyTerms.test(price) && !monthlyUnavailable.test(price);
  if (annual && monthly && [...price.matchAll(new RegExp(money.source, "gi"))].length > 1) return undefined;
  if (annual && (!monthly || /\b(?:billed|paid|payable) (?:annually|yearly)|\bannual(?:ly)? (?:billing|equivalent|commitment|contract|prepayment)|\b(?:annual|yearly)[- ]effective|\b(?:billed|paid) yearly\b/i.test(price))) return "annual";
  if (monthly && !annual) return "monthly";
  if (annual && !monthly) return "annual";
  return undefined;
}

export function getBillingColumns(plan: Plan, pricing: Pricing) {
  // Preserve the approved display for rates explicitly quoted in U.S. dollars.
  const standardRates = plan.price.match(/^(\$[\d,]+(?:\.\d+)?)\/month billed yearly or (\$[\d,]+(?:\.\d+)?) billed monthly$/);
  if (standardRates && /^US\b/.test(pricing.monthlyBilling ?? "") && /^US\b/.test(pricing.annualBilling ?? "")) {
    return { monthly: `US${standardRates[2]}/month`, annual: `US${standardRates[1]}/month`, annualCondition: "Billed yearly", otherPrice: undefined };
  }

  const options = splitOptions(plan.price);
  if (options.length === 2) {
    const periods = options.map(pricePeriod);
    if (periods.includes("monthly") && periods.includes("annual")) {
      return { monthly: options[periods.indexOf("monthly")], annual: options[periods.indexOf("annual")], annualCondition: undefined, otherPrice: undefined };
    }
    if (periods.every((period) => period === "monthly")) {
      return { monthly: plan.price, annual: "—", annualCondition: undefined, otherPrice: undefined };
    }
    if (periods.every((period) => period === "annual")) {
      return { monthly: "—", annual: plan.price, annualCondition: undefined, otherPrice: undefined };
    }
  }

  // A combined value with missing or conflicting billing conditions stays intact.
  const periods = options.map(pricePeriod).filter(Boolean);
  const priceOptions = options.filter((option) => money.test(option));
  const period = priceOptions.length === 1 && periods.length === 1 ? periods[0] : undefined;
  if (period && options.length > 1) {
    const otherOptions = options.filter((option) => option !== priceOptions[0]);
    const oppositeTerms = period === "annual" ? monthlyTerms : annualTerms;
    if (otherOptions.some((option) => oppositeTerms.test(option))) {
      return {
        monthly: period === "monthly" ? priceOptions[0] : "—",
        annual: period === "annual" ? priceOptions[0] : "—",
        annualCondition: undefined,
        otherPrice: otherOptions.join("; "),
      };
    }
  }
  if (period === "monthly") return { monthly: plan.price, annual: "—", annualCondition: undefined, otherPrice: undefined };
  if (period === "annual") return { monthly: "—", annual: plan.price, annualCondition: undefined, otherPrice: undefined };
  return { monthly: "—", annual: "—", annualCondition: undefined, otherPrice: plan.price };
}

function hasBillingEvidence(value: string, period: BillingPeriod) {
  if (!value) return false;
  const unavailable = period === "annual" ? annualUnavailable : monthlyUnavailable;
  if (unavailable.test(value)) return false;
  if (splitOptions(value).some((option) => pricePeriod(option) === period)) return true;
  // Availability may be explicitly confirmed even when the amount is unpublished.
  const terms = period === "annual" ? /\b(?:annual(?:ly)?|yearly)\b/i : /\b(?:monthly|month-to-month)\b/i;
  return terms.test(value) && /\b(?:available|option|offers?|billing|renewal|subscription|licen[cs]e|agreement|contract|prepayment|commitment|savings|discount)\b/i.test(value)
    && !undisclosed.test(value) && !/\b(?:may (?:be|apply)|if offered|check|confirm|not shown|no (?:general|universal|standard|specific|annual commitment|annual discount|monthly minimum))\b/i.test(value)
    && !(period === "monthly" && /\b(?:annual equivalent|billed annually|billed yearly|annual commitment)\b/i.test(value));
}

function isFreeOnly(tool: ToolProfile) {
  return tool.pricing.every((plan) => /^(?:free|(?:US)?[$€£]0(?:\.00)?(?:\/month)?|\$0 software licen[cs]e|\$0 licen[cs]e fee)\.?$/i.test(plan.price));
}

export function getBillingAvailability(tool: ToolProfile, period: BillingPeriod): Availability {
  const pricing = tool.actionCard.pricing;
  const value = (period === "annual" ? pricing.annualBilling : pricing.monthlyBilling)?.trim() ?? "";
  const unavailable = period === "annual" ? annualUnavailable : monthlyUnavailable;
  if (unavailable.test(value) || /^(?:not available|not applicable|none|no)\.?$/i.test(value)) return "Not Available";

  if (isFreeOnly(tool)) return "Not Available";

  if (hasBillingEvidence(value, period)) return "Available";
  // The field itself establishes the billing context for explicitly listed rates.
  if (money.test(value) && !undisclosed.test(value) && !/\b(?:quote only|example|confirm|account-specific|not separately|monthly equivalent|annual equivalent)\b/i.test(value) && !/\b(?:no monthly fee|no monthly subscription)\b/i.test(value) && !/\b(?:usage.based|per transaction|per second|per hour|per token)\b/i.test(value)) return "Available";

  const planEvidence = tool.pricing.some((plan) => {
    const columns = getBillingColumns(plan, pricing);
    return columns[period] !== "—" || hasBillingEvidence(plan.price, period);
  });
  const supportingEvidence = [pricing.startingPrice, pricing.teamPlan, pricing.enterprisePlan].some((text) => hasBillingEvidence(text, period));
  if (planEvidence || supportingEvidence) return "Available";
  return tool.pricing.some((plan) => unavailable.test(plan.price)) ? "Not Available" : "Not Disclosed";
}

export function getBusinessAvailability(tool: ToolProfile): Availability {
  const value = tool.actionCard.pricing.teamPlan.trim();
  if (/^(?:not available|not applicable|none|no)(?:[.!]|$)|^existing customers only\b|\bno separate (?:paid )?team (?:subscription|plan)\b/i.test(value)) return "Not Available";
  if (isFreeOnly(tool) && !tool.pricing.some((plan) => /\b(?:team|business|organization|enterprise)\b/i.test(plan.plan))) return "Not Available";
  if (!value || undisclosed.test(value) || /^(?:rebranded|displayed dynamically|region-specific pricing|usage-based pricing|contact sales|custom(?: pricing| quote)?|quote)(?:\.?$)/i.test(value)) {
    return tool.pricing.some((plan) => /\b(?:team|business|organization|enterprise)\b/i.test(plan.plan)) ? "Available" : "Not Disclosed";
  }
  return "Available";
}

export function getFreeAccess(pricing: Pricing) {
  const combinedTrial = pricing.freePlan.match(/^No\s*[—–-]\s*(.+\btrial\b.*|trial\b.*)$/i);
  if (combinedTrial) return { freePlan: "No", trial: /^trial(?: available| only)?$/i.test(combinedTrial[1]) ? "Available" : combinedTrial[1] };

  // The approved Shopify summary retains the trial in the free-plan row.
  if (pricing.freePlan.includes("Agentic has no monthly subscription") && pricing.pricingNote?.startsWith("Three-day trial.")) {
    return { freePlan: "3-day free trial", trial: "3 days" };
  }

  const trialSentence = pricing.pricingNote?.split(/(?<=\.)\s+/)[0];
  const trial = trialSentence && /\btrial\b/i.test(trialSentence)
    && /\b(?:\d+[- ](?:day|month)|(?:three|seven|fourteen|thirty)-day|trial enrollment|trial card required|trial includes|trial allows|trial listed|trial:|trial \d+)\b/i.test(trialSentence)
    && !/\b(?:no trial|not a timed trial|historical|previous|event trial)\b/i.test(trialSentence) ? trialSentence : undefined;

  return { freePlan: pricing.freePlan, trial: /\btrial\b/i.test(pricing.freePlan) ? undefined : trial };
}
