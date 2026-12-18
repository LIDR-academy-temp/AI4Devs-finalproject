import { describe, expect, it } from "vitest";

import { whatsappLink } from "../../src/shared/whatsapp";

// Verifies the WhatsApp link (docs/02-UX-DESIGN.md, section 2.6).

describe("whatsappLink", () => {
  it("FR-28 the link keeps only the number's digits and encodes the text", () => {
    expect(
      whatsappLink(
        "+53 5 123-4567",
        "Hola Ana, ¿a qué dirección envío las cosas de Familia García?",
      ),
    ).toBe(
      "https://wa.me/5351234567?text=Hola%20Ana%2C%20%C2%BFa%20qu%C3%A9%20direcci%C3%B3n%20env%C3%ADo%20las%20cosas%20de%20Familia%20Garc%C3%ADa%3F",
    );
    expect(whatsappLink("+12025550101", "a&b=c")).toBe(
      "https://wa.me/12025550101?text=a%26b%3Dc",
    );
  });
});
