import { installMediaSkeletonRuntime } from "./components/common/MediaSkeletonRuntime";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { withRouteScroll } from "./components/common/RouteScrollManager";
import { CatalogProvider } from "./components/generated/CatalogProvider";
import { AuthProvider } from "./lib/auth";
import { SeoProvider } from "./lib/seo";
import { supabase } from "./lib/supabase";
import { routes } from "./routes";

const rootEl = document.getElementById("root");
if (rootEl) {
  rootEl.hidden = false;
  installMediaSkeletonRuntime();

  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <HelmetProvider>
          <AuthProvider supabase={supabase}>
            <SeoProvider>
              <CatalogProvider>
                <RouterProvider router={createBrowserRouter(withRouteScroll(routes))} />
              </CatalogProvider>
            </SeoProvider>
          </AuthProvider>
        </HelmetProvider>
      </ErrorBoundary>
    </StrictMode>,
  );
}
