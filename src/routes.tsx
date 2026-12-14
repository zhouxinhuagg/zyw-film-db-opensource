import { Suspense, lazy, type ReactNode } from "react";
import { RouteObject } from "react-router-dom";
import { Layout } from "./layout";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const Catalog = lazy(() => import("./pages/Catalog"));
const KeywordList = lazy(() => import("./pages/KeywordList"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const TitleDetail = lazy(() => import("./pages/TitleDetail"));
const PersonDetail = lazy(() => import("./pages/PersonDetail"));
const Articles = lazy(() => import("./pages/Articles"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"));
const Login = lazy(() => import("./pages/Login"));
const Account = lazy(() => import("./pages/Account"));
const Contact = lazy(() => import("./pages/Contact"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminFilms = lazy(() => import("./pages/admin/AdminFilms"));
const AdminComments = lazy(() => import("./pages/admin/AdminComments"));
const AdminInquiries = lazy(() => import("./pages/admin/AdminInquiries"));
const AdminModules = lazy(() => import("./pages/admin/AdminModules"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminCache = lazy(() => import("./pages/admin/AdminCache"));
const AdminSeo = lazy(() => import("./pages/admin/AdminSeo"));
const AdminSitemap = lazy(() => import("./pages/admin/AdminSitemap"));
const AdminPush = lazy(() => import("./pages/admin/AdminPush"));
const AdminCollector = lazy(() => import("./pages/admin/AdminCollector"));

function Page({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="wrap py-20 text-sm text-[#7a8082]">页面加载中…</div>}>
      {children}
    </Suspense>
  );
}

export const routes: RouteObject[] = [
  {
    path: "/admin",
    element: (
      <Page>
        <AdminLayout />
      </Page>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "films", element: <AdminFilms /> },
      { path: "comments", element: <AdminComments /> },
      { path: "inquiries", element: <AdminInquiries /> },
      { path: "modules", element: <AdminModules /> },
      { path: "users", element: <AdminUsers /> },
      { path: "settings", element: <AdminSettings /> },
      { path: "cache", element: <AdminCache /> },
      { path: "seo", element: <AdminSeo /> },
      { path: "sitemap", element: <AdminSitemap /> },
      { path: "push", element: <AdminPush /> },
      { path: "collector", element: <AdminCollector /> },
    ],
  },
  {
    element: <Layout />,
    children: [
      { path: "/", element: <Home /> },
      {
        path: "/category/:type",
        element: (
          <Page>
            <Catalog />
          </Page>
        ),
      },
      {
        path: "/list/:slug",
        element: (
          <Page>
            <KeywordList />
          </Page>
        ),
      },
      {
        path: "/search",
        element: (
          <Page>
            <SearchPage />
          </Page>
        ),
      },
      {
        path: "/title/:id",
        element: (
          <Page>
            <TitleDetail />
          </Page>
        ),
      },
      {
        path: "/person/:id",
        element: (
          <Page>
            <PersonDetail />
          </Page>
        ),
      },
      {
        path: "/articles",
        element: (
          <Page>
            <Articles />
          </Page>
        ),
      },
      {
        path: "/articles/:id",
        element: (
          <Page>
            <ArticleDetail />
          </Page>
        ),
      },
      {
        path: "/login",
        element: (
          <Page>
            <Login />
          </Page>
        ),
      },
      {
        path: "/account",
        element: (
          <Page>
            <Account />
          </Page>
        ),
      },
      {
        path: "/contact",
        element: (
          <Page>
            <Contact />
          </Page>
        ),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
];