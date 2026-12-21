import Link from "next/link";

export default function Navbar() {
  return (
    <header className="nav-shell">
      <div className="nav-inner">
        {/* LEFT: LOGO */}
        <div className="nav-left">
          <Link href="/" className="nav-logo" aria-label="Softbade home">
            <img
              src="/softbade-navbar-logo.png"
              alt=""
              className="nav-logo-icon"
            />
            <span className="nav-logo-wordmark">
              Softbade<span className="nav-logo-dot">.</span>
            </span>
          </Link>
        </div>

        {/* CENTER: LINKS */}
        <nav className="nav-center">
          <Link href="/" className="nav-link">
            Home
          </Link>
          <Link href="/blog" className="nav-link">
            Blog
          </Link>
          <a href="/about" className="nav-link">
            About
          </a>
          <a href="/categories" className="nav-link">
            Categories
          </a>
        </nav>

        {/* RIGHT: CATEGORIES DROPDOWN */}
        <div className="nav-right">
          <div className="nav-categories">
            <a href="/categories" className="nav-contact-btn">
              Categories
            </a>

            <div className="categories-dropdown">
              <a href="/categories/ai-automation">AI &amp; Automation</a>
              <a href="/categories/marketing-seo">Marketing &amp; SEO</a>
              <a href="/categories/productivity">Productivity</a>
              <a href="/categories/crm-sales">CRM &amp; Sales</a>
              <a href="/categories/design-creative">Design &amp; Creative</a>
              <a href="/categories/finance-tools">Finance Tools</a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
