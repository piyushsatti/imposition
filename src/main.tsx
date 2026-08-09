import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import Workbench from "./workbench/Workbench";
import PageHostDemo from "./shell/PageHostDemo";
import MailInboxPage from "./apps/mail/MailInboxPage";
import MailMessagePage from "./apps/mail/MailMessagePage";
import { NotesListPage } from "./apps/notes";
import { PulsePage } from "./apps/pulse";
import { ShelfPage } from "./apps/shelf";
import { ReaderPage } from "./apps/reader";
import { TrackerBoardPage, TrackerTablePage } from "./apps/tracker";
import "./index.css";

// Hash-based routing, no router dependency (07-Showcase.md): "#/workbench"
// renders the workbench instead of the app shell, "#/pagehost-demo" renders
// the PageHost resolver-wiring fixture (04-Pages-and-Resolver.md, PAGE-1),
// "#/mail/inbox" and "#/mail/message/<id>" render the mail demo app's two
// pages (APP-2), "#/notes/list" renders the notes demo app's one page
// (APP-2), "#/tracker/board" and "#/tracker/table" render the tracker demo
// app's two pages (APP-2), "#/pulse/dashboard" (and the bare "#/pulse"
// alias, matching mail's "#/mail" alias for "#/mail/inbox") renders the
// pulse demo app's page (APP-2), "#/shelf/catalog" (and the bare "#/shelf"
// alias) renders the shelf demo app's page, "#/reader/article" (and the
// bare "#/reader" alias) renders the reader demo app's page, everything
// else renders the app shell.
// useSyncExternalStore keeps this tear-free the same way useSizeClasses
// does for the resize listener.
const MAIL_MESSAGE_ROUTE = /^#\/mail\/message\/(.+)$/;
function subscribeHash(onStoreChange: () => void): () => void {
  window.addEventListener("hashchange", onStoreChange);
  return () => window.removeEventListener("hashchange", onStoreChange);
}

function getHash(): string {
  return window.location.hash;
}

function Root() {
  const hash = useSyncExternalStore(subscribeHash, getHash, getHash);
  if (hash === "#/workbench") return <Workbench />;
  if (hash === "#/pagehost-demo") return <PageHostDemo />;
  if (hash === "#/mail/inbox" || hash === "#/mail") return <MailInboxPage />;
  const mailMessageMatch = MAIL_MESSAGE_ROUTE.exec(hash);
  const mailMessageId = mailMessageMatch?.[1];
  if (mailMessageId !== undefined) return <MailMessagePage messageId={mailMessageId} />;
  if (hash === "#/notes/list") return <NotesListPage />;
  if (hash === "#/tracker/board") return <TrackerBoardPage />;
  if (hash === "#/tracker/table") return <TrackerTablePage />;
  if (hash === "#/pulse/dashboard" || hash === "#/pulse") return <PulsePage />;
  if (hash === "#/shelf/catalog" || hash === "#/shelf") return <ShelfPage />;
  if (hash === "#/reader/article" || hash === "#/reader") return <ReaderPage />;
  return <App />;
}

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
