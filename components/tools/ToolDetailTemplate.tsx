import type { CSSProperties, ReactNode } from "react";
import { isApprovedToolProfile, type ToolProfile } from "../../app/tools/toolData";
import { getToolBreadcrumbs } from "../../app/tools/toolBreadcrumbs";
import HeroPricingCard from "./HeroPricingCard";
import PricingComparisonTable from "./PricingComparisonTable";
import {
  getRelatedArticlesForTool,
  getToolTopicSlugs,
  getTopicHub,
} from "../../app/topics/topicData";

const pageStyle = {
  minHeight: "100vh",
  padding: "64px 24px 86px",
  color: "var(--text-body)",
} as const;

const shellStyle = {
  maxWidth: "1120px",
  margin: "0 auto",
} as const;

const cardStyle = {
  border: "1px solid rgba(148, 163, 184, 0.26)",
  borderRadius: "24px",
  background: "var(--tool-detail-card-background, rgba(11, 17, 32, 0.88))",
  boxShadow: "0 24px 70px rgba(2, 6, 23, 0.62)",
} as const;

const sectionTitleStyle = {
  margin: 0,
  fontSize: "clamp(26px, 3.5vw, 34px)",
  lineHeight: 1.15,
} as const;

const mutedTextStyle = {
  color: "var(--text-body)",
  fontSize: "15px",
  lineHeight: 1.75,
} as const;

const quickFactIcons: Record<string, string> = {
  Company: "CO",
  Founded: "YR",
  "Best For": "BF",
};

const alternativeAccents: Record<string, { accent: string; border: string; glow: string; badge: string }> = {
  "Jasper AI": {
    accent: "#f59e0b",
    border: "rgba(245, 158, 11, 0.42)",
    glow: "rgba(245, 158, 11, 0.22)",
    badge: "JA",
  },
  Claude: {
    accent: "#a78bfa",
    border: "rgba(167, 139, 250, 0.42)",
    glow: "rgba(139, 92, 246, 0.22)",
    badge: "CL",
  },
  Gemini: {
    accent: "#22d3ee",
    border: "rgba(34, 211, 238, 0.42)",
    glow: "rgba(14, 165, 233, 0.22)",
    badge: "GE",
  },
};

function Section({
  title,
  children,
  id,
  className,
}: {
  title: string;
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  const isPricingSection = title === "Pricing";

  return (
    <section
      id={id}
      className={className}
      style={{
        marginTop: "var(--tool-section-gap)",
        padding: isPricingSection ? 0 : "0 22px",
        borderRadius: isPricingSection ? undefined : "30px",
        scrollMarginTop: id ? "24px" : undefined,
      }}
    >
      <h2 style={sectionTitleStyle}>{title}</h2>
      <div style={{ marginTop: "var(--tool-heading-gap)" }}>{children}</div>
    </section>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: "30px",
        padding: "0 12px",
        borderRadius: "999px",
        border: "1px solid rgba(165, 180, 252, 0.32)",
        background: "rgba(99, 102, 241, 0.13)",
        color: "#c4b5fd",
        fontSize: "12px",
        fontWeight: 800,
      }}
    >
      {children}
    </span>
  );
}

function FeatureIcon({ title }: { title: string }) {
  const icons: Record<string, ReactNode> = {
    storefront: <><path d="M3 10V7l2-4h14l2 4v3" /><path d="M3 10c0 2 4 2 4 0 0 2 5 2 5 0 0 2 5 2 5 0 0 2 4 2 4 0M5 12v9h14v-9M10 21v-6h4v6" /></>,
    inventory: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v8l9 5 9-5V8M12 13v8M7.5 5.5l9 5" /></>,
    payment: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9h18M7 15h3m3 0h4" /></>,
    management: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V2h6v2M9 10h6M9 14h6M9 18h3" /></>,
    channels: <><circle cx="5" cy="12" r="3" /><circle cx="19" cy="5" r="3" /><circle cx="19" cy="19" r="3" /><path d="m8 11 8-5m-8 7 8 5" /></>,
    code: <><path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16" /></>,
  };

  const icon = /\b(?:api|code|developer|sdk|integration|automation)\b/i.test(title) ? icons.code
    : /\b(?:inventory|product|catalog|assets|storage|database|files)\b/i.test(title) ? icons.inventory
    : /\b(?:checkout|payment|billing|invoice|subscription|finance)\b/i.test(title) ? icons.payment
    : /\b(?:storefront|themes?|website|design|editor|templates?|pages?)\b/i.test(title) ? icons.storefront
    : /\b(?:order|management|tasks?|tracking|reports?|workflow|planning)\b/i.test(title) ? icons.management
    : /\b(?:channels?|collaboration|team|sharing|connect|sync)\b/i.test(title) ? icons.channels
    : <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>;

  return (
    <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, color: "var(--tool-detail-feature-accent, #818cf8)", marginTop: "2px" }}>
      {icon}
    </svg>
  );
}

