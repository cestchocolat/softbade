import ToolDirectory from "../../../components/tools/ToolDirectory";
import { getCategoryDirectory } from "../../tools/directoryData";

export default function DesignCreativePage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">Design &amp; Creative</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Explore design and creative tools for graphics, UI/UX, mockups, motion
          assets, video editing, and creator workflows.
        </p>
      </section>
      <ToolDirectory groups={getCategoryDirectory("Design & Creative")} initialTab="Graphic & UI Design" />
    </main>
  );
}
