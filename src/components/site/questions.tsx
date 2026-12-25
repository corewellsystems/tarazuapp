import { questionsData } from "@/lib/search-data";
import { StructuredData } from "./structured-data";
import { heading, wide } from "./style";

/** Questions that open when tapped. Search engines get the same questions and answers. */
export function Questions({ title, questions }: { title: string; questions: readonly (readonly [question: string, answer: string])[] }) {
  return (
    <section id="questions" className="scroll-mt-20 border-t border-line bg-surface">
      <StructuredData data={[questionsData(questions)]} />
      <div className={`${wide} grid gap-x-14 gap-y-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-24`}>
        <h2 className={heading}>{title}</h2>
        <div className="divide-y divide-line border-y border-line">
          {questions.map(([question, answer]) => (
            <details key={question} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                <h3>{question}</h3>
                <span aria-hidden className="text-2xl font-normal transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="max-w-2xl pb-4 text-soft">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
