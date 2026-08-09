// Public surface of the shelf demo app (APP-2). A consumer (main.tsx's
// hash router) imports from here, never reaches into ./ShelfPage.tsx or
// ./data.ts directly.

export { ShelfPage, SHELF_CATALOG_PAGE } from "./ShelfPage";
export { PRODUCTS, FILTER_GROUPS, type FilterGroup } from "./data";
