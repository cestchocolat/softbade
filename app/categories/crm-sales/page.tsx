import ToolDirectory from "../../../components/tools/ToolDirectory";
import { getCategoryDirectory } from "../../tools/directoryData";

export default function CRMSalesPage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">CRM &amp; Sales</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Explore CRM and sales tools for managing leads, tracking deals, closing
          opportunities, capturing prospects, and improving customer conversations.
        </p>
      </section>
      <ToolDirectory groups={getCategoryDirectory("CRM & Sales")} initialTab="CRM (Pipeline & Deals)" />
    </main>
  );
}
