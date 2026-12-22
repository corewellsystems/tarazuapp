import "server-only";
import { siteUrl } from "@/lib/site";

/** One email. Every part is plain text: the layout escapes it and adds the design. */
export type Email = {
  subject: string;
  title: string;
  lines: string[];
  /** A sign-in code, shown large. */
  code?: string;
  facts?: [name: string, value: string][];
  button?: { label: string; href: string };
  /** The same message in Urdu, under the English. */
  urdu?: { title: string; lines: string[] };
  /** Why the reader can trust this email, or what to do if they did not ask for it. */
  safety: string;
};

const ink = "#161b1a";
const soft = "#57605d";
const line = "#e2e5e1";
const font = "font-family:'IBM Plex Sans',-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
const urduFont = "font-family:'Noto Nastaliq Urdu','Urdu Typesetting',Tahoma,Arial,sans-serif;";

const escape = (text: string) => text.replace(/[&<>"']/g, (letter) => `&#${letter.charCodeAt(0)};`);

/** Mail apps ignore stylesheets and new layout rules, so this is tables with the style on each part. */
export function emailHtml(email: Email, whatsapp: string | null): string {
  const paragraph = (text: string) => `<p style="margin:0 0 12px;font-size:16px;line-height:25px;color:${ink};">${escape(text)}</p>`;

  const code = email.code
    ? `<div style="margin:20px 0;padding:18px 12px;border-radius:14px;background:#fdf0cc;text-align:center;font-size:36px;line-height:44px;font-weight:700;letter-spacing:10px;color:${ink};">${escape(email.code)}</div>`
    : "";

  const facts = email.facts
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;border-top:1px solid ${line};">${email.facts
        .map(
          ([name, value]) =>
            `<tr><td style="padding:11px 12px 11px 0;border-bottom:1px solid ${line};font-size:15px;color:${soft};vertical-align:top;">${escape(name)}</td><td align="right" style="padding:11px 0;border-bottom:1px solid ${line};font-size:15px;font-weight:600;color:${ink};word-break:break-word;">${escape(value)}</td></tr>`,
        )
        .join("")}</table>`
    : "";

  const button = email.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 8px;"><tr><td style="border-radius:12px;background:${ink};"><a href="${escape(email.button.href)}" style="display:inline-block;padding:14px 24px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;">${escape(email.button.label)}</a></td></tr></table>`
    : "";

  const urdu = email.urdu
    ? `<div dir="rtl" lang="ur" style="margin-top:24px;padding-top:18px;border-top:1px solid ${line};text-align:right;${urduFont}"><p style="margin:0 0 6px;font-size:18px;line-height:40px;font-weight:700;color:${ink};">${escape(email.urdu.title)}</p>${email.urdu.lines
        .map((text) => `<p style="margin:0 0 6px;font-size:16px;line-height:36px;color:${ink};">${escape(text)}</p>`)
        .join("")}</div>`
    : "";

  const help = whatsapp ? `<a href="https://wa.me/${whatsapp}" style="color:${ink};font-weight:600;">Help on WhatsApp: 0${whatsapp.slice(2, 5)} ${whatsapp.slice(5)}</a><br>` : "";

  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escape(email.subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f4f2;">
<div style="display:none;max-height:0;overflow:hidden;">${escape(email.lines[0]!)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f2;${font}"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px;">
<tr><td style="padding:0 8px 18px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td><img src="${siteUrl}/email-logo.png" width="44" height="44" alt="" style="display:block;border:0;border-radius:10px;"></td>
<td style="padding-left:12px;font-size:22px;font-weight:700;color:${ink};">Tarazu <span style="font-weight:400;color:${soft};${urduFont}">ترازو</span></td>
</tr></table></td></tr>
<tr><td style="padding:30px 26px 26px;border:1px solid ${line};border-radius:18px;background:#ffffff;">
<h1 style="margin:0 0 14px;font-size:23px;line-height:30px;font-weight:700;color:${ink};">${escape(email.title)}</h1>
${email.lines.map(paragraph).join("")}${code}${facts}${button}${urdu}
<p style="margin:22px 0 0;padding:12px 14px;border-radius:12px;background:#e3f2e9;font-size:14px;line-height:21px;color:#14683c;">${escape(email.safety)}</p>
</td></tr>
<tr><td align="center" style="padding:20px 8px;font-size:13px;line-height:22px;color:${soft};">${help}<a href="${siteUrl}" style="color:${soft};">${new URL(siteUrl).host}</a> · Powered by Corewell Systems</td></tr>
</table></td></tr></table>
</body></html>`;
}

/** The same email for apps that show no design, and for spam filters, which want both. */
export function emailText(email: Email, whatsapp: string | null): string {
  return [
    email.title,
    ...email.lines,
    email.code,
    email.facts?.map(([name, value]) => `${name}: ${value}`).join("\n"),
    email.button && `${email.button.label}: ${email.button.href}`,
    email.urdu && [email.urdu.title, ...email.urdu.lines].join("\n"),
    email.safety,
    whatsapp && `Help on WhatsApp: https://wa.me/${whatsapp}`,
    "Tarazu, powered by Corewell Systems",
  ]
    .filter(Boolean)
    .join("\n\n");
}
