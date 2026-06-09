import { z } from "zod";

// 定义 Prompt 优化请求的验证规则
export const optimizeRequestSchema = z.object({
  rawPrompt: z.string().min(5, "请输入至少 5 个字符"),
  objective: z.enum(["clarity", "conversion", "engineering", "analysis"]),
  tone: z.enum(["professional", "friendly", "concise"]), //语气风格（professional/friendly/concise 三选一）
  outputFormat: z.enum(["structured", "markdown", "plain"]), //输出格式（structured/markdown/plain 三选一）
  scenario: z.string().max(120).optional().default("通用场景"), // 业务场景（可选，最多120字，默认“通用场景”）
  stream: z.boolean().optional().default(false),  // 是否流式响应
});

export type OptimizeRequest = z.infer<typeof optimizeRequestSchema>;

export const optimizeResponseSchema = z.object({
  optimizedPrompt: z.string(),  // 优化后的 Prompt
  reasoning: z.array(z.string()).min(1),  // 优化原因数组（至少1条）
  quickTips: z.array(z.string()).min(1),  // 快速建议数组（至少1条）
});

export type OptimizeResponse = z.infer<typeof optimizeResponseSchema>;
