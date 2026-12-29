# websites（个人导航子站）

本文件只记录本仓库特有规则；通用协作、Git 与安全纪律遵循全局指令。

## 定位与入口

- 技术栈：Vue 3 + TypeScript + Sass + Vite（pnpm，锁文件只保留 `pnpm-lock.yaml`）。
- 线上入口：`https://www.szoxidy.com/websites/`（挂在主站子路径下，不独占独立主域名）。
  - 海外线：独立 Vercel 项目 `szoxidy-websites`（`szoxidy-websites.vercel.app`），由主站 `szoxidy-s23.moe/vercel.json` 做 `/websites → /websites/` 308 跳转与 `/websites/:path*` rewrite。
  - 国内线：腾讯云 1Panel 静态子目录 `/opt/1panel/www/sites/www.szoxidy.com/index/websites/`。

| 模块 | 入口 |
| --- | --- |
| 应用与子路径构建配置 | `src/App.vue`、`vite.config.ts`（`base: './'`） |
| 书签网格、搜索与时钟 | `src/components/BookmarkGrid.vue`、`SearchBar.vue`（Tab 多引擎切换 + 右侧可点击搜索按钮）、`CurrentTime.vue`、`ThemeToggle.vue`、`Logo.vue` |
| 搜索 / 主题 / 预加载逻辑 | `src/composables/useSearch.ts`、`useThemeSwitch.ts`、`useAssetPreloader.ts`、`tests/search.test.mjs` |
| 样式与本地静态资源 | `src/styles/main.scss`、`theme.scss`、`color.scss`、`font.scss`、`cursor.scss`（`.cur` 光标与图标全本地托管） |

## 常用命令

```bash
pnpm run dev           # 本地开发
pnpm test              # 搜索与地址识别单测（tests/search.test.mjs）
pnpm exec vue-tsc -b   # 类型检查
pnpm run build         # 生产构建（vue-tsc -b && vite build）
pnpm run preview       # 预览 dist/
```

## 关键契约与部署边界

- **保持相对资源路径**：`vite.config.ts` 必须保持 `base: './'`，确保同一份 `dist/` 既能在 `szoxidy-websites.vercel.app/` 根路径运行，也能在 `www.szoxidy.com/websites/` 子路径下正确加载 JS/CSS/图片，不得改成绝对根路径 `/assets/`。
- **双线验证分开确认**：`git push` 到 `main` 后仅触发海外 Vercel 构建；国内 1Panel 统一使用 `E:/Project/s23-maintenance/szoxidy-deploy.py websites` 同步至 `/opt/1panel/www/sites/www.szoxidy.com/index/websites/`（严禁影响 `/websites/courseware/`），两边分别验证 `HTTP 200` 与资源加载。
- 涉及样式或主题改动时，同时核对亮/暗模式与桌面/手机视口，避免在 `main.scss` 与组件 `<style>` 中重复定义同一选择器。
