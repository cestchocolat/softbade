import { buildEditorialArticle } from "./buildEditorialArticle";
import { waveFourBriefs } from "./waveFourBriefs";
import { waveFourContent } from "./waveFourContent";
import { waveFourRoundups } from "./waveFourRoundups";

const releaseDate = { date: "December 19, 2026", dateTime: "2026-12-19" };
const content = { ...waveFourContent, ...waveFourRoundups };

export const waveFourArticles = waveFourBriefs.map((brief) => {
  const draft = content[brief.id];
  const steps = draft.steps.map(([heading]) => heading);
  const path = `/assets/blog/wave-4/${brief.slug}`;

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
