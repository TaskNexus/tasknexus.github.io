# 插件开发快速上手

TaskNexus 宿主基于纯 Rust `engine-rs` 构建，支持以独立进程 **`http_worker`（默认推荐）** 或沙箱模块 **`wasm`** 两种方式开发插件，并可选搭配基于 `@tasknexus/plugin-sdk`（`v2.19.0`）的 React 前端扩展界面。

## 运行时选型对比

| 维度 | `http_worker`（默认） | `wasm` |
| :--- | :--- | :--- |
| **运行形态** | 独立 Axum HTTP 子进程（编译为 Linux ELF 二进制） | 宿主内嵌 `wasmi` 轻量沙箱模块（`.wasm`） |
| **典型场景** | 需完整 REST/SSE/WS 路由、外部 API 集成、连接数据库、长连接或托管伴生服务的插件 | 轻量纯计算、协议转换、钩子校验或小型服务函数 |
| **宿主交互** | 通过 `tasknexus-plugin-sdk` 调用 `/_internal/host/*` | 通过宿主导出的 Wasm 宿主函数或 `/_internal/host/wasm/*` 调用 |

## 第一步：使用官方脚手架生成插件工程

在 `TaskNexus/TaskNexus` 仓库根目录执行 `ops/plugins/new_plugin.py`：

```bash
# 生成带前端页面的标准 Rust HTTP Worker 插件
python ops/plugins/new_plugin.py \
  --id demo_tool \
  --name "示例工具插件" \
  --runtime http_worker \
  --with-frontend

# 或生成轻量 Wasm 插件
python ops/plugins/new_plugin.py \
  --id demo_wasm \
  --name "示例 Wasm 插件" \
  --runtime wasm
```

常用参数说明：

- `--id`：插件唯一标识（小写字母、数字、下划线或短横线）
- `--name`：插件展示名称
- `--runtime`：`http_worker`（默认）或 `wasm`
- `--with-frontend`：一并初始化 React + Vite + `@tasknexus/vite-plugin` 前端工程
- `--requires-host-db`：声明插件后端需要访问宿主 PostgreSQL 数据库连接串
- `--output-dir`：自定义输出目录路径

## 第二步：标准插件目录结构

```text
tasknexus-plugin-demo-tool/
├── plugin.json               # 插件清单（能力、路由、权限、依赖、组件与触发器声明）
├── backend/                  # Rust Worker（Cargo.toml + src/main.rs / handlers / service / models）
│   ├── Cargo.toml
│   └── src/
├── frontend/                 # 可选前端工程（React 19 + @tasknexus/plugin-sdk + @tasknexus/vite-plugin）
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
└── README.md
```

::: tip 模块化拆分建议
新建插件后端建议从一开始就采用多模块目录结构（例如 `handlers.rs`、`service.rs`、`models.rs`、`repo.rs`），避免将路由、模型、外部客户端与业务逻辑全部堆叠到 `main.rs` 或 `lib.rs` 中。
:::

## 第三步：交叉编译与打包 `.tnpkg`

使用官方打包工具交叉编译目标平台产物（Linux ELF Worker 或 `.wasm`）并生成 `.tnpkg` 归档包与校验清单：

```bash
# 1. 构建 Linux 发布版 Rust Worker 二进制
python ops/plugins/build_rust_workers.py ./tasknexus-plugin-demo-tool --release

# 2. 构建前端并打包 .tnpkg（默认输出至 dist/）
python ops/plugins/build_plugin.py ./tasknexus-plugin-demo-tool
```

也可以一步完成 Rust 编译、单测与打包：

```bash
python ops/plugins/build_plugin.py ./tasknexus-plugin-demo-tool \
  --build-rust \
  --rust-target linux \
  --run-rust-tests
```

生成的 `tasknexus-plugin-demo-tool-<version>.tnpkg` 可直接在 TaskNexus 控制台 **插件管理 → 离线上传** 热安装验证，或发布至 GitHub Releases 并登记到插件注册中心 `registry.json`。

## 下一步

- [清单规范与 Rust 宿主契约](/plugin-dev/manifest-and-backend) — 详解 `plugin.json`、`tasknexus-plugin-sdk` 与托管伴生服务
- [前端 SDK 与扩展点规范](/plugin-dev/frontend-sdk) — 掌握 `@tasknexus/plugin-sdk`、工作流触发器 UI 与字体规范
- [插件依赖与准入治理](/plugin-dev/dependencies-and-governance) — 了解 SemVer 强/可选依赖图与开源宿主边界红线
