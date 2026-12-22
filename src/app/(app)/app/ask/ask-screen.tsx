"use client";

import { ArrowRightIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { Badge, Panel } from "@/components/ui/layout";
import type { ask } from "@/messages/reports";

/** Each question, and the page that already has its answer. */
const businessQuestions = [
  { text: "q_profit", href: "/app/reports/profit-loss" },
  { text: "q_best", href: "/app/reports/sales_by_item" },
  { text: "q_udhaar", href: "/app/reports/customer_balances" },
  { text: "q_buy", href: "/app/reports/low_stock" },
  { text: "q_slow", href: "/app/reports/slow_items" },
] as const;
const helpQuestions = [
  { text: "h_item", href: "/app/items/new" },
  { text: "h_purchase", href: "/app/purchases/new" },
  { text: "h_udhaar", href: "/app/khata" },
  { text: "h_close", href: "/app/register" },
  { text: "h_staff", href: "/app/settings/people" },
] as const;

type Question = { text: keyof typeof ask; href: string };

/**
 * The AI's screen, before the AI exists. It says so plainly, never makes up an
 * answer, and shows the page where the answer already is.
 */
export function AskScreen() {
  const t = useTranslations("Ask");
  const tCommon = useTranslations("Common");
  const { has } = useShop();
  const [picked, setPicked] = useState<Question | null>(null);

  const list = (questions: readonly Question[], isLocked = false) => (
    <ul className="space-y-2">
      {questions.map((question) => (
        <li key={question.text}>
          <button
            type="button"
            disabled={isLocked}
            aria-pressed={picked?.text === question.text}
            onClick={() => setPicked(question)}
            className="min-h-12 w-full rounded-xl border border-line px-4 py-2.5 text-start hover:border-ink disabled:text-soft disabled:hover:border-line aria-pressed:border-ink aria-pressed:bg-brass-tint"
          >
            {t(question.text)}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <Badge tone="warn">{tCommon("comingSoon")}</Badge>
      </div>
      <p className="mt-1 text-lg text-soft">{t("text")}</p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <section>
          <h2 className="mb-2.5 flex items-center gap-2 font-semibold">
            {t("business")}
            {!has("ai_data") && (
              <Link href="/app/locked/ai_data" aria-label={tCommon("upgrade")}>
                <LockSimpleIcon size={18} weight="bold" />
              </Link>
            )}
          </h2>
          {list(businessQuestions, !has("ai_data"))}
        </section>
        <section>
          <h2 className="mb-2.5 font-semibold">{t("help")}</h2>
          {list(helpQuestions)}
        </section>
      </div>

      {picked && (
        <Panel className="mt-5 p-5">
          <p className="font-semibold">{t(picked.text)}</p>
          <p className="mt-1 text-soft">{t("until")}</p>
          <Link href={picked.href} className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
            {tCommon("next")} <ArrowRightIcon size={18} weight="bold" className="rtl:-scale-x-100" />
          </Link>
        </Panel>
      )}

      <div className="mt-6 flex gap-2.5">
        <input
          disabled
          aria-label={t("placeholder")}
          placeholder={t("placeholder")}
          className="min-h-13 flex-1 cursor-not-allowed rounded-2xl border border-line-strong bg-canvas px-4 placeholder:text-soft"
        />
        <Button disabled>{t("send")}</Button>
      </div>
      <p className="mt-2 text-sm text-soft">{t("soon")}</p>
    </div>
  );
}
