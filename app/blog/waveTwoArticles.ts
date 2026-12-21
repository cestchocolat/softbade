import { buildEditorialArticle } from "./buildEditorialArticle";
import { waveTwoBriefs } from "./waveTwoBriefs";
import { waveTwoContent, workedExamples } from "./waveTwoContent";

const releaseDate = { date: "December 19, 2026", dateTime: "2026-12-19" };

export const waveTwoArticles = waveTwoBriefs.map((brief) =>
  buildEditorialArticle(brief, waveTwoContent[brief.id], {
    releaseDate,
    example: workedExamples[brief.id],
    ...(brief.id === "B-146" ? {
      workflowIllustration: {
        src: "/assets/blog/citation-evidence.webp",
        mobileSrc: "/assets/blog/citation-evidence-768.webp",
        alt: "AI citation accuracy workflow: follow numbered references to the original source, then classify each claim as supported, partial or unsupported.",
        caption: "Test AI citation accuracy by following each reference to its original source and classifying the evidence for the specific claim.",
        width: 1536,
        height: 1024,
      },
      criteriaIllustration: {
        src: "/assets/blog/citation-scorecard.webp",
        mobileSrc: "/assets/blog/citation-scorecard-768.webp",
        alt: "Citation accuracy scorecard for AI research assistants: direct evidence, primary source, coverage and uncertainty, with pass, partial and fail ratings.",
        caption: "Evaluate each claim against four criteria and record a pass, partial or fail based on the evidence.",
        width: 1536,
        height: 1024,
      },
    } : {}),
  })
);
