/** A WhatsApp chat with the message ready. 03001234567 becomes 923001234567, the way WhatsApp wants it. */
export function whatsappLink(phone: string | null | undefined, text: string): string {
  const number = phone ? phone.replace(/\D/g, "").replace(/^0/, "92") : "";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Opens WhatsApp. The person still presses send. */
export function openWhatsapp(phone: string | null | undefined, text: string): void {
  window.open(whatsappLink(phone, text), "_blank", "noopener");
}
