import { buildEditorialArticle } from "./buildEditorialArticle";
import { waveFiveBriefs } from "./waveFiveBriefs";
import { waveFiveContent } from "./waveFiveContent";
import { waveFiveGuides } from "./waveFiveGuides";

const releaseDate = { date: "December 20, 2026", dateTime: "2026-12-20" };
const content = { ...waveFiveContent, ...waveFiveGuides };

export const waveFiveArticles = waveFiveBriefs.map((brief) => {
  const draft = content[brief.id];
  const steps = draft.steps.map(([heading]) => heading);
  const path = `/assets/blog/wave-5/${brief.slug}`;

  return buildEditorialArticle(brief, draft, {
    releaseDate,
    example: draft.example,
    implementationNote: draft.implementationNote,
    workflowIllustration: {
      src: `${path}.webp`,
      mobileSrc: `${path}-768.webp`,
      width: 1536,
      height: 1024,
      alt: `${brief.title}. Illustrated workflow: ${steps.join(", ")}.`,
      caption: `${steps.join(" → ")}.`,
    },
  });
});
