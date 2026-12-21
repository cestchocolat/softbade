import type { Metadata } from "next";
import ToolDirectory from "../../components/tools/ToolDirectory";
import { getAllToolDirectory } from "./directoryData";

export const metadata: Metadata = {
  title: "Explore AI & SaaS Tools",
  description: "Browse and search Softbade’s curated AI and SaaS software directory by category.",
  alternates: { canonical: "https://softbade.com/tools" },
};

export default function ToolsPage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">Explore Tools</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Discover AI and SaaS tools across automation, marketing, productivity, CRM, design, and finance.
        </p>
      </section>
      <ToolDirectory groups={getAllToolDirectory()} />
    </main>
  );
}
