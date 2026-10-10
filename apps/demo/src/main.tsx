import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import "imposition/styles.css";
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
