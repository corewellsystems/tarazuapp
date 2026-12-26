import { Start } from "./start";
import { heading, wide } from "./style";

/** The end of a public page: what Tarazu is, and how to begin. */
export function Ending({ title, text, whatsapp }: { title: string; text: string; whatsapp: string | null }) {
  return (
    <section className="border-t border-line bg-cream-fade">
      <div className={`${wide} py-16`}>
        <h2 className={`${heading} max-w-xl`}>{title}</h2>
        <p className="mt-3 max-w-xl text-lg">{text}</p>
        <Start whatsapp={whatsapp} onCream />
      </div>
    </section>
  );
}
