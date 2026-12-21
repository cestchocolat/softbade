import { buildEditorialArticle } from "./buildEditorialArticle";
import { waveThreeBriefs } from "./waveThreeBriefs";
import { waveThreeContent } from "./waveThreeContent";

const releaseDate = { date: "December 19, 2026", dateTime: "2026-12-19" };

export const waveThreeArticles = waveThreeBriefs.map((brief) => {
  const draft = waveThreeContent[brief.id];
  const steps = draft.steps.map(([heading]) => heading);
  const path = `/assets/blog/wave-3/${brief.slug}`;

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
