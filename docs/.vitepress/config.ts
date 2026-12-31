import { withMermaid } from 'vitepress-plugin-mermaid';

export default withMermaid({
  lang: 'zh-CN',
  title: 'TaskNexus',
  titleTemplate: ':title · TaskNexus 文档',
  description: '基于纯 Rust 宿主引擎（engine-rs）、NATS JetStream、PostgreSQL 与 React 19 构建的开源自动化工作流编排与插件化研发协同平台',
  cleanUrls: true,
  lastUpdated: true,
  appearance: true,

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#0033ff' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'TaskNexus · 开源自动化工作流与插件化研发协同平台' }],
    [
      'meta',
      {
        property: 'og:description',
        content: '纯 Rust 持久化 DAG 引擎、原生 Streamable HTTP MCP 服务端、跨平台客户端执行 Agent 与热重载插件生态。',
      },
    ],
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'TaskNexus',

    nav: [
      { text: '指南', link: '/guide/introduction', activeMatch: '^/guide/' },
      { text: '部署运维', link: '/deployment/docker-compose', activeMatch: '^/deployment/' },
      { text: '插件生态', link: '/plugins/overview', activeMatch: '^/plugins/' },
      { text: '插件开发', link: '/plugin-dev/quickstart', activeMatch: '^/plugin-dev/' },
      { text: 'MCP 与参考', link: '/reference/mcp', activeMatch: '^/reference/' },
      {
        text: '仓库',
        items: [
          { text: 'TaskNexus 组织主页', link: 'https://github.com/TaskNexus' },
          { text: '官方公开插件源', link: 'https://github.com/TaskNexus/tasknexus-plugin-registry' },
          { text: '客户端执行 Agent', link: 'https://github.com/TaskNexus/tasknexus-client-agent' },
          { text: '组织仓库全景', link: '/reference/repositories' },
        ],
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '开始使用',
          items: [
            { text: '什么是 TaskNexus', link: '/guide/introduction' },
            { text: '5 分钟快速开始', link: '/guide/quickstart' },
            { text: '系统架构总览', link: '/guide/architecture' },
          ],
        },
        {
          text: '核心引擎与执行',
          items: [
            { text: '工作流编排与表达式引擎', link: '/guide/workflow-engine' },
            { text: '跨平台客户端执行 Agent', link: '/guide/client-agent' },
          ],
        },
      ],
      '/deployment/': [
        {
          text: '部署与生产运维',
          items: [
            { text: 'Docker Compose 部署', link: '/deployment/docker-compose' },
            { text: 'Kubernetes 部署指南', link: '/deployment/kubernetes' },
            { text: '镜像构建与运维参考', link: '/deployment/operations' },
          ],
        },
      ],
      '/plugins/': [
        {
          text: '官方开源插件生态',
          items: [
            { text: '插件市场与官方源接入', link: '/plugins/overview' },
            { text: 'AI 助手与多厂商 CLI 生态', link: '/plugins/ai-ecosystem' },
            { text: 'DevOps 与协作插件一览', link: '/plugins/devops-integrations' },
          ],
        },
      ],
      '/plugin-dev/': [
        {
          text: '扩展与插件开发',
          items: [
            { text: '插件开发快速上手', link: '/plugin-dev/quickstart' },
            { text: '清单规范与 Rust 宿主契约', link: '/plugin-dev/manifest-and-backend' },
            { text: '前端 SDK 与扩展点规范', link: '/plugin-dev/frontend-sdk' },
            { text: '插件依赖与准入治理', link: '/plugin-dev/dependencies-and-governance' },
          ],
        },
      ],
      '/reference/': [
        {
          text: 'AI 协议与社区参考',
          items: [
            { text: '原生 Streamable HTTP MCP', link: '/reference/mcp' },
            { text: '组织仓库全景与贡献指南', link: '/reference/repositories' },
          ],
        },
      ],
    },

    socialLinks: [{ icon: 'github', link: 'https://github.com/TaskNexus' }],

    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清除查询',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关文档',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },

    outline: {
      level: [2, 3],
      label: '本页目录',
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },

    lastUpdated: {
      text: '最后更新于',
    },

    darkModeSwitchLabel: '外观主题',
    lightModeSwitchTitle: '切换至浅色模式',
    darkModeSwitchTitle: '切换至深色模式',
    sidebarMenuLabel: '文档导航',
    returnToTopLabel: '返回顶部',

    footer: {
      message: '基于 MIT 协议开源发布 · 纯 Rust 宿主引擎 + 热重载插件生态',
      copyright: 'Copyright © 2026 TaskNexus Organization',
    },
  },

  mermaid: {
    theme: 'base',
    flowchart: {
      htmlLabels: true,
      padding: 16,
      nodeSpacing: 36,
      rankSpacing: 48,
    },
    themeVariables: {
      primaryColor: '#e9f0ff',
      primaryTextColor: '#101828',
      primaryBorderColor: '#3072ff',
      lineColor: '#676f83',
      secondaryColor: '#f2f4f7',
      tertiaryColor: '#ffffff',
      fontFamily: 'Google Sans Flex, Microsoft YaHei UI, sans-serif',
      fontSize: '13px',
    },
  },
});
