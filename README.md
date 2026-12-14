# zyw-film-db-opensource
ZYW影视资料库（zhiyuan.cv）收录电影、电视剧、综艺、动漫与演职员资料，提供剧情简介、演员表、上映年份、地区分类、评分与高清剧照，支持按题材、地区、年代组合筛选，帮你快速找到想看的影视作品。

# ZYW 影视资料库 · 开源版

一个可以直接跑起来的影视资料站：按关键词聚合电影、剧集、综艺、动漫和演职员资料，带完整管理后台、百度 SEO 配置、站点地图，以及 TMDB / 豆瓣全自动采集。

技术栈：React 18 + Vite 5 + TypeScript + Tailwind CSS，后端用 Supabase（PostgreSQL + Auth + Edge Functions），静态站点可部署在宝塔面板、Vercel、Netlify 或任何静态托管上。

本包已完成隐私清理：不含任何原作者的域名、项目 ID、API 密钥、定时任务密钥和数据库连接串。所有需要你自己的值都换成了 `your-...` 或 `example.com` 占位符。

---

## 目录结构

```
zyw-film-db-opensource/
├── src/                        前端源码
│   ├── pages/                  前台页面 + admin/ 下的 13 个后台页面
│   ├── components/             通用组件与页面骨架
│   ├── data/                   内置静态目录（未连数据库时的降级数据）
│   └── lib/                    Supabase 客户端、鉴权、SEO、缓存工具
├── supabase/
│   ├── init_all.sql            一次性初始化脚本（新项目用这个）
│   ├── migrations/             00001 ~ 00008 增量迁移
│   └── functions/              4 个 Edge Function：tmdb / collector / sitemap / seo-push
├── public/                     图片、Logo、robots.txt、sitemap.xml
├── scripts/                    构建期生成 sitemap 的脚本
├── deploy/                     Nginx / 宝塔伪静态 / Dockerfile 参考配置
├── .env.example                环境变量模板
├── README.md                   本教程（小白向，从零开始）
└── LICENSE                     MIT 开源许可
```

---

## 部署总览

整件事分五步，按顺序做，每一步都有验证方法：

1. 注册 Supabase，拿到项目 URL 和 anon key
2. 在 Supabase 执行 SQL，建表并插入初始数据
3. 配置 TMDB 密钥并部署 4 个 Edge Function
4. 本地填环境变量、构建前端、上传静态文件
5. 注册第一个管理员、进后台开启采集、配置定时任务

一台能上网的电脑就够了。不需要服务器也能先在本地把前台跑起来，正式上线时再准备域名和托管空间。

---

## 第 0 步：准备工具

需要注册三个账号，都选免费档即可：

| 服务 | 用途 | 地址 |
| :-- | :-- | :-- |
| Supabase | 数据库、登录、Edge Function | https://supabase.com |
| TMDB | 影片元数据源（电影、剧集、演职员、海报） | https://www.themoviedb.org |
| 宝塔面板或静态托管 | 存放前端页面 | 已有服务器装宝塔，或用 Vercel / Netlify |

本机还需要两个软件：

- **Node.js 18 或更高版本**：https://nodejs.org ，安装时勾选 "Add to PATH"。装完打开命令行输入 `node -v`，能显示版本号就对了。
- **Supabase CLI**：用于部署 Edge Function。Windows 用户推荐用 Scoop 安装：
  ```
  scoop install supabase
  ```
  没有 Scoop 的话，也可以先跳过 CLI，用 Supabase 网页版的 SQL Editor 手动粘贴函数代码（进阶，教程里以 CLI 为主）。

验证：`node -v` 和 `supabase -v` 都能输出版本号。

---

## 第 1 步：创建 Supabase 项目

1. 打开 https://supabase.com/dashboard ，登录，点 **New project**。
2. 组织随便选，项目名填 `zyw-film-db`，数据库密码自己设一个并记好，区域选离你近的（国内用户常选新加坡 `Southeast Asia (Singapore)`）。
3. 等 1 到 2 分钟，项目状态变成绿色。
4. 左侧点 **Project Settings → API**，记下两个值：
   - **Project URL**：形如 `https://abcdefgh.supabase.co`
   - **anon public key**：一长串以 `sb_publishable_` 开头的字符

这两个值填到前端环境变量里。注意还有个 **service_role key**，那个是密钥，绝对不要填到前端、不要写进 `.env.local`、不要发到网上。本项目的 Edge Function 会在服务端自动拿到它，你不用手动配置。

---

## 第 2 步：执行数据库脚本

左侧点 **SQL Editor → New query**，把 `supabase/init_all.sql` 的全部内容复制进去，点 **Run**。

看到 `Success. No rows returned` 就是成功。这一步会建好所有表、索引、权限策略，并插入 12 部示例影片和 6 位示例演职员，这样前台一打开就有内容。