export default function ToolDetailTemplate({ tool }: { tool: ToolProfile }) {
  const itemGap = "var(--tool-item-gap)";
  const isApproved = isApprovedToolProfile(tool.slug);
  const relatedTopics = getToolTopicSlugs(tool)
    .map((slug) => getTopicHub(slug))
    .filter((topic): topic is NonNullable<ReturnType<typeof getTopicHub>> => Boolean(topic))
    .slice(0, 5);
  const taggedRelatedArticles = getRelatedArticlesForTool(tool);
  const relatedArticles =
    !isApproved && taggedRelatedArticles.length > 0
      ? taggedRelatedArticles.map((article) => ({
          title: article.title,
          href: `/blog/${article.slug}`,
          category: article.category,
        }))
      : tool.relatedArticles;
  const quickFacts = [
    ["Company", tool.actionCard.quickFacts.company],
    ["Founded", tool.actionCard.quickFacts.founded === "Unknown" ? "Not publicly listed" : tool.actionCard.quickFacts.founded],
  ];
  const platformRows: [string, boolean | string][] = [
    ["Web", tool.actionCard.platform.web],
    ["iOS", tool.actionCard.platform.ios],
    ["Android", tool.actionCard.platform.android],
    ["API Access", tool.actionCard.platform.apiAccess],
  ];

  return (
    <main className="tool-detail-page" data-tool-slug={tool.slug} style={{ ...pageStyle, paddingTop: "var(--tool-page-top)" }}>
      <style>{`
        .tool-alternative-card {
          transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
        }

        .tool-alternative-card:hover {
          transform: translateY(-4px);
          border-color: var(--accent-border) !important;
          box-shadow: 0 28px 72px rgba(2, 6, 23, 0.76), 0 0 38px var(--accent-glow) !important;
        }

        .tool-alternative-card:hover .tool-alternative-link {
          color: var(--accent) !important;
        }

        .tool-premium-card {
          transition: transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease;
        }

        .tool-premium-card:hover {
          transform: translateY(-3px);
          border-color: rgba(165, 180, 252, 0.44) !important;
          box-shadow: 0 28px 76px rgba(2, 6, 23, 0.72), 0 0 28px rgba(99, 102, 241, 0.14) !important;
        }
      `}</style>
      <div style={shellStyle}>
        <nav aria-label="Breadcrumb" style={{ marginBottom: "22px" }}>
          <ol
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              margin: 0,
              padding: 0,
              listStyle: "none",
              color: "var(--text-secondary)",
              fontSize: "13px",
            }}
          >
            {getToolBreadcrumbs(tool).map((crumb, index, crumbs) => (
              <li key={crumb.href}>
                <a href={crumb.href} aria-current={index === crumbs.length - 1 ? "page" : undefined} style={{ color: index === crumbs.length - 1 ? "#ffffff" : "#94a3b8", textDecoration: "none" }}>
                  {crumb.label}
                </a>
                {index < crumbs.length - 1 ? <span aria-hidden> / </span> : null}
              </li>
            ))}
          </ol>
        </nav>

        <section
          style={{
            ...cardStyle,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
            gap: "28px",
            padding: "clamp(24px, 5vw, 42px)",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "var(--tool-monogram-size) minmax(0, 1fr)", columnGap: "16px", alignItems: "center", alignContent: "start", minWidth: 0 }}>
            <div
              style={{
                display: "grid",
                placeItems: "center",
                width: "var(--tool-monogram-size)",
                height: "var(--tool-monogram-size)",
                borderRadius: "22px",
                background: "var(--tool-detail-logo-background, linear-gradient(135deg, #7c83ff, #22d3ee))",
                color: "var(--tool-detail-logo-color, #ffffff)",
                fontSize: "22px",
                fontWeight: 900,
                boxShadow: "var(--tool-detail-logo-shadow, 0 0 38px rgba(124, 131, 255, 0.42))",
              }}
            >
              {tool.logo}
            </div>
            <h1 style={{ margin: 0, fontSize: "clamp(38px, 6vw, 64px)", lineHeight: 1.02, overflowWrap: "anywhere", minWidth: 0 }}>
              {tool.name}
            </h1>
            <p style={{ ...mutedTextStyle, maxWidth: "720px", margin: "16px 0 0", fontSize: "18px", gridColumn: "1 / -1" }}>
              {tool.tagline}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "22px", gridColumn: "1 / -1" }}>
              {tool.categories.map((category) => (
                <Tag key={category}>{category}</Tag>
              ))}
            </div>
            <div className="tool-desktop-hero-details" style={{ gridColumn: "1 / -1", marginTop: "var(--tool-heading-gap)", paddingTop: "16px" }}>
              <h2 style={{ margin: "0 0 10px", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase" }}>Quick Facts</h2>
              <dl style={{ margin: 0 }}>
                {quickFacts.map(([label, value], index) => (
                  <div
                    key={label}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "90px minmax(0, 1fr)",
                      gap: "12px",
                      alignItems: "baseline",
                      padding: "8px 0",
                      borderBottom: index < quickFacts.length - 1 ? "1px solid rgba(148, 163, 184, 0.18)" : undefined,
                    }}
                  >
                    <dt style={{ color: "var(--text-secondary)", fontSize: "13px" }}>{label}</dt>
                    <dd style={{ margin: 0, color: "var(--text-heading)", fontSize: "13px", fontWeight: 800, lineHeight: 1.45, overflowWrap: "anywhere", minWidth: 0 }}>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="tool-desktop-hero-details" style={{ gridColumn: "1 / -1", marginTop: "var(--tool-heading-gap)" }}>
              <h2 style={{ margin: "0 0 10px", fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase" }}>Best For</h2>
              <p style={{ margin: 0, color: "#CBD5E1", fontSize: "14px", lineHeight: 1.6, overflowWrap: "anywhere" }}>
                {tool.bestFor.join(" · ")}
              </p>
            </div>
          </div>

          <aside
            className="tool-hero-aside"
            style={{
              border: "1px solid rgba(148, 163, 184, 0.22)",
              borderRadius: "22px",
              padding: "22px",
              background: "var(--tool-detail-nested-background, rgba(2, 6, 23, 0.52))",
              minWidth: 0,
            }}
          >
            <div style={{ display: "grid", gap: "16px", marginBottom: "22px" }}>
              <HeroPricingCard tool={tool} />

              <div>
                <h2
                  style={{
                    margin: "0 0 10px",
                    fontSize: "13px",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  Platform
                </h2>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                  {[
                    ...platformRows,
                  ].map(([label, available]) => (
                    <div
                      key={label as string}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        borderRadius: "14px",
                        border: "1px solid rgba(148, 163, 184, 0.18)",
                        padding: "10px 12px",
                        background: "var(--tool-detail-row-background, rgba(15, 23, 42, 0.56))",
                      }}
                    >
                      <span style={{ color: "var(--text-body)", fontSize: "13px" }}>{label as string}</span>
                      <span
                        style={{
                          color: available ? "#34d399" : "#f87171",
                          fontSize: "12px",
                          fontWeight: 900,
                        }}
                      >
                        {typeof available === "string" ? available : available ? "Yes" : "No"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tool-desktop-hide">
                <h2
                  style={{
                    margin: "0 0 10px",
                    fontSize: "13px",
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  Quick Facts
                </h2>
                <div style={{ display: "grid", gap: "8px" }}>
                  {quickFacts.map(([label, value]) => (
                    <div
                      key={label}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "32px minmax(0, 1fr)",
                        gap: "10px",
                        alignItems: "center",
                        borderRadius: "14px",
                        border: "1px solid rgba(148, 163, 184, 0.18)",
                        padding: "10px 12px",
                        background:
                          "var(--tool-detail-row-background, radial-gradient(circle at top left, rgba(99, 102, 241, 0.14), transparent 52%), rgba(15, 23, 42, 0.56))",
                      }}
                    >
                      <span
                        aria-hidden
                        style={{
                          display: "grid",
                          placeItems: "center",
                          width: "32px",
                          height: "32px",
                          borderRadius: "11px",
                          border: "1px solid rgba(165, 180, 252, 0.32)",
                          background: "rgba(99, 102, 241, 0.16)",
                          color: "#c4b5fd",
                          fontSize: "10px",
                          fontWeight: 900,
                        }}
                      >
                        {quickFactIcons[label] ?? label.slice(0, 2).toUpperCase()}
                      </span>
                      <span>
                        <span style={{ display: "block", color: "var(--text-secondary)", fontSize: "12px" }}>{label}</span>
                        <span style={{ display: "block", marginTop: "4px", color: "var(--text-heading-primary)", fontSize: "13px", fontWeight: 800, lineHeight: 1.45, overflowWrap: "anywhere" }}>
                          {value}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gap: "12px" }}>
              <a
                href={tool.websiteUrl}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "46px",
                  borderRadius: "999px",
                  background: "linear-gradient(90deg, #6366f1, #a855f7)",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: 800,
                  textDecoration: "none",
                }}
              >
                Visit Website
              </a>
              <a
                href="#alternatives"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "46px",
                  borderRadius: "999px",
                  border: "1px solid rgba(148, 163, 184, 0.34)",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: 800,
                  textDecoration: "none",
                }}
              >
                View Alternatives
              </a>
            </div>
          </aside>
        </section>

        <Section title={`What is ${tool.name}?`}>
          <div
            style={{ maxWidth: "940px" }}
          >
            <p style={{ ...mutedTextStyle, margin: 0 }}>{tool.overview.intro}</p>
            <p style={{ ...mutedTextStyle, margin: `${itemGap} 0 0` }}>{tool.overview.targetUsers}</p>
            <p style={{ ...mutedTextStyle, margin: `${itemGap} 0 0` }}>{tool.overview.mainPurpose}</p>
            <ul style={{ display: "grid", gap: itemGap, margin: `${itemGap} 0 0`, paddingLeft: "20px", color: "#dbeafe" }}>
              {tool.overview.benefits.map((benefit) => (
                <li key={benefit} style={{ lineHeight: 1.6 }}>{benefit}</li>
              ))}
            </ul>
          </div>
        </Section>

        <Section title="Key Features">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: `${itemGap} 28px` }}>
            {tool.features.map((feature) => (
              <article key={feature.title} style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
                <FeatureIcon title={feature.title} />
                <div>
                  <h3 style={{ margin: 0, fontSize: "19px" }}>{feature.title}</h3>
                  <p style={{ ...mutedTextStyle, margin: "10px 0 0" }}>{feature.description}</p>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section title="Best For" className="tool-desktop-hide">
          <p style={{ margin: 0, color: "#CBD5E1", fontSize: "14px", lineHeight: 1.6, overflowWrap: "anywhere" }}>
            {tool.bestFor.join(" · ")}
          </p>
        </Section>

        <Section title="Use Cases">
          <div style={{ display: "grid", gap: itemGap }}>
            {tool.useCases.map((useCase) => (
              <article key={useCase.title} className="tool-editorial-use-case">
                <h3 style={{ margin: 0, fontSize: "20px" }}>{useCase.title}</h3>
                <p style={{ ...mutedTextStyle, margin: 0 }}>{useCase.description}</p>
              </article>
            ))}
          </div>
        </Section>

        <Section title="Pros & Cons">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: itemGap }}>
            {[
              ["Pros", tool.pros, "#34d399"],
              ["Cons", tool.cons, "#f59e0b"],
            ].map(([title, items, color]) => (
              <article key={title as string} className="tool-premium-card" style={{ ...cardStyle, padding: "24px", border: `1px solid ${title === "Pros" ? "rgba(52, 211, 153, 0.34)" : "rgba(245, 158, 11, 0.32)"}`, background: `var(--tool-detail-card-background, radial-gradient(circle at top left, ${title === "Pros" ? "rgba(52, 211, 153, 0.12)" : "rgba(245, 158, 11, 0.1)"}, transparent 44%), rgba(11, 17, 32, 0.88))` }}>
                <h3 style={{ margin: 0, color: color as string }}>{title as string}</h3>
                <ul style={{ display: "grid", gap: itemGap, margin: `${itemGap} 0 0`, paddingLeft: "20px", color: "var(--text-body)" }}>
                  {(items as string[]).map((item) => (
                    <li key={item} style={{ lineHeight: 1.6 }}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>

        <Section title="Pricing" id="pricing">
          <PricingComparisonTable tool={tool} />
        </Section>

        <Section title="Alternatives">
          <div id="alternatives" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: itemGap, scrollMarginTop: "80px" }}>
            {tool.alternatives.map((alternative) => {
              const accent = alternativeAccents[alternative.name] ?? {
                accent: "#a5b4fc",
                border: "rgba(165, 180, 252, 0.38)",
                glow: "rgba(99, 102, 241, 0.18)",
                badge: alternative.name.slice(0, 2).toUpperCase(),
              };

              return (
              <a
                key={alternative.href}
                href={alternative.href}
                className="tool-alternative-card"
                style={{
                  ...cardStyle,
                  "--accent": accent.accent,
                  "--accent-border": accent.border,
                  "--accent-glow": accent.glow,
                  position: "relative",
                  display: "block",
                  overflow: "hidden",
                  padding: "22px",
                  border: `1px solid var(--tool-detail-alternative-border, ${accent.border})`,
                  background: `var(--tool-detail-card-background, radial-gradient(circle at top right, ${accent.glow}, transparent 44%), rgba(11, 17, 32, 0.9))`,
                  color: "#ffffff",
                  textDecoration: "none",
                } as CSSProperties}
              >
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    top: 0,
                    left: "18px",
                    right: "18px",
                    height: "2px",
                    borderRadius: "999px",
                    background: accent.accent,
                    boxShadow: `0 0 22px ${accent.accent}`,
                    opacity: 0.75,
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    top: "16px",
                    right: "16px",
                    display: "grid",
                    placeItems: "center",
                    width: "38px",
                    height: "38px",
                    borderRadius: "13px",
                    border: `1px solid ${accent.border}`,
                    background: `var(--tool-detail-nested-background, radial-gradient(circle at top left, ${accent.glow}, rgba(15, 23, 42, 0.72)))`,
                    color: accent.accent,
                    fontSize: "12px",
                    fontWeight: 900,
                  }}
                >
                  {accent.badge}
                </div>
                <h3 style={{ margin: 0, paddingRight: "48px", fontSize: "20px" }}>{alternative.name}</h3>
                <p style={{ ...mutedTextStyle, margin: "10px 0 0" }}>{alternative.description}</p>
                <span
                  className="tool-alternative-link"
                  style={{
                    display: "inline-flex",
                    marginTop: "18px",
                    color: "#ffffff",
                    fontSize: "14px",
                    fontWeight: 900,
                    transition: "color 180ms ease",
                  }}
                >
                  View Tool →
                </span>
              </a>
              );
            })}
          </div>
        </Section>

        <Section title="FAQ">
          <div style={{ display: "grid", gap: itemGap }}>
            {tool.faqs.map((faq) => (
              <details key={faq.question} style={{ ...cardStyle, padding: "18px 20px" }}>
                <summary style={{ cursor: "pointer", fontWeight: 800 }}>{faq.question}</summary>
                <p style={{ ...mutedTextStyle, margin: `${itemGap} 0 0` }}>{faq.answer}</p>
              </details>
            ))}
          </div>
        </Section>

        <Section title="Final Verdict">
          <p style={{ ...mutedTextStyle, margin: 0, fontSize: "16px", maxWidth: "940px", borderLeft: "2px solid #818cf8", paddingLeft: "18px" }}>{tool.verdict}</p>
        </Section>

        {relatedTopics.length > 0 ? (
          <Section title="Related Topics">
            <div style={{ display: "flex", flexWrap: "wrap", gap: `${itemGap} 10px` }}>
              {relatedTopics.map((topic) => (
                <a
                  key={topic.slug}
                  href={`/topics/${topic.slug}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: "38px",
                    padding: "0 14px",
                    borderRadius: "999px",
                    border: "1px solid rgba(165, 180, 252, 0.32)",
                    background: "rgba(99, 102, 241, 0.13)",
                    color: "#c4b5fd",
                    fontSize: "13px",
                    fontWeight: 800,
                    textDecoration: "none",
                  }}
                >
                  {topic.title}
                </a>
              ))}
            </div>
          </Section>
        ) : null}

        <Section title="Related Articles">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(240px, 100%), 1fr))", gap: itemGap }}>
            {relatedArticles.map((article) => (
              <a key={article.href} href={article.href} style={{ ...cardStyle, display: "block", padding: "22px", color: "#ffffff", textDecoration: "none" }}>
                <p
                  style={{
                    margin: "0 0 10px",
                    color: "#a5b4fc",
                    fontSize: "11px",
                    fontWeight: 900,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                  }}
                >
                  {article.category}
                </p>
                <h3 style={{ margin: 0, fontSize: "19px", lineHeight: 1.35 }}>{article.title}</h3>
              </a>
            ))}
          </div>
        </Section>
      </div>
    </main>
  );
}
