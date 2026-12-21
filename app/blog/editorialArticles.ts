import { waveOneArticles } from "./waveOneArticles";
import { waveTwoArticles } from "./waveTwoArticles";
import { waveThreeArticles } from "./waveThreeArticles";
import { waveFourArticles } from "./waveFourArticles";
import { waveFiveArticles } from "./waveFiveArticles";

export const editorialArticles = [
  ...waveFiveArticles,
  ...waveFourArticles,
  ...waveThreeArticles,
  ...waveTwoArticles,
  ...waveOneArticles.map((article) => {
    const text = article.editorial.sections.flatMap((section) =>
      section.paragraphs.map((paragraph) => paragraph.text)
    ).join(" ");
    return { ...article, readTime: `${Math.ceil(text.split(/\s+/).length / 200)} min read` };
  }),
];

export function editorialCategorySlug(category: string) {
  switch (category) {
    case "Workflow Ideas": return "workflow-ideas";
    case "Updates & Insights": return "updates-insights";
    case "Beginner Guides": return "beginner-guides";
    case "Creator Toolkit": return "creator-toolkit";
    case "Productivity Hacks": return "productivity-hacks";
    default: return "tool-roundups";
  }
}

export function getEditorialCategoryArticles(slug: string) {
  return editorialArticles.filter((article) => editorialCategorySlug(article.category) === slug);
}