验证：点左侧 **Table Editor**，能看到 `films`、`people`、`seo_settings`、`profiles` 等表，`films` 里有 12 行数据。

> **已经建过表的老项目**不要重跑 `init_all.sql`，改用 `supabase/migrations/` 下的增量脚本，从你缺失的编号开始按顺序执行。重复执行同一个增量脚本是安全的，脚本里都用了 `IF NOT EXISTS` 或 `CREATE OR REPLACE`。

---

## 第 3 步：拿到 TMDB 密钥

1. 注册并登录 https://www.themoviedb.org 。
2. 头像菜单 → **Settings → API**。
3. 申请 API Key，选开发者用途，填一份简单的用途说明即可。
4. 拿到 **API Key (v3 auth)**，是一串 32 位字符。

> TMDB 官方中文内容需要在请求里带 `language=zh-CN`，本项目已经写好，你不用管。

---

## 第 4 步：配置服务端密钥并部署 Edge Function

在项目根目录打开命令行，先登录 Supabase：

```
supabase login
```

浏览器会弹出授权页面，点确认。然后关联你的项目（把 `your-project-ref` 换成你自己的项目 ID，就是 Project URL 里 `https://` 后面那段）：

```
supabase link --project-ref your-project-ref
```

设置服务端密钥。把 `你的TMDB密钥` 换成第 3 步拿到的 32 位字符：

```
supabase secrets set TMDB_API_KEY=你的TMDB密钥 --yes
```

再设一个定时任务密钥，自己编一串长随机字符，比如 `my-collect-8f3a2c91d7`：

```
supabase secrets set COLLECTOR_SECRET=你的定时任务密钥 --yes
supabase secrets set SITE_URL=https://你的域名 --yes
```

> `SITE_URL` 先填你打算用的正式域名；还没买域名就填 `http://localhost:5173`，以后再改。

部署四个函数：

```
supabase functions deploy tmdb --no-verify-jwt --yes
supabase functions deploy collector --no-verify-jwt --yes
supabase functions deploy sitemap --no-verify-jwt --yes
supabase functions deploy seo-push --no-verify-jwt --yes
```

看到 `Deployed Functions on project ...` 就成功。

验证：Supabase 控制台左侧 **Edge Functions**，能看到 4 个函数且状态为 Active。

> 命令里 `--no-verify-jwt` 是必须的：定时任务没有登录态，没有这个参数会被拦。`--yes` 也不能省，新版 CLI 在非交互环境里会卡在确认提示上。

---

## 第 5 步：本地配置与构建

1. 把 `.env.example` 复制一份，改名为 `.env.local`。
2. 用记事本打开 `.env.local`，填三个值：

```
VITE_SITE_URL=https://你的域名
VITE_SUPABASE_URL=https://你的项目ID.supabase.co
VITE_SUPABASE_ANON_KEY=你的anon-public-key
```

注意 `VITE_SITE_URL` 末尾不要加斜杠。anon key 是 `sb_publishable_` 开头那串，不是 service_role key。

3. 在项目根目录安装依赖：

```
npm install
```

4. 本地启动看看效果：

```
npm run dev
```

浏览器打开 `http://localhost:5173`。能看到首页、影片列表、搜索页，说明前端和数据库连上了。

5. 确认无误后构建正式版本：

```
npm run build
```

产物在 `dist/` 目录。

> 如果你在受限环境里遇到 `vite build` 清空目录被拦（提示批量删除保护），改用 `npx vite build --emptyOutDir false`，效果一样。

验证：`dist/index.html` 存在，`dist/assets/` 下有 JS 和 CSS 文件，`dist/images/` 下有图片。

---

## 第 6 步：上传前端到服务器

以宝塔面板为例：

1. 宝塔 → **网站 → 添加站点**，填你的域名，根目录保持默认（通常是 `/www/wwwroot/你的域名`）。
2. 申请 SSL 证书（Let's Encrypt 免费版），开启 **强制 HTTPS**。
3. 网站 → **设置 → 伪静态**，选择 `Vue` 或手动填入 `deploy/rewrite-baota.conf` 的内容。这一步是关键：不加伪静态，刷新子页面会 404。
4. 文件管理进入网站根目录，把 `dist/` **里面的所有内容**上传上去（传的是文件，不是 `dist` 这个文件夹本身）。
5. 浏览器打开你的域名，首页正常显示。

用 Vercel / Netlify 的话更简单：把项目推到 GitHub，导入仓库，构建命令填 `npm run build`，输出目录填 `dist`，环境变量按第 5 步的三个值填进平台后台即可。

---

## 第 7 步：注册管理员并开启采集

### 7.1 注册第一个管理员

前台右上角点 **登录 / 注册**，用你自己的邮箱注册一个账号。然后到 Supabase 控制台 → **SQL Editor → New query**，执行：

