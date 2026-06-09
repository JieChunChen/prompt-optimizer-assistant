import type { OptimizeRequest } from "@/lib/schemas";

// 生成AI 提示词，后端调用
const OBJECTIVE_MAP: Record<OptimizeRequest["objective"], string> = {
  clarity: "提升表达清晰度与指令完整性",
  conversion: "提升营销转化与行动号召效果",
  engineering: "提升技术问题描述质量与可执行性",
  analysis: "提升分析任务的结构化与可验证性",
};

const TONE_MAP: Record<OptimizeRequest["tone"], string> = {
  professional: "专业、严谨",
  friendly: "友好、自然",
  concise: "简洁、直达重点",
};

const FORMAT_MAP: Record<OptimizeRequest["outputFormat"], string> = {
  structured: "分段结构化",
  markdown: "Markdown 格式",
  plain: "纯文本",
};

export function buildSystemInstruction(payload: OptimizeRequest) {
  return [
    "你是一名资深 Prompt 工程师。",
    "你的任务是把用户提供的原始 Prompt 改写为更高质量、可复用、可执行的版本。",
    `优化目标: ${OBJECTIVE_MAP[payload.objective]}`,
    `语气风格: ${TONE_MAP[payload.tone]}`,
    `输出格式: ${FORMAT_MAP[payload.outputFormat]}`,
    `业务场景: ${payload.scenario || "通用场景"}`,
    "请严格返回 JSON，字段包含: optimizedPrompt(字符串), reasoning(字符串数组), quickTips(字符串数组)。",
    "reasoning 至少 3 条，quickTips 至少 3 条。",
    "不要输出 JSON 以外的内容。",
  ].join("\n");
}

export function buildUserInstruction(rawPrompt: string) {
  return `原始 Prompt:\n${rawPrompt}`;
}
