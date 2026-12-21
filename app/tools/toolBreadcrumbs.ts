import type { ToolProfile } from "./toolData";

const categoryPaths: Record<string, string> = {
  "AI & Automation": "/categories/ai-automation",
  "Marketing & SEO": "/categories/marketing-seo",
  Productivity: "/categories/productivity",
  "CRM & Sales": "/categories/crm-sales",
  "Design & Creative": "/categories/design-creative",
  "Finance Tools": "/categories/finance-tools",
};

export function getToolBreadcrumbs(tool: ToolProfile) {
  const primaryCategory = tool.categories[0];
  const categoryPath = categoryPaths[primaryCategory];

  return [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
    ...(categoryPath ? [{ label: primaryCategory, href: categoryPath }] : []),
    { label: tool.name, href: `/tools/${tool.slug}` },
  ];
}
