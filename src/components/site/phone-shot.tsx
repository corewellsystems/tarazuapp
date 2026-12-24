import { useLocale } from "next-intl";
import Image from "next/image";

export type PhoneScreen = "today" | "bill" | "sell" | "receipt" | "offline" | "khata" | "stock";

/** A real picture of the app in the reader's language, inside a drawn phone. `className` gives its width. The pictures are in public/phone. */
export function PhoneShot({ screen, label, isFirst = false, className }: { screen: PhoneScreen; label: string; isFirst?: boolean; className: string }) {
  const locale = useLocale();
  return (
    <div className={`shrink-0 rounded-[2.25rem] border border-line-strong bg-ink p-2 shadow-raised ${className}`}>
      <Image src={`/phone/${screen}-${locale}.webp`} alt={label} width={540} height={1200} sizes="264px" preload={isFirst} className="h-auto w-full rounded-[1.75rem]" />
    </div>
  );
}
