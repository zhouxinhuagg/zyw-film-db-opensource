import { Outlet } from "react-router-dom";
import { RouteScrollManager } from "@/components/common/RouteScrollManager";
import { SiteFooter } from "@/components/generated/SiteFooter";
import { SiteHeader } from "@/components/generated/SiteHeader";

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <RouteScrollManager />
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}