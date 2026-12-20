import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";
import "./mobile.css";
import "./light.css";

import { defaults, PortfolioContext, projectUrl, publicKey, readContent } from "./data/content";

const Admin = React.lazy(() => import("./admin/Admin"));
const root = ReactDOM.createRoot(document.getElementById("root")!);
async function start() {
  if (/^\/admin\/?$/.test(location.pathname)) {
    root.render(
      <React.Suspense fallback={<p>Opening studio…</p>}>
        <Admin />
      </React.Suspense>,
    );
    return;
  }
  root.render(
    <div role="status" className="portfolio-loading">
      <span className="sr-only">Loading portfolio</span>
      <i />
      <i />
      <i />
    </div>,
  );
  let fallback = false;
  const content =
    projectUrl && publicKey
      ? await readContent()
          .then((row) => row.content)
          .catch(() => {
            fallback = true;
            return defaults;
          })
      : defaults;
  document.title = content.profile.name + " — " + content.profile.role;
  root.render(
    <React.StrictMode>
      <PortfolioContext.Provider value={content}>
        <App fallback={fallback} />
      </PortfolioContext.Provider>
    </React.StrictMode>,
  );
}
void start();
