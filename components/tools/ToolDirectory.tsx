"use client";

import { useState } from "react";
import type { DirectoryGroups } from "../../app/tools/directoryData";

const pageSize = 24;

export default function ToolDirectory({
  groups,
  initialTab = "All",
}: {
  groups: DirectoryGroups;
  initialTab?: string;
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const search = query.trim().toLowerCase();
  const matches = (groups[activeTab] ?? []).filter((tool) =>
    search.split(/\s+/).every((word) => tool.searchText.toLowerCase().includes(word))
  );
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const visible = matches.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section className="ai-section">
      <div className="ai-tabs-shell">
        <div className="ai-tabs" aria-label="Filter tools">
          {Object.keys(groups).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`ai-tab ${activeTab === tab ? "active" : ""}`}
              aria-pressed={activeTab === tab}
              onClick={() => {
                setActiveTab(tab);
                setPage(1);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      <div className="ai-panel">
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", justifyContent: "space-between", marginBottom: "20px" }}>
          <h2 className="ai-panel-title" style={{ margin: 0 }}>{activeTab === "All" ? "All Tools" : activeTab}</h2>
          <input
            type="search"
            aria-label="Search tools"
            placeholder="Search tools…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            style={{ flex: "1 1 220px", maxWidth: "340px", minWidth: 0, width: "100%", padding: "12px 16px", borderRadius: "12px", border: "1px solid rgba(148, 163, 184, 0.34)", background: "rgba(15, 23, 42, 0.8)", color: "var(--text-body)" }}
          />
        </div>
        <p className="ai-panel-subtitle" aria-live="polite">
          {matches.length ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, matches.length)} of ${matches.length} tools` : "No matching tools."}
        </p>
        <div className="ai-tools-grid">
          {visible.map((tool) => (
            <a key={tool.slug} href={`/tools/${tool.slug}`} className="ai-tool-card">
              <div className="ai-tool-header">
                <div className="ai-tool-avatar">{tool.name.charAt(0)}</div>
                <div><h3 className="ai-tool-name">{tool.name}</h3></div>
              </div>
              <p className="ai-tool-desc">{tool.desc}</p>
              <span className="ai-tool-link">Explore →</span>
            </a>
          ))}
        </div>
        {pageCount > 1 && (
          <nav aria-label="Tool results pages" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "12px", marginTop: "28px" }}>
            <button type="button" className="ai-tab" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
            <span aria-live="polite">Page {page} of {pageCount}</span>
            <button type="button" className="ai-tab" disabled={page === pageCount} onClick={() => setPage((value) => value + 1)}>Next</button>
          </nav>
        )}
      </div>
    </section>
  );
}
