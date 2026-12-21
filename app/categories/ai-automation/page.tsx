import ToolDirectory from "../../../components/tools/ToolDirectory";
import { getCategoryDirectory } from "../../tools/directoryData";

export default function AIAutomationPage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">AI &amp; Automation</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Explore curated AI and automation tools for content writing, video creation,
          workflow automation, chatbots, and modern productivity systems.
        </p>
      </section>
      <ToolDirectory groups={getCategoryDirectory("AI & Automation")} initialTab="AI Writing" />
    </main>
  );
}
