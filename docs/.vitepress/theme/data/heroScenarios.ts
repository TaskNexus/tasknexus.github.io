export interface PreviewNode {
  id: string;
  title: string;
  subtitle: string;
  refKey: string;
  duration: string;
  status: 'success' | 'active' | 'approval';
  iconLight?: string;
  iconDark?: string;
  badgeIcon?: 'approval';
}

export interface PreviewScenario {
  id: string;
  label: string;
  totalDuration: string;
  triggerLabel: string;
  expression: string;
  trigger: PreviewNode;
  parallelTop: PreviewNode;
  parallelBottom: PreviewNode;
  gate: PreviewNode;
  finish: PreviewNode;
}

export const HERO_SCENARIOS: PreviewScenario[] = [
  {
    id: 'cicd',
    label: 'CI/CD 全链路发布',
    totalDuration: '12.4s',
    triggerLabel: 'GitHub Push · main',
    expression: '${nodes.build_image.outputs.image_digest}',
    trigger: {
      id: 'trigger',
      title: 'GitHub 触发',
      subtitle: 'Push · main 分支',
      refKey: 'gh_push',
      duration: '0.1s',
      status: 'success',
      iconLight: '/icons/plugins/github.svg',
      iconDark: '/icons/plugins/github-dark.svg',
    },
    parallelTop: {
      id: 'build',
      title: '构建并推镜像',
      subtitle: '镜像中心 · ACR',
      refKey: 'build_image',
      duration: '8.2s',
      status: 'success',
      iconLight: '/icons/plugins/container_registry.svg',
      iconDark: '/icons/plugins/container_registry-dark.svg',
    },
    parallelBottom: {
      id: 'review',
      title: 'AI 变更评审',
      subtitle: 'TaskNexus AI',
      refKey: 'ai_review',
      duration: '4.6s',
      status: 'success',
      iconLight: '/icons/plugins/ai.svg',
      iconDark: '/icons/plugins/ai-dark.svg',
    },
    gate: {
      id: 'gate',
      title: '人工确认卡点',
      subtitle: '飞书 Card 直批',
      refKey: 'prod_gate',
      duration: '已放行',
      status: 'approval',
      badgeIcon: 'approval',
    },
    finish: {
      id: 'deploy',
      title: 'K8s 滚动发布',
      subtitle: 'engine-rs 就绪',
      refKey: 'k8s_rollout',
      duration: '3.9s',
      status: 'active',
      iconLight: '/icons/plugins/k8s.svg',
      iconDark: '/icons/plugins/k8s-dark.svg',
    },
  },
  {
    id: 'aiops',
    label: 'AI 协同排障',
    totalDuration: '6.8s',
    triggerLabel: 'MCP 调用 · PAT 鉴权',
    expression: '${nodes.sql_check.outputs.row_count > 0}',
    trigger: {
      id: 'trigger',
      title: '飞书告警触发',
      subtitle: '长连接网关接入',
      refKey: 'alert_in',
      duration: '0.1s',
      status: 'success',
      iconLight: '/icons/plugins/feishu.svg',
      iconDark: '/icons/plugins/feishu-dark.svg',
    },
    parallelTop: {
      id: 'logs',
      title: 'Pod 实时日志',
      subtitle: 'K8s · SSE 采集',
      refKey: 'pod_logs',
      duration: '2.1s',
      status: 'success',
      iconLight: '/icons/plugins/k8s.svg',
      iconDark: '/icons/plugins/k8s-dark.svg',
    },
    parallelBottom: {
      id: 'sql',
      title: '只读 SQL 核查',
      subtitle: 'MySQL 授权隔离',
      refKey: 'sql_check',
      duration: '1.4s',
      status: 'success',
      iconLight: '/icons/plugins/mysql.svg',
      iconDark: '/icons/plugins/mysql-dark.svg',
    },
    gate: {
      id: 'ai_diag',
      title: 'AI 根因诊断',
      subtitle: 'RAG 知识库归因',
      refKey: 'ai_root',
      duration: '3.1s',
      status: 'success',
      iconLight: '/icons/plugins/knowledge.svg',
      iconDark: '/icons/plugins/knowledge-dark.svg',
    },
    finish: {
      id: 'notify',
      title: '推送诊断卡片',
      subtitle: '飞书群 + 回滚',
      refKey: 'lark_card',
      duration: '0.3s',
      status: 'active',
      iconLight: '/icons/plugins/feishu.svg',
      iconDark: '/icons/plugins/feishu-dark.svg',
    },
  },
  {
    id: 'release',
    label: '多端构建分发',
    totalDuration: '19.2s',
    triggerLabel: 'GitLab Tag · v2.4.0',
    expression: '${nodes.cos_upload.outputs.presigned_url}',
    trigger: {
      id: 'trigger',
      title: 'GitLab Tag',
      subtitle: '公网隧道中继',
      refKey: 'tag_event',
      duration: '0.1s',
      status: 'success',
      iconLight: '/icons/plugins/gitlab.svg',
      iconDark: '/icons/plugins/gitlab-dark.svg',
    },
    parallelTop: {
      id: 'agent_build',
      title: 'Agent 沙箱构建',
      subtitle: '共享裸仓缓存',
      refKey: 'agent_pkg',
      duration: '14.5s',
      status: 'success',
      iconLight: '/icons/plugins/file_center.svg',
      iconDark: '/icons/plugins/file_center-dark.svg',
    },
    parallelBottom: {
      id: 'changelog',
      title: 'AI 变更摘要',
      subtitle: 'Codex 自动归档',
      refKey: 'ai_notes',
      duration: '3.8s',
      status: 'success',
      iconLight: '/icons/plugins/ai_codex.svg',
      iconDark: '/icons/plugins/ai_codex-dark.svg',
    },
    gate: {
      id: 'cos',
      title: 'COS 分片上传',
      subtitle: '自动预热 CDN',
      refKey: 'cos_upload',
      duration: '3.2s',
      status: 'success',
      iconLight: '/icons/plugins/tencent_cos.svg',
      iconDark: '/icons/plugins/tencent_cos-dark.svg',
    },
    finish: {
      id: 'share',
      title: '推送下载卡片',
      subtitle: '飞书群同步',
      refKey: 'notify_all',
      duration: '0.4s',
      status: 'active',
      iconLight: '/icons/plugins/feishu.svg',
      iconDark: '/icons/plugins/feishu-dark.svg',
    },
  },
];
