# AI Browser Agent MVP

这是一个基于 React、TypeScript、Vite 和 Chrome Manifest V3 的最小可运行浏览器扩展。它提供一个原生 Side Panel，用于读取当前网页上下文并展示一个简化的 MVP 演示界面。

## 功能概览

- 点击扩展图标可打开原生 Side Panel
- 读取当前标签页标题、URL、选中文字和页面正文预览
- 支持重新读取页面上下文
- 提供一个本地演示任务入口，展示执行日志和结果

## 安装

```bash
pnpm install
```

## 开发或构建

```bash
pnpm build
```

## 加载扩展

1. 打开 chrome://extensions
2. 开启“开发者模式”
3. 点击“加载已解压的扩展程序”
4. 选择项目根目录下的 dist 目录
5. 打开一个普通 HTTP 或 HTTPS 页面
6. 点击扩展图标打开 Side Panel

## 手动验收

- 侧边栏可以正常打开
- 当前页面标题和 URL 可以显示
- 选中网页文字后点击“重新读取页面”，选中文字能够显示
- 输入任务并点击“运行演示”，可以看到执行日志和结果
- 在 chrome://extensions 页面打开侧边栏时，界面能够显示友好错误，而不是崩溃
