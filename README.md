# Prompt 优化助手

> 一个基于 **Next.js 16 + DeepSeek API** 的 AI Prompt 优化工具，支持多维度目标化优化、优化说明展示与一键复制。

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)
![DeepSeek](https://img.shields.io/badge/DeepSeek-API-6366f1)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 功能特性

- **目标化优化** — 支持「清晰表达 / 转化导向 / 技术工程 / 分析任务」四种优化目标
- **语气风格控制** — 专业、友好、简洁三档可选，适配不同使用场景
- **输出格式选择** — 结构化、Markdown、纯文本三种格式
- **业务场景输入** — 自定义场景描述，让模型更精准地定向优化
- **优化说明 + 快速建议** — 返回 reasoning（优化原因）与 quickTips（可落地建议），不只给结果
- **一键复制** — 优化结果支持一键复制到剪贴板
- **Zod 全链路校验** — 前后端统一 schema，避免脏数据进入模型调用

---

## 技术栈

| 分类     | 技术                               |
| -------- | ---------------------------------- |
| 框架     | Next.js 16 (App Router) + React 19 |
| 语言     | TypeScript 5                       |
| 样式     | Tailwind CSS 4 + shadcn 风格组件   |
| AI 接入  | DeepSeek API（OpenAI 兼容格式）    |
| 参数校验 | Zod 4                              |
| 图标     | Lucide React                       |
| 部署     | Vercel                             |

---

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/your-username/prompt-optimizer-assistant.git
cd prompt-optimizer-assistant
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

在项目根目录新建 `.env.local`，填入以下内容：

```bash
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1   # 可选，默认为此值
```

> 获取 DeepSeek API Key：[platform.deepseek.com](https://platform.deepseek.com)

### 4. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 即可使用。

---

## 项目结构

```text
src/
├── app/
│   ├── page.tsx                   # 主界面（输入表单 + 结果展示）
│   ├── layout.tsx                 # 根布局
│   ├── globals.css
│   └── api/
│       └── optimize/
│           └── route.ts           # POST /api/optimize — Prompt 优化接口
├── components/
│   └── ui/                        # shadcn 风格基础组件（Button / Card / Input / Select / Textarea）
└── lib/
    ├── prompt-template.ts         # 系统提示词构建策略（objective / tone / format / scenario）
    ├── schemas.ts                 # Zod 请求与响应 schema（前后端共享）
    └── utils.ts                   # 样式工具函数（cn）
```

---

## API 文档

### `POST /api/optimize`

**Request Body**

```json
{
  "rawPrompt": "帮我写一个更容易成交的私信文案",
  "objective": "conversion",
  "tone": "friendly",
  "outputFormat": "structured",
  "scenario": "跨境电商客服",
  "stream": false
}
```

| 字段           | 类型                                               | 必填 | 说明                                      |
| -------------- | -------------------------------------------------- | ---- | ----------------------------------------- |
| `rawPrompt`    | `string`                                           | ✅   | 原始 Prompt，最少 5 个字符                |
| `objective`    | `clarity \| conversion \| engineering \| analysis` | ✅   | 优化目标                                  |
| `tone`         | `professional \| friendly \| concise`              | ✅   | 语气风格                                  |
| `outputFormat` | `structured \| markdown \| plain`                  | ✅   | 输出格式                                  |
| `scenario`     | `string`                                           | ❌   | 业务场景描述，最多 120 字，默认"通用场景" |
| `stream`       | `boolean`                                          | ❌   | 是否流式响应，当前版本请传 `false`        |

**Response**

```json
{
  "optimizedPrompt": "你是一位专业的跨境电商客服顾问...",
  "reasoning": [
    "原始 Prompt 缺乏角色定义，添加角色背景可提升模型代入感",
    "增加「转化目标」明确指令，引导模型生成行动号召语句",
    "补充场景约束（跨境电商），使输出更具针对性"
  ],
  "quickTips": [
    "在 Prompt 开头声明角色，效果通常优于直接描述任务",
    "加入「用户痛点」描述可显著提升文案转化率",
    "结尾附上 CTA（行动号召）是高转化文案的标配"
  ]
}
```

---

## 部署到 Vercel

1. 将代码推送到 GitHub
2. 在 [Vercel](https://vercel.com) 导入该仓库
3. 在 **Project Settings → Environment Variables** 中添加：
   - `DEEPSEEK_API_KEY`
   - `DEEPSEEK_BASE_URL`（可选）
4. 点击 **Deploy** 完成部署

---

## 核心实现说明

### Prompt 模板策略

`src/lib/prompt-template.ts` 中通过参数映射表将用户选择的 `objective / tone / outputFormat / scenario` 拼接为结构化的 System Instruction，再附加原始 Prompt 作为 User Message，实现「参数驱动的提示词构建」：

```
优化目标: 提升营销转化与行动号召效果
语气风格: 友好、自然
输出格式: 分段结构化
业务场景: 跨境电商客服
```

### Zod 全链路校验

`src/lib/schemas.ts` 同时定义请求与响应的 Zod schema，Route Handler 对入参做严格校验，对模型返回的 JSON 字符串解析后同样经过 `optimizeResponseSchema.parse()` 验证，防止脏数据透传到前端。

### 错误处理

- API Key 缺失 → 500 + 明确提示
- 上游 DeepSeek 请求失败 → 透传状态码与错误信息
- 模型返回空内容 → 502 兜底
- 网络异常 → 前端 catch 展示友好提示

---

## License

[MIT](LICENSE)
