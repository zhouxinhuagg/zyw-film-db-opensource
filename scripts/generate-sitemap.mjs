#!/usr/bin/env node
/**
 * 构建期自动生成符合 Sitemaps 协议（绝对 URL）的 public/sitemap.xml 与 public/robots.txt
 * 域名读取顺序：process.env.VITE_SITE_URL -> .env.local -> .env -> 默认占位域名
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function readEnvSiteUrl() {
  if (process.env.VITE_SITE_URL) return process.env.VITE_SITE_URL.trim();
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf-8");
    const match = content.match(/^VITE_SITE_URL\s*=\s*(.+)$/m);
    if (match) {
      return match[1].trim().replace(/^["']|["']$/g, "");
    }
  }
  return "https://film.example.com";
}

const siteUrl = readEnvSiteUrl().replace(/\/+$/, "");
const today = new Date().toISOString().slice(0, 10);

const routes = [
  { loc: "/", changefreq: "daily", priority: "1.0" },
  { loc: "/category/movie", changefreq: "daily", priority: "0.9" },
  { loc: "/category/series", changefreq: "daily", priority: "0.9" },
  { loc: "/category/variety", changefreq: "weekly", priority: "0.8" },
  { loc: "/category/anime", changefreq: "weekly", priority: "0.8" },
  { loc: "/search", changefreq: "weekly", priority: "0.7" },
  { loc: "/articles", changefreq: "weekly", priority: "0.8" },
  { loc: "/contact", changefreq: "monthly", priority: "0.5" },
  // 关键词组合目录
  { loc: "/list/scifi-cn-2020s", changefreq: "weekly", priority: "0.8" },
  { loc: "/list/suspense-series", changefreq: "weekly", priority: "0.8" },
  { loc: "/list/drama-arthouse", changefreq: "weekly", priority: "0.8" },
  { loc: "/list/anime-fantasy", changefreq: "weekly", priority: "0.8" },
  // 内置种子条目
  { loc: "/title/interstellar-echo", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/neon-rain", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/second-row", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/year-of-film", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/midnight-show", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/editing-room", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/changan-hours", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/bamboo-swordsman", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/mountain-train", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/letters-from-deep", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/neon-city", changefreq: "monthly", priority: "0.7" },
  { loc: "/title/station-daily", changefreq: "monthly", priority: "0.7" },
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${siteUrl}${r.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Disallow: /login
Disallow: /account

Sitemap: ${siteUrl}/sitemap.xml
`;

fs.mkdirSync(path.join(rootDir, "public"), { recursive: true });
fs.writeFileSync(path.join(rootDir, "public/sitemap.xml"), sitemapXml, "utf-8");
fs.writeFileSync(path.join(rootDir, "public/robots.txt"), robotsTxt, "utf-8");

console.log(`[sitemap] Generated public/sitemap.xml (${routes.length} URLs) & public/robots.txt for ${siteUrl}`);
