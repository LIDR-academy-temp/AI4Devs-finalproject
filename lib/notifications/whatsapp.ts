// Integración real con Twilio WhatsApp Sandbox vía su API REST directa (sin el
// SDK de Twilio, para no sumar una dependencia nueva solo por 3 líneas de
// fetch). SOLO se usan credenciales de sandbox/test — nunca de producción
// (ver .env.example y CLAUDE.md § Seguridad).
export interface SendWhatsAppMessageParams {
  to: string; // E.164, p.ej. "+51987654321" (con o sin el prefijo "whatsapp:")
  body: string;
}

export interface SendWhatsAppMessageResult {
  sid: string;
}

export async function sendWhatsAppMessage({
  to,
  body,
}: SendWhatsAppMessageParams): Promise<SendWhatsAppMessageResult> {
  const sid = process.env.WHATSAPP_API_SID;
  const token = process.env.WHATSAPP_API_TOKEN;
  const from = process.env.WHATSAPP_FROM_NUMBER;

  if (!sid || !token || !from) {
    throw new Error(
      "Faltan credenciales de WhatsApp (WHATSAPP_API_SID / WHATSAPP_API_TOKEN / WHATSAPP_FROM_NUMBER)"
    );
  }

  const toAddress = to.startsWith("whatsapp:") ? to : `whatsapp:${to}`;
  const auth = Buffer.from(`${sid}:${token}`).toString("base64");
  const params = new URLSearchParams({ From: from, To: toAddress, Body: body });

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message ?? `Twilio respondió ${res.status}`);
  }

  return { sid: data.sid };
}
