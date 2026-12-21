"use client";

import { useRef, useState } from "react";
import type { Article } from "./articles";

type ArticleCard = Pick<Article, "slug" | "title" | "image" | "category" | "date" | "dateTime" | "excerpt"> & {
  topicHref: string;
};

const pageSize = 16;

export default function LatestArticles({ articles }: { articles: ArticleCard[] }) {
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  const pageCount = Math.max(1, Math.ceil(articles.length / pageSize));
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, articles.length);

  function changePage(nextPage: number) {
    setPage(nextPage);
    resultsRef.current?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <p ref={resultsRef} className="ai-panel-subtitle" aria-live="polite" style={{ scrollMarginTop: "24px" }}>
        {articles.length ? `Showing ${start + 1}–${end} of ${articles.length} articles` : "No articles yet."}
      </p>
      <div className="latest-grid">
        {articles.slice(start, end).map((article) => (
          <article key={article.slug} className="latest-card">
            <a href={`/blog/${article.slug}`} className="latest-image-link" aria-label={article.title}>
              <img src={article.image} alt="" className="latest-image" />
            </a>
            <div className="latest-content">
              <div className="article-meta">
                <a href={article.topicHref}>{article.category}</a>
                <time dateTime={article.dateTime}>{article.date}</time>
              </div>
              <h3>
                <a href={`/blog/${article.slug}`}>{article.title}</a>
              </h3>
              <p>{article.excerpt}</p>
            </div>
          </article>
        ))}
      </div>
      {pageCount > 1 && (
        <nav aria-label="Latest article pages" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "12px", marginTop: "28px" }}>
          <button type="button" className="ai-tab" disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button>
          <span aria-live="polite">Page {page} of {pageCount}</span>
          <button type="button" className="ai-tab" disabled={page === pageCount} onClick={() => changePage(page + 1)}>Next</button>
        </nav>
      )}
    </>
  );
}
