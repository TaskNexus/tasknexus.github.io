# TaskNexus 官方文档站

本仓库为 [TaskNexus](https://github.com/TaskNexus) GitHub 组织的官方公开文档站点，基于 [VitePress](https://vitepress.dev/) 构建，通过 GitHub Actions 自动部署至 [https://tasknexus.github.io/](https://tasknexus.github.io/)。

## 本地开发

需要 Node.js `>=20.19.0`：

```bash
npm install
npm run docs:dev
```

## 校验与构建

```bash
npm run check
npm run docs:build
npm run docs:preview
```

## 自动发布

推送至 `main` 分支后，工作流 `.github/workflows/deploy.yml` 会自动执行校验、静态构建并发布至 GitHub Pages。

## License

[MIT License](LICENSE)
