"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles } from "lucide-react";
import type { Asset } from "@/lib/types";
import { answerFleetQuestion, type FleetKpi } from "@/lib/assistant";
import { useLiveInterventionStats } from "@/lib/live-stats";
import { Panel, SectionLabel } from "./ui";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "What's the fleet OEE?",
  "Which assets are at risk?",
  "Where's the top priority intervention?",
  "How much value is at stake?",
];

export function FleetAssistant({ assets, kpi }: { assets: Asset[]; kpi: FleetKpi }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Ask me about any asset by name, or about the fleet as a whole \u2014 OEE, risk, value at stake, or the top priority action.",
    },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { recoverableValue, approvedCount } = useLiveInterventionStats(assets);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function ask(question: string) {
    const q = question.trim();
    if (!q) return;
    const effectiveKpi: FleetKpi = { ...kpi, recoverableValue, approvedCount };
    const answer = answerFleetQuestion(q, assets, effectiveKpi);
    setMessages((prev) => [...prev, { role: "user", text: q }, { role: "assistant", text: answer }]);
    setInput("");
  }

  return (
    <div>
      <SectionLabel
        index="01"
        right={<span className="font-mono text-[10.5px] text-ink-faint">Grounded in this fleet&apos;s live data</span>}
      >
        Ask The Fleet
      </SectionLabel>
      <Panel bleed className="overflow-hidden">
        <div ref={scrollRef} className="max-h-72 space-y-3 overflow-y-auto p-5">
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={
                  m.role === "user"
                    ? "max-w-[80%] rounded-md bg-amber/15 px-3.5 py-2 font-body text-[13px] leading-relaxed text-ink"
                    : "max-w-[80%] rounded-md border border-base-border bg-base-raised px-3.5 py-2 font-body text-[13px] leading-relaxed text-ink-dim"
                }
              >
                {m.role === "assistant" && (
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-teal">
                    <Sparkles className="h-3 w-3" /> Fleet Assistant
                  </div>
                )}
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 border-t border-base-hair px-5 py-3">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              className="rounded-sm border border-base-border bg-base-raised px-2.5 py-1 font-mono text-[10.5px] text-ink-faint transition-colors hover:border-amber/40 hover:text-amber"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-center gap-2 border-t border-base-hair p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='Ask about an asset, e.g. "Why is Press-01 at risk?"'
            className="flex-1 rounded-sm border border-base-border bg-base-raised px-3 py-2 font-body text-[13px] text-ink placeholder:text-ink-faint focus:border-amber/40 focus:outline-none focus:ring-1 focus:ring-amber/40"
          />
          <button
            type="submit"
            className="flex items-center gap-1.5 whitespace-nowrap rounded-sm border border-amber/40 bg-amber/10 px-3 py-2 font-mono text-[11.5px] text-amber transition-colors hover:bg-amber/20"
          >
            Ask <Send className="h-3 w-3" />
          </button>
        </form>
      </Panel>
    </div>
  );
}
