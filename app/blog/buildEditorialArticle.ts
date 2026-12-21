import type { EditorialBody } from "./waveOneArticles";
import type { ArticleDraft } from "./waveTwoContent";

type EditorialBrief = {
  slug: string;
  title: string;
  seoTitle: string;
  excerpt: string;
  category: string;
  keyword: string;
  audience: string;
  tools: { name: string; slug: string; href?: string }[];
  sources: EditorialBody["sources"];
  related: EditorialBody["related"];
  relatedArticles: string[];
};

type Illustration = NonNullable<EditorialBody["sections"][number]["illustration"]>;

type EditorialOptions = {
  releaseDate: { date: string; dateTime: string };
  example: string;
  implementationNote?: string;
  workflowIllustration?: Illustration;
  criteriaIllustration?: Illustration;
};

export function buildEditorialArticle(brief: EditorialBrief, draft: ArticleDraft, options: EditorialOptions) {
  const paragraphs = (points: [string, string][]) =>
    points.map(([heading, text]) => ({ heading, text }));

  const stepCards = draft.steps.map(([heading]) => ({ label: heading }));
  const criteriaCards = draft.criteria.map(([heading, text]) => ({ label: heading, detail: text }));

  const sections: EditorialBody["sections"] = [
    {
      title: "What this guide covers",
      paragraphs: [
        { text: draft.introduction },
        { heading: "A realistic evaluation scenario", text: draft.scenario },
      ],
    },
    {
      title: "Recommended tools and setup",
      paragraphs: brief.tools.map((tool, index) => {
        const note = draft.toolNotes[index];
        const label = tool.slug === "surferseo" ? "Surfer" : tool.name;
        return {
          lead: { label, href: tool.href ?? `/tools/${tool.slug}` },
          text: note.startsWith(label) ? note.slice(label.length) : ` — ${note}`,
        };
      }),
    },
    {
      title: "Step-by-step workflow",
      ...(options.workflowIllustration
        ? { illustration: options.workflowIllustration }
        : { visual: { type: "workflow", caption: "Evaluation workflow", items: stepCards } }),
      paragraphs: [
        ...paragraphs(draft.steps),
        ...(options.implementationNote ? [{ heading: "Implementation checklist", text: options.implementationNote }] : []),
        { heading: "Worked example", text: options.example },
      ],
    },
    {
      title: "How to evaluate options",
      ...(options.criteriaIllustration
        ? { illustration: options.criteriaIllustration }
        : { visual: { type: "criteria", caption: "Evaluation scorecard", items: criteriaCards } }),
      paragraphs: [
        {
          text: "Use the scorecard for every candidate. Mark each item as Pass, Partial or Fail using the recorded evidence, and keep a separate note for capabilities that are unavailable in the evaluated account. Confirm must-have requirements before comparing convenience or cost. The scorecard describes what to measure in a pilot and contains no prefilled product scores.",
        },
        ...(options.criteriaIllustration ? paragraphs(draft.criteria) : []),
      ],
    },
    { title: "Common mistakes to avoid", paragraphs: paragraphs(draft.mistakes) },
    { title: "Metrics that matter", paragraphs: paragraphs(draft.metrics) },
    { title: "Conclusion", paragraphs: [{ text: draft.conclusion }] },
  ];

  const editorial: EditorialBody = {
    sections,
    sources: brief.sources,
    related: brief.related,
    relatedArticles: brief.relatedArticles,
    extraTools: [],
  };

  const wordCount = sections.flatMap((section) => [
    ...section.paragraphs.map((paragraph) => paragraph.text),
    ...(section.visual?.items.map((item) => item.detail ?? "") ?? []),
  ]).join(" ").split(/\s+/).length;

  return {
    slug: brief.slug,
    title: brief.title,
    seoTitle: brief.seoTitle,
    metaDescription: brief.excerpt,
    excerpt: brief.excerpt,
    category: brief.category,
    keyword: brief.keyword,
    audience: brief.audience,
    context: draft.introduction,
    image: `https://images.unsplash.com/${draft.image}?auto=format&fit=crop&w=1200&q=80`,
    tools: brief.tools.map((tool) => tool.name),
    readTime: `${Math.ceil(wordCount / 200)} min read`,
    editorial,
    ...options.releaseDate,
  };
}
