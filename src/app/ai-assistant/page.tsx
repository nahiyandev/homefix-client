"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Info,
  LogIn,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import { ProviderSuggestionCard } from "@/components/ai/ProviderSuggestionCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { ApiError, aiApi } from "@/lib/api";
import type {
  AiChatHistoryItem,
  AiStructuredReply,
  Provider,
} from "@/types/auth";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text?: string;
  reply?: AiStructuredReply;
  specialists?: Provider[];
  loadingSpecialists?: boolean;
}

const QUICK_START_CHIPS = [
  "AC not cooling properly",
  "Kitchen sink pipe leaking",
  "Switchboard sparking",
  "Full apartment deep cleaning",
];

const DISCLAIMER_TEXT =
  "This assistant provides general home maintenance guidance only. Always book a verified HomeFix provider for technical repairs.";

export default function AiServiceAssistantPage() {
  const { user, isLoading: authLoading } = useAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const loadSpecialistsForMessage = async (
    messageId: string,
    specialties: string[]
  ) => {
    try {
      const results = await Promise.all(
        specialties.map((specialty) => aiApi.specialists(specialty))
      );

      const seen = new Set<string>();
      const combined: Provider[] = [];
      for (const res of results) {
        for (const Provider of res.Providers) {
          if (!seen.has(Provider.id)) {
            seen.add(Provider.id);
            combined.push(Provider);
          }
        }
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? { ...msg, specialists: combined, loadingSpecialists: false }
            : msg
        )
      );
    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? { ...msg, specialists: [], loadingSpecialists: false }
            : msg
        )
      );
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending || !user) return;

    const history: AiChatHistoryItem[] = messages.slice(-6).map((msg) => ({
      role: msg.role,
      content:
        msg.role === "user"
          ? msg.text || ""
          : msg.reply?.summary || msg.text || "",
    }));

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const response = await aiApi.chat(trimmed, history);
      const assistantId = `assistant-${Date.now()}`;

      const assistantMsg: ChatMessage = {
        id: assistantId,
        role: "assistant",
        reply: response.reply,
        specialists: [],
        loadingSpecialists: response.reply.suggestedSpecialties.length > 0,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (response.reply.suggestedSpecialties.length > 0) {
        void loadSpecialistsForMessage(
          assistantId,
          response.reply.suggestedSpecialties
        );
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) {
        toast.error("Please wait a little and try again");
      } else {
        toast.error(
          error instanceof ApiError
            ? error.message
            : "Could not reach the AI Service Assistant. Please try again."
        );
      }
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendMessage(input);
  };

  return (
    <main className="flex flex-1 flex-col bg-slate-50/60">
      {/* Header */}
      <section className="border-b border-teal-100 bg-linear-to-b from-teal-50/70 to-white">
        <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-700">
            <Sparkles className="size-4" />
            AI-Guided Service Matching
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            HomeFix AI Service Assistant
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Describe your home issue in plain words to receive practical
            home-service guidance, safety signs to watch for, and matching
            verified providers you can book immediately.
          </p>

          {/* Persistent visible disclaimer banner */}
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
            <Info className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed font-medium">{DISCLAIMER_TEXT}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        {authLoading ? (
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardContent className="p-10 text-center text-sm text-slate-500">
              Checking your session...
            </CardContent>
          </Card>
        ) : !user ? (
          <Card className="border-slate-200 bg-white shadow-xs">
            <CardContent className="flex flex-col items-center gap-4 px-6 py-14 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <Bot className="size-7" />
              </span>
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-slate-900">
                  Sign in to chat with the AI Service Assistant
                </h2>
                <p className="max-w-md text-sm text-slate-600">
                  Log in to describe your home issue, view safe prep
                  guidance, and jump straight to verified providers in your
                  recommended service category.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-1">
                <Link href="/login">
                  <Button type="button" size="lg" className="gap-2">
                    <LogIn className="size-4" />
                    Sign in to Continue
                  </Button>
                </Link>
                <Link href="/providers">
                  <Button type="button" variant="outline" size="lg">
                    Browse Providers Directly
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="flex flex-1 flex-col overflow-hidden border-slate-200 bg-white shadow-sm">
            {/* Messages list */}
            <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6 min-h-105 max-h-[65vh]">
              {messages.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
                  <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                    <Wrench className="size-6" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-slate-900">
                      What home issue can I help with today,{" "}
                      {user.name.split(" ")[0]}?
                    </p>
                    <p className="max-w-md text-sm text-slate-500">
                      Tell me what home issue you are noticing (e.g., AC not cooling, leaking sink, electrical switch fault),
                      or tap one of the quick-start chips below.
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  if (msg.role === "user") {
                    return (
                      <div key={msg.id} className="flex justify-end gap-2.5">
                        <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-teal-600 px-4 py-3 text-sm leading-relaxed text-white shadow-xs">
                          {msg.text}
                        </div>
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800">
                          <User className="size-4" />
                        </span>
                      </div>
                    );
                  }

                  const reply = msg.reply;
                  if (!reply) return null;

                  return (
                    <div key={msg.id} className="flex items-start gap-2.5">
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                        <Bot className="size-4" />
                      </span>

                      <div className="w-full max-w-[92%] space-y-4 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50/70 p-4 text-sm text-slate-700 sm:p-5">
                        {/* Urgent care warning if emergency detected */}
                        {reply.isEmergency || reply.urgentWarning ? (
                          <div className="flex items-start gap-3 rounded-xl border border-rose-300 bg-rose-50 p-4 text-rose-950">
                            <ShieldAlert className="mt-0.5 size-5 shrink-0 text-rose-600" />
                            <div className="space-y-1">
                              <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                                Urgent Care Warning
                              </p>
                              <p className="text-sm font-medium leading-relaxed">
                                {reply.urgentWarning ||
                                  "Safety alert: This issue may be hazardous. Turn off power, water, or gas safely and call 999 if needed."}
                              </p>
                            </div>
                          </div>
                        ) : null}

                        {/* Summary */}
                        <p className="font-medium leading-relaxed text-slate-900">
                          {reply.summary}
                        </p>

                        {/* DB-grounded account details (when user asks about own Bookings/payments/earnings) */}
                        {reply.accountDetails && reply.accountDetails.length > 0 ? (
                          <div className="space-y-1.5 rounded-xl border border-teal-200 bg-teal-50/50 p-3.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                              Your HomeFix Records
                            </h3>
                            <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-800">
                              {reply.accountDetails.map((detail, idx) => (
                                <li key={idx}>{detail}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {/* Possible Areas */}
                        {reply.possibleAreas.length > 0 ? (
                          <div className="space-y-1.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                              What This May Relate To (General Possibilities)
                            </h3>
                            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                              {reply.possibleAreas.map((area, idx) => (
                                <li key={idx}>{area}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {/* Self-care steps */}
                        {reply.selfCare.length > 0 ? (
                          <div className="space-y-1.5">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                              Safe Self-Care Steps
                            </h3>
                            <ul className="space-y-1.5">
                              {reply.selfCare.map((step, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-sm text-slate-700"
                                >
                                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-600" />
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {/* Warning Signs */}
                        {reply.warningSigns.length > 0 ? (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900">
                              <AlertTriangle className="size-4 text-amber-600" />
                              Warning Signs — Seek Urgent Care If You Notice
                            </div>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-950">
                              {reply.warningSigns.map((flag, idx) => (
                                <li key={idx}>{flag}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}

                        {/* Suggested Verified Providers */}
                        {reply.suggestedSpecialties.length > 0 ? (
                          <div className="space-y-2.5 border-t border-slate-200 pt-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3 className="text-xs font-semibold uppercase tracking-wider text-teal-800">
                                Book a Verified Provider
                              </h3>
                              <div className="flex flex-wrap gap-1.5">
                                {reply.suggestedSpecialties.map((dept) => (
                                  <Link
                                    key={dept}
                                    href={`/providers?category=${encodeURIComponent(dept)}`}
                                    className="rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800 hover:bg-teal-100"
                                  >
                                    {dept}
                                  </Link>
                                ))}
                              </div>
                            </div>

                            {msg.loadingSpecialists ? (
                              <div className="space-y-2">
                                <div className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
                                <div className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
                              </div>
                            ) : msg.specialists && msg.specialists.length > 0 ? (
                              <div className="space-y-2.5">
                                {msg.specialists.map((Provider) => (
                                  <ProviderSuggestionCard
                                    key={Provider.id}
                                    Provider={Provider}
                                  />
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                                <span>
                                  Browse all verified providers in these
                                  service categories.
                                </span>
                                <Link href="/providers">
                                  <Button type="button" size="xs" variant="outline">
                                    All Providers
                                  </Button>
                                </Link>
                              </div>
                            )}
                          </div>
                        ) : null}

                        {/* Disclaimer in every assistant reply */}
                        <p className="border-t border-slate-200 pt-2.5 text-[11px] leading-relaxed text-slate-500">
                          {reply.disclaimer || DISCLAIMER_TEXT}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Typing indicator */}
              {sending ? (
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                    <Bot className="size-4" />
                  </span>
                  <div
                    aria-label="Assistant is typing"
                    className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500"
                  >
                    <span className="size-2 animate-bounce rounded-full bg-teal-600 animation-delay-[-0.2s]" />
                    <span className="size-2 animate-bounce rounded-full bg-teal-600 animation-delay-[-0.1s]" />
                    <span className="size-2 animate-bounce rounded-full bg-teal-600" />
                    <span className="ml-1">Analyzing your issue...</span>
                  </div>
                </div>
              ) : null}

              <div ref={bottomRef} />
            </div>

            {/* Composer + quick-start chips */}
            <div className="border-t border-slate-200 bg-white p-4">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <Input
                  type="text"
                  placeholder="Describe your home issue (e.g. My kitchen sink pipe is leaking)..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={sending}
                  maxLength={1500}
                  className="h-10 flex-1"
                />
                <Button
                  type="submit"
                  size="lg"
                  disabled={sending || !input.trim()}
                  className="h-10 gap-1.5 px-5"
                >
                  <Send className="size-4" />
                  Send
                </Button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-slate-500">
                  Quick start:
                </span>
                {QUICK_START_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    disabled={sending}
                    onClick={() => void sendMessage(chip)}
                    className="rounded-full border border-teal-200 bg-teal-50/60 px-3 py-1 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 disabled:opacity-50"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        )}
      </section>
    </main>
  );
}
