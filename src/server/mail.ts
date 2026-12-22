import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { emailHtml, emailText, type Email } from "./email-layout";
import { helpWhatsapp } from "./help";
import { isLocalTest } from "./local-test";

export type Mail = { to: string; subject: string; text: string; html: string; sentAt: string };

const inbox = join(process.cwd(), ".mail", "inbox.json");

/**
 * Sends an email. Without an email service key, it goes to a test inbox on this
 * PC instead, shown at /dev/mail. `replyTo` is who gets the answer.
 */
export async function sendMail(to: string, email: Email, replyTo?: string): Promise<void> {
  // These endings can never receive mail. Demo and staff logins use them.
  if (!isLocalTest && /\.(test|invalid)$/i.test(to)) return;
  const whatsapp = await helpWhatsapp();
  // A subject must be one line, and a shop's name can be anything.
  const subject = email.subject.replace(/\s+/g, " ");
  const [text, html] = [emailText(email, whatsapp), emailHtml(email, whatsapp)];
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to, subject, text, html, reply_to: replyTo }),
    });
    if (!response.ok) throw new Error(`Email was not sent: ${response.status} ${await response.text()}`);
    return;
  }
  if (!isLocalTest) throw new Error("RESEND_API_KEY is missing");

  const mails = [{ to, subject, text, html, sentAt: new Date().toISOString() }, ...(await readTestInbox())];
  await mkdir(join(inbox, ".."), { recursive: true });
  await writeFile(inbox, JSON.stringify(mails.slice(0, 30), null, 2));
}

export async function readTestInbox(): Promise<Mail[]> {
  try {
    return JSON.parse(await readFile(inbox, "utf8"));
  } catch {
    return [];
  }
}
