"use client";

import { CheckCircle2, Copy, Lightbulb, Sparkles, Wand2 } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { OptimizeResponse } from "@/lib/schemas";

type Objective = "clarity" | "conversion" | "engineering" | "analysis";
type Tone = "professional" | "friendly" | "concise";
type OutputFormat = "structured" | "markdown" | "plain";

const objectiveOptions: Array<{ value: Objective; label: string }> = [
  { value: "clarity", label: "清晰表达" },
  { value: "conversion", label: "转化导向" },
  { value: "engineering", label: "技术工程" },
  { value: "analysis", label: "分析任务" },
];

const toneOptions: Array<{ value: Tone; label: string }> = [
  { value: "professional", label: "专业" },
  { value: "friendly", label: "友好" },
  { value: "concise", label: "简洁" },
];

const formatOptions: Array<{ value: OutputFormat; label: string }> = [
  { value: "structured", label: "结构化" },
  { value: "markdown", label: "Markdown" },
  { value: "plain", label: "纯文本" },
];

export default function Home() {
  const [rawPrompt, setRawPrompt] = useState("");
  const [scenario, setScenario] = useState("前端研发与需求沟通");
  const [objective, setObjective] = useState<Objective>("engineering");
  const [tone, setTone] = useState<Tone>("professional");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("structured");

  const [result, setResult] = useState<OptimizeResponse | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const canSubmit = useMemo(() => rawPrompt.trim().length >= 5, [rawPrompt]);
  const optimizedPrompt = result?.optimizedPrompt?.trim() || "";
  const optimizedPromptLength = optimizedPrompt.length;

  async function handleOptimize() {
    if (!canSubmit) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawPrompt,
          objective,
          tone,
          outputFormat,
          scenario,
          stream: false,
        }),
      });

      const data = (await response.json()) as OptimizeResponse | { error: string };

      if (!response.ok || "error" in data) {
        setError("error" in data ? data.error : "请求失败");
        return;
      }

      setResult(data);
    } catch {
      setError("网络异常，请稍后重试。");
    } finally {
      setIsLoading(false);
    }
  }

  async function copyOptimizedPrompt() {
    if (!result?.optimizedPrompt) return;
    await navigator.clipboard.writeText(result.optimizedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_12%_8%,#ffe8d8_0%,#f8f6ef_38%,#eaf0fa_100%)] px-4 py-8 sm:px-8 text-zinc-900">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        {/* 页头：标题与基础介绍 */}
        <Card className="border-zinc-300/70 bg-white/80 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-semibold">Next.js + DeepSeek API</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
                Prompt 优化助手
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">
                面向业务场景的 Prompt 改写工具，提供深度优化建议，让你的 AI 提示词更专业。
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-1.5 text-xs text-white shadow-lg">
              <Sparkles className="h-4 w-4 text-amber-400" />
              AI 工程化实践项目
            </div>
          </div>
        </Card>

        {/* 第一行：参数配置区 (全宽) */}
        <Card className="relative z-30 border-zinc-300/70 bg-white/85 shadow-sm">
          <div className="grid gap-6 md:grid-cols-4 items-end">
            <div className="md:col-span-1">
              <label className="mb-2 block text-sm font-semibold text-zinc-700">业务场景</label>
              <Input
                value={scenario}
                onChange={(e) => setScenario(e.target.value)}
                placeholder="例如: 管理后台需求评审"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-zinc-700">优化目标</label>
              <Select
                value={objective}
                onChange={(e) => setObjective(e.target.value as Objective)}
              >
                {objectiveOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-zinc-700">语气风格</label>
              <Select value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
                {toneOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-zinc-700">输出格式</label>
              <Select
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as OutputFormat)}
              >
                {formatOptions.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </Card>

        {/* 第二行：核心对比区 */}
        <div className="grid gap-6 lg:grid-cols-2 lg:items-stretch">
          {/* 左侧：输入面板 */}
          <Card className="flex flex-col space-y-4 border-zinc-300/70 bg-white/85">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-800 flex items-center gap-2">
                 <span className="w-1.5 h-4 bg-zinc-400 rounded-full"></span>
                 原始 Prompt
              </h2>
              <span className="text-xs text-zinc-500 font-mono">{rawPrompt.trim().length} chars</span>
            </div>
            
            <div className="flex-1 min-h-[300px] relative">
              <Textarea
                value={rawPrompt}
                onChange={(e) => setRawPrompt(e.target.value)}
                placeholder="输入你当前的 Prompt，建议包含：角色、任务详情、约束条件..."
                className="w-full h-full min-h-[300px] resize-none pb-12"
              />
              <div className="absolute bottom-3 right-3 text-[10px] text-zinc-400">
                Shift + Enter 换行
              </div>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <Button 
                onClick={handleOptimize} 
                disabled={!canSubmit || isLoading}
                className="px-8 shadow-md hover:translate-y-[-1px] transition-transform active:translate-y-[0]"
              >
                {isLoading ? "正在深度重写..." : "深度重写优化"}
              </Button>
              <p className="text-xs text-zinc-500">建议输入至少 30+ 字符以获得更佳效果</p>
            </div>

            {error ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 animate-in fade-in slide-in-from-top-1">
                {error}
              </p>
            ) : null}
          </Card>

          {/* 右侧：展示面板 */}
          <Card className="flex flex-col space-y-4 border-zinc-800/80 bg-zinc-950 text-zinc-100 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                  <Wand2 className="h-4 w-4 text-zinc-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-zinc-100">优化后 Prompt</h2>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">Ready for production</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyOptimizedPrompt}
                disabled={!result}
                className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 hover:text-white"
              >
                {copied ? (
                  <><CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-emerald-500" /> 已复制</>
                ) : (
                  <><Copy className="mr-1.5 h-3.5 w-3.5" /> 复制</>
                )}
              </Button>
            </div>

            <div className="flex-1 min-h-[300px] relative group">
              <div className="absolute top-2 right-4 text-[10px] font-mono text-zinc-600 group-hover:text-zinc-500 transition-colors">
                {optimizedPromptLength} chars
              </div>
              <pre className="prompt-scroll w-full h-full min-h-[300px] max-h-[500px] overflow-auto rounded-lg border border-zinc-900 bg-black/50 p-5 font-mono text-sm leading-7 whitespace-pre-wrap break-words text-zinc-200">
                {optimizedPrompt || (
                  <span className="text-zinc-600 italic">等待优化任务执行完毕...</span>
                )}
              </pre>
            </div>

            <div className="pt-2 text-[11px] text-zinc-500 italic flex items-center gap-1.5">
              <Lightbulb className="h-3 w-3 text-amber-500/50" />
              提示：此结果已适配主流大语言模型，建议在新会话中使用。
            </div>
          </Card>
        </div>

        {/* 第三代：分析与建议区 (并排) */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4 border-zinc-300/70 bg-white/85 shadow-sm">
            <h2 className="text-base font-bold text-zinc-800">优化逻辑拆解</h2>
            <ul className="grid gap-3">
              {(result?.reasoning || ["模型将解释为何进行特定修改..."]).map((item, index) => (
                <li key={`${item}-${index}`} className="flex gap-3 text-sm text-zinc-600 leading-relaxed group">
                  <div className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-zinc-100 flex items-center justify-center text-[10px] font-bold text-zinc-400 group-hover:bg-zinc-900 group-hover:text-white transition-colors">
                    {index + 1}
                  </div>
                  <p className="pt-0.5">{item}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-4 border-zinc-300/70 bg-white/85 shadow-sm">
            <h2 className="text-base font-bold text-zinc-800">使用与复用建议</h2>
            <div className="grid gap-3">
              {(result?.quickTips || ["模型将提供在该场景下的最佳实践..."]).map((item, index) => (
                <div
                  key={`${item}-${index}`}
                  className="flex items-start gap-3 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3.5 text-sm text-zinc-700 leading-relaxed hover:border-zinc-300 transition-colors"
                >
                  <div className="mt-0.5 p-1 rounded-md bg-white shadow-sm">
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                  </div>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* 底部备注 */}
        <div className="flex items-center justify-center gap-3 text-xs text-zinc-400 py-4">
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600/60" />
          <span>支持 DeepSeek-V3 / GPT-4o / Claude-3.5 等主流模型深度优化</span>
        </div>
      </div>
    </div>
  );
}
