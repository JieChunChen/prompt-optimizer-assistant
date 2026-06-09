import { NextResponse } from "next/server";

import { buildSystemInstruction, buildUserInstruction } from "@/lib/prompt-template";
import {
  optimizeRequestSchema,
  optimizeResponseSchema,
  type OptimizeResponse,
} from "@/lib/schemas";

class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type DeepSeekResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
  error?: {
    message?: string;
  };
};

async function callDeepSeekChatCompletion(
  apiKey: string,
  baseUrl: string,
  system: string,
  prompt: string,
) {
  const endpoint = `${baseUrl.replace(/\/$/, "")}/chat/completions`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      temperature: 0.4,
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
  });

  const data = (await response.json()) as DeepSeekResponse;

  if (!response.ok) {
    const errorMessage = data?.error?.message || `上游请求失败: ${response.status}`;
    throw new ApiError(response.status, errorMessage);
  }

  const content = data?.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new ApiError(502, "模型返回为空，请重试");
  }

  return content;
}

function parseJsonResponse(text: string): OptimizeResponse {
  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned) as unknown;
  return optimizeResponseSchema.parse(parsed);
}

export async function POST(request: Request) {
  try {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    const baseUrl = process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1";

    if (!apiKey) {
      return NextResponse.json(
        { error: "缺少 DEEPSEEK_API_KEY 环境变量" },
        { status: 500 },
      );
    }

    const body = await request.json();
    const payload = optimizeRequestSchema.parse(body);

    const system = buildSystemInstruction(payload);
    const prompt = buildUserInstruction(payload.rawPrompt);

    if (payload.stream) {
      return NextResponse.json(
        { error: "当前版本暂未开启流式输出，请将 stream 设为 false" },
        { status: 400 },
      );
    }

    const content = await callDeepSeekChatCompletion(apiKey, baseUrl, system, prompt);

    try {
      const data = parseJsonResponse(content);
      return NextResponse.json(data);
    } catch {
      const fallback: OptimizeResponse = {
        optimizedPrompt: content,
        reasoning: ["模型未按 JSON 输出，已返回原始结果作为兜底。"],
        quickTips: ["建议重试一次，或开启更明确的输入约束。"],
      };
      return NextResponse.json(fallback);
    }
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }

    const message = error instanceof Error ? error.message : "请求处理失败";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
