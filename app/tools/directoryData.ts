import existingGroups from "./existingDirectoryGroups.json";
import approvedPlacements from "./phase4Placements.json";
import { toolProfiles, type ToolProfile } from "./toolData";

export type DirectoryCard = {
  name: string;
  slug: string;
  desc: string;
  searchText: string;
};

export type DirectoryGroups = Record<string, DirectoryCard[]>;

const legacyGroups: Record<string, Record<string, Omit<DirectoryCard, "searchText">[]>> = existingGroups;
const placements: Record<string, string> = approvedPlacements;

function toCard(tool: ToolProfile, desc = tool.tagline): DirectoryCard {
  const alias = tool.slug === "windsurf" ? "Codeium" : "";
  return {
    name: tool.name,
    slug: tool.slug,
    desc,
    searchText: [tool.name, tool.slug, tool.tagline, ...tool.categories, alias].join(" "),
  };
}

export function getCategoryDirectory(category: string): DirectoryGroups {
  const groups: DirectoryGroups = {};
  const primaryTools = toolProfiles.filter((tool) => tool.categories[0] === category);
  const bySlug = new Map(primaryTools.map((tool) => [tool.slug, tool]));

  for (const [tab, cards] of Object.entries(legacyGroups[category] ?? {})) {
    groups[tab] = cards.flatMap((card) => {
      const tool = bySlug.get(card.slug);
      return tool ? [toCard(tool, card.desc)] : [];
    });
  }

  for (const tool of primaryTools) {
    const tab = placements[tool.slug];
    if (tab) {
      (groups[tab] ??= []).push(toCard(tool));
    }
  }

  return { All: Object.values(groups).flat(), ...groups };
}

export function getAllToolDirectory(): DirectoryGroups {
  const groups: DirectoryGroups = {};
  for (const tool of toolProfiles) {
    (groups[tool.categories[0]] ??= []).push(toCard(tool));
  }
  return { All: toolProfiles.map((tool) => toCard(tool)), ...groups };
}
