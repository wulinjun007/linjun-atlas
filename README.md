# LINJUN ATLAS · 精品网站图集 · 可视化画廊

把 [吴林骏网站图集](https://wulinjun007.github.io/wulinjun007/) 的 205 个站点与 2026-12-26 最近更新的 31 个网站合并成 **223 个站点** 的精品网站图集：每一站配一张真实首页截图（960×600 WebP），按六大内容类型与 S / A / B / C 四级价值分层整理，可以按类型翻、按分级筛、按关键词搜、点开看大图。

**线上地址**：<https://wulinjun007.github.io/linjun-atlas/>

设计语言沿用 [linjun-blog](https://wulinjun007.github.io/linjun-blog/) 的源码（深空黑蓝底、粒子地平线 Hero、发丝线边框、编号元信息、胶囊按钮、滚动显现、可切换的浅色 / 深色主题与 CN / EN 中英文界面），画廊部分沿用同源组件，不引入第三方追踪与外部字体。

## 内容来源与最近更新存档

| 来源 | 数量 | 说明 |
| --- | --- | --- |
| 吴林骏网站图集（2026 初版） | 205 | 旧站 `site-data.json` 与 `assets/*.webp` 截图全量并入，编号 No. 0001–0205 保持不变 |
| 最近更新 · 2026-12-26 新收录 | 18 | 旧图集未收录的新站：补拍 1440×900 首页截图并归档，编号 No. 0206–0223 |
| 最近更新 · 2026-12-26 同步更新 | 13 | 旧图集中已有的站点，标记为「已更新」并进入最近更新存档 |
| **合计** | **223** | 6 大类型 × 4 级价值分层 |

2026-12-26 当天推送更新的 **31 个网站全部存档** 在首页 `#recent` 区块（卡片带「新收录」/「已更新」徽标，按更新时间从新到旧排列），同时全部并入 `#gallery` 完整图集。完整清单与链接见 [docs/archive-2026-12-26.md](docs/archive-2026-12-26.md)。

六大类型：

| 代码 | 类型 | 条数 |
| --- | --- | --- |
| A | 游戏交互与作品集 | 27 |
| B | 智能座舱与 HMI | 17 |
| C | 设计与创意工具 | 70 |
| D | AI 与工作流 | 31 |
| E | 商业与职业研究 | 44 |
| F | 生活与知识探索 | 34 |

价值分级（沿用旧图集的编辑判断）：

| 分级 | 含义 | 条数 |
| --- | --- | --- |
| S | 旗舰：深度、完整度与原创性最突出 | 47 |
| A | 精选：完成度高、可反复使用 | 124 |
| B | 实用：范围清晰、解决具体问题 | 46 |
| C | 实验：原型、演示与小规模探索 | 6 |

## 页面结构

| 区块 | 内容 |
| --- | --- |
| Hero | 粒子地平线 + 会轮换的关键词（截图 / 视觉 / 交互 / 动效 / 灵感），两个胶囊入口 |
| `#recent` 最近更新存档 | 31 个最近更新的网站：全部存档 31 / 新收录 18 / 已更新 13，卡片可点开大图预览；「在完整图集中查看」一键跳到按最近更新排序的画廊 |
| `#gallery` 图集 | 223 张截图卡片。六大类型分段筛选、S / A / B / C 分级筛选、关键词搜索（⌘K 或 `/`）、排序（精选优先 / 最近更新 / 按编号 / 随机漫游）、滚动自动加载、点卡片打开预览弹层（← → 切换、Esc 关闭），每张卡片带访问与源码入口 |
| `#thinking` 整理方法 | 四步：截图存档 → 分类分层 → 最近更新全归档 → 一屏一屏地逛，配四个可交互的等距线稿 |
| `#works` 编辑精选 | 三张叠放的大卡片：linjun-blog、ai-atlas、web-gems-1000 |
| `#categories` 六个抽屉 | 六类入口卡片，点击直达画廊对应筛选 |
| 数据概览 | 223 收录网站 / 223 张首页实拍截图 / 31 个最近更新存档 / 18 个本次新收录，滚动数字 |
| `#about` 关于与反馈 | GitHub Issue / 下载 CSV 名录 / GitHub 仓库 |
| 页脚 | 三组链接、主题与语言切换、巨型描边字标 `LINJUN ATLAS` |

右下角的骰子按钮会从 223 个网站里随机打开一个预览。

## 数据

| 文件 | 内容 |
| --- | --- |
| `data/sites.json` | 223 条记录：`n` 编号、`name` 仓库/目录名、`title` 标题、`desc` 简介、`url`、`repo`、`cat`（A–F）、`category`、`tier`（S/A/B/C）、`shot`、`host`、`updated` / `updatedAt`（最近更新批次）、`fresh`（`new` 新收录 / `update` 已更新） |
| `public/linjun-atlas.csv` | 同一份名单的表格版：序号、分类、分级、名称、标题、简介、链接、源码、最近更新、收录状态 |
| `public/thumbs/0001.webp` … | 首页实拍截图 960×600，共 223 张 |
| `public/thumbs/s/0001.webp` … | 同图小档 480×300，卡片 srcset 用 |
| `docs/archive-2026-12-26.md` | 2026-12-26 最近更新的 31 个网站存档清单（18 新收录 + 13 同步更新，含时间、链接、源码） |

## 截图是怎么拍的

- 旧图集 205 张：沿用 `wulinjun007/assets` 的 960×600 WebP，统一转为 960×600 与 480×300 两档。
- 新收录 18 张：用本机 Playwright（Chromium）打开每个站点首页，视口 1440×900、深色配色、`zh-CN`，等加载与入场动画落定后截首屏，再等比缩放为 960×600 / 480×300 的 WebP。复拍脚本在 [`scripts/capture-atlas.cjs`](scripts/capture-atlas.cjs)：

```sh
NODE_PATH=$(npm root -g) node scripts/capture-atlas.cjs data/sites.json capture-raw
```

## 本地预览

需要 Node.js 22.18 以上（推荐 24）。在项目根目录执行：

```sh
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000)。点击右上角的 **EN** 切换英文界面，页脚可以切换浅色 / 深色 / 跟随系统主题，按 ⌘K 或 Ctrl K 聚焦搜索。

构建静态成品并在本地按 GitHub Pages 的子路径方式预览：

```sh
npm run build
npm run preview
# => http://localhost:3000/linjun-atlas/
```

## 修改内容

| 要改的内容 | 从这里开始 |
| --- | --- |
| 站点名称、GitHub 链接、最近更新日期、精选三张 | [`lib/site-config.ts`](lib/site-config.ts) 顶部的 `SITE_CONFIG` / `FEATURED_NAMES` |
| 首页文案、六个类型名称与说明、价值分级说明、整理方法四步、页脚分组 | [`lib/site-config.ts`](lib/site-config.ts) |
| 网站数据 | `data/sites.json`（同步更新 `public/linjun-atlas.csv` 与 `docs/archive-*.md`） |
| 截图 | `public/thumbs/NNNN.webp`（960×600）与 `public/thumbs/s/NNNN.webp`（480×300），文件名对应 `n` 的四位补零编号 |
| 新站补录 | 在 `data/sites.json` 追加条目（`fresh: "new"`、`updated` / `updatedAt`），用 `scripts/capture-atlas.cjs` 补拍截图，再转两档 WebP |

## 构建与发布

本项目构建为纯静态网站，`npm run build` 把完整站点输出到 `out/`（含 `.nojekyll`），可部署到 GitHub Pages、Cloudflare Pages、Netlify 或任意静态托管。

**线上地址**：<https://wulinjun007.github.io/linjun-atlas/>。`main` 分支保存源码，静态成品发布在 `gh-pages` 分支，GitHub Pages 从该分支提供站点。发布：

```sh
scripts/publish-gh-pages.sh
```

脚本先执行类型检查与生产构建，再把 `out/` 提交到 `gh-pages` 并推送，一两分钟后线上更新。如果想要「推送即自动部署」，把 `docs/github-pages-workflow.yml` 移到 `.github/workflows/pages.yml`（需要具备 `workflow` 权限的 GitHub 令牌），并在仓库的 Pages 设置里把来源改为 GitHub Actions。

`NEXT_PUBLIC_SITE_URL` 与 `NEXT_PUBLIC_BASE_PATH` 写在 `.env.local`（已在 `.gitignore` 中），`.env.example` 有模板：

```dotenv
NEXT_PUBLIC_SITE_URL=https://wulinjun007.github.io
NEXT_PUBLIC_BASE_PATH=/linjun-atlas
```

## 目录

```
app/                 layout、page、globals.css、icon.svg、robots.ts、sitemap.ts
components/
  SiteShell.tsx      外壳：Header + ScrollIndicator + children + FloatingActions + Footer
  SitePreferences.tsx 主题（系统 / 浅色 / 深色）与语言（CN / EN）上下文
  v2/
    V2HomeView.tsx   首页组装 + Hero + 旋转关键词 + 共享预览弹层
    V2HeroCanvas.tsx + HeroFieldScene.tsx + HeroField.css   粒子地平线画布
    V2Gallery.tsx + gallery.css   图集：筛选 / 搜索 / 排序 / 懒加载 / 预览弹层 / 分级与收录徽标
    V2HomeSections.tsx  最近更新存档、六个抽屉、统计、关于、发光网格
    V2PracticeThinking.tsx     整理方法四步
    V2PracticeWorks.tsx        叠放精选卡片
    V2Header.tsx / V2Footer.tsx / V2FloatingActions.tsx / V2ScrollIndicator.tsx
    V2Primitives.tsx           滚动显现、分段控件、滚动数字、品牌标记
    v2.css / V2Practice.css / HeroField.css / gallery.css   设计令牌与样式（沿用 linjun-blog）
data/sites.json      223 条站点数据
public/thumbs/       223 张首页截图（960×600）与小档 s/（480×300）
public/linjun-atlas.csv、public/og-card.jpg
docs/archive-2026-12-26.md   最近更新 31 个网站存档清单
scripts/             capture-atlas.cjs、serve.mjs、publish-gh-pages.sh
```
