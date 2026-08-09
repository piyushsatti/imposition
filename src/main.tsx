import { StrictMode, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import Workbench from "./workbench/Workbench";
import "./index.css";

// Hash-based routing, no router dependency (07-Showcase.md): "#/workbench"
// renders the workbench instead of the app shell, everything else renders
// the app shell. useSyncExternalStore keeps this tear-free the same way
// useSizeClasses does for the resize listener.
function subscribeHash(onStoreChange: () => void): () => void {
  window.addEventListener("hashchange", onStoreChange);
  return () => window.removeEventListener("hashchange", onStoreChange);
}

function getHash(): string {
  return window.location.hash;
}

function Root() {
  const hash = useSyncExternalStore(subscribeHash, getHash, getHash);
  return hash === "#/workbench" ? <Workbench /> : <App />;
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
