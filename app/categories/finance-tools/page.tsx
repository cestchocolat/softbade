import ToolDirectory from "../../../components/tools/ToolDirectory";
import { getCategoryDirectory } from "../../tools/directoryData";

export default function FinanceToolsPage() {
  return (
    <main className="landing tools-directory-page">
      <section className="hero-full" style={{ marginTop: "10px" }}>
        <h1 className="hero-main">
          <span className="hero-main-highlight">Finance Tools</span>
        </h1>
        <p className="hero-sub" style={{ maxWidth: "720px" }}>
          Explore finance tools for accounting, invoicing, expense management,
          reporting, payments, and professional international money transfers.
        </p>
      </section>
      <ToolDirectory groups={getCategoryDirectory("Finance Tools")} initialTab="Accounting & Bookkeeping" />
    </main>
  );
}
