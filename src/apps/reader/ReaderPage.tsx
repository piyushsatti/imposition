// reader/article (04-Pages-and-Resolver.md, APP-2 page list). Two regions:
// `article` (the long-form body) and `toc` (a nested list of the article's
// section headings), two-pane capable like mail/inbox and notes/list
// (02-Allocation.md twoPaneCapable veto): at two-pane, `article` and `toc`
// render side by side; at single-pane, resolvePage drops the `toc` region
// entirely (PageDeclaration's own twoPaneIntent mechanism), and the
// article renders alone, full width.
//
// Unlike notes/list, this page carries no interactive session-scoped
// state to preserve across a pane change (no selection, no in-place
// content swap), so it never reads useSizeClasses at all: region
// existence and order come only from PageHost/resolvePage
// (04-Pages-and-Resolver.md "Resolver output is the sole source of region
// visibility and order"). ZERO layout arrangement logic lives in this
// file, and zero breakpoints or media queries are authored here
// (05-Verification check:responsive gate). This page proves the region
// mechanics on pure content: no new laddered component is introduced.

import type { ReactElement } from "react";
import { PageHost, type PageRegionRenderers } from "../../shell/PageHost";
import { ARTICLE } from "./data";
import "./readerPage.css";

// Declaration data lives in ./declarations.ts (CSS-free), re-exported here
// so runtime imports of this module keep working unchanged.
export { READER_ARTICLE_PAGE } from "./declarations";
import { READER_ARTICLE_PAGE } from "./declarations";

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ArticleBody(): ReactElement {
  return (
    <article data-reader-article>
      <header data-reader-article-header>
        <h1 data-reader-article-title>{ARTICLE.title}</h1>
        <p data-reader-article-byline>
          By {ARTICLE.author} on{" "}
          <time data-reader-article-date dateTime={ARTICLE.date}>
            {formatDate(ARTICLE.date)}
          </time>
        </p>
      </header>
      {ARTICLE.sections.map((section) => (
        <section key={section.id} id={section.id} data-reader-section>
          <h2 data-reader-section-heading>{section.heading}</h2>
          {section.paragraphs.map((paragraph, index) => (
            <p key={index} data-reader-section-paragraph>
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}

function TableOfContents(): ReactElement {
  return (
    <nav data-reader-toc aria-label="Table of contents">
      <ul data-reader-toc-list>
        {ARTICLE.sections.map((section) => (
          <li key={section.id} data-reader-toc-item>
            <a data-reader-toc-link href={`#${section.id}`}>
              {section.heading}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function ReaderPage(): ReactElement {
  const regions: PageRegionRenderers = {
    article: () => <ArticleBody />,
    toc: () => <TableOfContents />,
  };

  return (
    <div data-reader-page>
      <PageHost declaration={READER_ARTICLE_PAGE} regions={regions} />
    </div>
  );
}

export default ReaderPage;
