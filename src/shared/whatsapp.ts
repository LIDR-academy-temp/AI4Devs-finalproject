// A link that opens WhatsApp with a message ready to send (docs/02-UX-DESIGN.md,
// section 2.6; design decision 10 of the T-16 change). The shipping sheet's
// Message on WhatsApp uses it now, and the item buttons (FR-34) can later.

/** `https://wa.me/` with the number's digits only, and the text encoded. */
export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
