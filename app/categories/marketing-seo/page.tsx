import ToolDirectory from "../../../components/tools/ToolDirectory";
import { getCategoryDirectory } from "../../tools/directoryData";

export default function MarketingSEOPage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">Marketing &amp; SEO</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Explore marketing and SEO tools for content optimization, social media,
          automation, email campaigns, and sustainable business growth.
        </p>
      </section>
      <ToolDirectory groups={getCategoryDirectory("Marketing & SEO")} initialTab="SEO Tools" />
    </main>
  );
}
