# <h4 align="right"><strong>简体中文 | </strong><a href="README_EN.md">English</a></h4>

<h1 align="center">Szoxidy Websites</h1>
<p align="center"><strong>简洁轻量的个人起始页与常用网站导航</strong></p>

<p align="center">
  <a href="https://www.szoxidy.com/websites/">在线访问</a> ·
  <a href="https://www.szoxidy.com/">个人主页</a> ·
  <a href="https://blog.szoxidy.com/">博客</a>
</p>

---

## 预览

![浅色模式预览](.github/previews/light-mode.webp)

![深色模式预览](.github/previews/dark-mode.webp)

---

## 功能特性

- **多引擎快捷搜索**：默认 Bing，支持在搜索框输入引擎关键词（如 `google`、`deepseek`、`github`、`bilibili` 等）后按 `Tab` 快速切换目标，支持 `Shift+Tab` 反向切换、`Esc` / 点击空白处关闭面板，保留右侧可点击搜索按钮；支持网址、IP 识别直跳与本地路径安全拦截。
- **双色主题**：浅色 / 深色模式支持跟随系统与手动切换，图标与面板状态完整适配。
- **实时时钟**：基于浏览器原生 `Intl.DateTimeFormat` 显示北京时间，精确到秒。
- **常用书签网格**：精选日常高频入口（AI、开发、云托管、社交与工具），图标与光标资源（`.cur`）全部本地托管，无外部渲染阻塞。
- **双端适配**：桌面与移动端响应式布局，无外部运行时依赖。

---

## 技术栈

- **框架**：Vue 3（Composition API）+ TypeScript
- **构建**：Vite 8 + SCSS + `vite-svg-loader`
- **包管理**：pnpm

---

## 本地开发与构建

需要 Node.js 20+ 与 pnpm：

```bash
git clone https://github.com/szoxidy/websites.git
cd websites
pnpm install --frozen-lockfile
pnpm dev      # 本地预览
pnpm test     # 运行搜索与地址识别单测
pnpm build    # vue-tsc 类型检查 + 生产构建
```

---

## 说明

- 在线地址：[https://www.szoxidy.com/websites/](https://www.szoxidy.com/websites/)
- 联系邮箱：[szoxidy@gmail.com](mailto:szoxidy@gmail.com)

> 本项目为个人学习与日常使用版本，已获原作者同意，不用于商业用途或二次分发。