```
update public.profiles set role = 'admin' where email = '你的邮箱@example.com';
```

执行完退出登录、重新登录，右上角出现 **后台** 按钮，说明管理员权限生效。

### 7.2 开启自动采集

进入 **后台 → 全自动采集**，会看到两张卡片：

- **TMDB 自动采集**：推荐模式选「最新变更」，每次条数填 `20`，勾选「定时启用」，点「保存配置」。
- **豆瓣自动采集**：勾选「定时启用」，点「保存配置」。

然后各点一次「立即采集」做首次验证。日志里出现 `success`、`入库 N 部` 就说明通了。

回到 **后台 → 清除缓存**，点一次「清除缓存并重算」，首页推荐会按新数据重排。

### 7.3 配置定时任务（可选，但推荐）

采集器需要有人定时叫它一声才会跑。宝塔的做法：

1. 宝塔 → **计划任务 → 添加任务**。
2. 任务类型选 **Shell 脚本**，名称填「影视采集」。
3. 执行周期选每天，`8` 小时 `0` 分。
4. 脚本内容填入（把密钥换成你第 4 步设的）：

```
curl -s -X POST "https://你的项目ID.supabase.co/functions/v1/collector?source=all" \
  -H "x-collector-secret: 你的定时任务密钥" \
  -H "Content-Type: application/json" -d '{}'
```

5. 保存，点「执行任务」测试。日志出现 `"ok":true` 即成功。

> **一个容易踩的坑**：不要用宝塔的「访问URL-POST」任务类型然后把密钥填在 User-Agent 栏。那个栏只能改 User-Agent 请求头，改不了自定义 Header，服务端读不到密钥，会返回「鉴权失败」。要么用上面的 Shell 脚本方式，要么把密钥拼到 URL 里：`?source=all&secret=你的密钥`。

> 另一个坑：宝塔日志里的 `Successful` 只表示 HTTP 请求发出去了，不代表业务成功。判断依据是返回 JSON 里的 `ok` 字段。

---

## 第 8 步：提交搜索引擎收录

1. 打开 https://ziyuan.baidu.com/ ，用百度账号登录，添加你的站点。
2. 在「普通收录」里提交 `https://你的域名/sitemap.xml`。站点地图由构建脚本自动生成，也可以到后台「站点地图」页手动下载后上传到网站根目录。
3. 想加快收录，可以在后台「一键推送」页配置 IndexNow / 必应推送密钥。

---

## 常见问题

| 现象 | 原因与处理 |
| :-- | :-- |
| 首页一片灰，图片不显示 | 数据库里还是旧的失效图床 URL。执行 `00007_fix_broken_image_urls.sql`，或重新跑一次 `init_all.sql`（仅新库） |
| 提示「仅管理员可触发采集」 | 退出重新登录，或检查第 7.1 步的 `profiles.role` 是否已改为 `admin` |
| 提示 `Could not find function fn_server_import_film` | 数据库迁移没执行完整，回到第 2 步补跑 `00008_auto_collector.sql` |
| 提示 `permission denied for table ...` | 表级权限缺失，执行 `00006_fix_service_role_grants.sql` |
| 采集返回「TMDB 采集已在后台关闭」 | 后台 TMDB 卡片的「定时启用」没勾，勾上并保存 |
| 刷新子页面 404 | 伪静态没配，见第 6 步 |
| 修改代码后页面没变化 | 浏览器缓存了旧 JS，按 Ctrl+F5 强制刷新；宝塔环境记得清模板缓存 |
| 本地 TMDB 接口不通 | 本机网络问题，部署到 Supabase 云端后正常，以云端验证为准 |

---

## 安全说明

- `.env.local` 已在 `.gitignore` 里，不会进版本库。发给别人之前确认目录里没有这个文件。
- anon key 是公开密钥，设计上允许下发到浏览器；**service_role key 和数据库密码绝不能出现在前端代码或公开仓库里**。
- 定时任务密钥只存在 Supabase 服务端，前端不会拿到。想换密钥执行 `supabase secrets set COLLECTOR_SECRET=新密钥 --yes`，同时更新定时任务里的值。
- `fn_server_import_film` 只授权 `service_role`，前端无法直接调用，避免绕过登录写库。

---

## 许可与说明

本源码以 MIT 许可开源，你可以自由使用、修改和二次分发。

示例影片、演职员与剧情简介均为演示数据，海报来自本地图片资源，仅用于界面展示。接入 TMDB 与豆瓣时请遵守各自平台的使用条款与署名要求。

隐私清理说明：原作者的个人域名、Supabase 项目标识、API 密钥、定时任务密钥、数据库连接串与组织 ID 均已替换为占位符，构建产物 `dist/`、依赖目录 `node_modules/` 与本机临时状态文件均未包含在包内。

作者：奥鲁社区 
主页：https://www.auulu.xyz
