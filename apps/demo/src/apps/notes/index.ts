// Public surface of the notes demo app (APP-2). A consumer (main.tsx's
// hash router) imports from here, never reaches into ./NotesListPage.tsx
// or ./data.ts directly.

export { NotesListPage, NOTES_LIST_PAGE } from "./NotesListPage";
export { NOTES, type Note } from "./data";
