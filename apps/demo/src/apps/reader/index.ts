// Public surface of the reader demo app (APP-2). A consumer (main.tsx's
// hash router) imports from here, never reaches into ./ReaderPage.tsx or
// ./data.ts directly.

export { ReaderPage, READER_ARTICLE_PAGE } from "./ReaderPage";
export { ARTICLE, type Article, type ArticleSection } from "./data";
