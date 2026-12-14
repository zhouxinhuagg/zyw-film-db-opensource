import type React from "react";
import { Helmet, HelmetProvider } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { resolveSeo, useSeo } from "@/lib/seo";

interface PageMetaProps {
  title: string;
  description: string;
  keywords?: string[] | string;
  noindex?: boolean;
  ogImage?: string;
  ogType?: "website" | "article" | "video.movie" | "video.tv_show" | "profile";
  jsonLd?: Record<string, unknown>;
  /** 后台 SEO 配置的页面标识；传入后后台配置可覆盖上面的默认值 */
  pageKey?: string;
  /** 供 {{title}} 等占位符替换的动态变量 */
  vars?: Record<string, string | number>;
}

function getSiteOrigin(): string {
  const configured = (import.meta.env.VITE_SITE_URL as string | undefined)?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "";
}

export const PageMeta: React.FC<PageMetaProps> = ({
  title,
  description,
  keywords,
  noindex = false,
  ogImage,
  ogType = "website",
  jsonLd,
  pageKey,
  vars,
}) => {
  const location = useLocation();
  const { get } = useSeo();

  // 后台配置覆盖页面默认值；noindex 页面（登录/账户/后台）保持强制不索引
  const resolved = resolveSeo(
    pageKey ? get(pageKey) : undefined,
    { title, description, keywords: Array.isArray(keywords) ? keywords.join(", ") : keywords, ogImage, jsonLd },
    vars,
  );

  const finalTitle = resolved.title ?? title;
  const finalDescription = resolved.description ?? description;
  const finalKeywords = resolved.keywords ?? (Array.isArray(keywords) ? keywords.filter(Boolean).join(", ") : keywords);
  const finalOgImage = resolved.ogImage ?? ogImage;
  const finalJsonLd = resolved.jsonLd ?? jsonLd;
  const robots = noindex ? "noindex, nofollow" : (resolved.robots ?? "index, follow");
  const isNoIndex = noindex || /noindex/i.test(robots);

  const origin = getSiteOrigin();
  const canonicalUrl = origin ? `${origin}${location.pathname}` : "";

  return (
    <Helmet defer={false}>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      {!!finalKeywords && <meta name="keywords" content={finalKeywords} />}
      <meta name="robots" content={robots} />
      {canonicalUrl && !isNoIndex && <link rel="canonical" href={canonicalUrl} />}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      {finalOgImage && <meta property="og:image" content={finalOgImage} />}
      {finalJsonLd && (
        <script type="application/ld+json">{JSON.stringify(finalJsonLd)}</script>
      )}
    </Helmet>
  );
};

export const HelmetProviderWrapper: React.FC<React.PropsWithChildren> = (props) => {
  return <HelmetProvider>{props.children}</HelmetProvider>;
};
