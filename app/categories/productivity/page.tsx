import ToolDirectory from "../../../components/tools/ToolDirectory";
import { getCategoryDirectory } from "../../tools/directoryData";

export default function ProductivityPage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">Productivity</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Discover productivity tools that help teams work faster, stay organized,
          manage tasks, build workspaces, and improve focus.
        </p>
      </section>
      <ToolDirectory groups={getCategoryDirectory("Productivity")} initialTab="Workspace & Docs" />
    </main>
  );
}
