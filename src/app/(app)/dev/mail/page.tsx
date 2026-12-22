import { notFound } from "next/navigation";
import { isLocalTest } from "@/server/local-test";
import { readTestInbox } from "@/server/mail";

/** Emails sent while testing on this PC. Does not exist in the real product. */
export default async function TestInboxPage() {
  if (!isLocalTest) notFound();
  const mails = await readTestInbox();
  return (
    <main dir="ltr" className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="text-2xl font-semibold">Test inbox</h1>
      <p className="text-soft">Emails that Tarazu would have sent. Reload the page to see new ones.</p>
      {mails.length === 0 && <p className="mt-8">No emails yet.</p>}
      <ul className="mt-6 space-y-4">
        {mails.map((mail) => (
          <li key={mail.sentAt} className="rounded-2xl border border-line bg-surface p-5">
            <p className="text-sm text-soft">
              To {mail.to}, {new Date(mail.sentAt).toLocaleTimeString("en-PK", { timeZone: "Asia/Karachi" })}
            </p>
            <p className="font-semibold">{mail.subject}</p>
            <iframe title={mail.subject} srcDoc={mail.html} sandbox="" className="mt-3 h-160 w-full rounded-xl border border-line" />
          </li>
        ))}
      </ul>
    </main>
  );
}
