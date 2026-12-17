import { NextRequest, NextResponse } from "next/server";
import { runReminderJob } from "../../../../lib/jobs/sendReminders";

// Vercel Cron invoca esta ruta con GET (ver vercel.json); se deja también
// POST para poder dispararla a mano con curl en local. Se protege con un
// secreto compartido para que nadie más pueda disparar envíos de WhatsApp a
// voluntad. No requiere sesión de negocio porque corre para TODOS los
// negocios, no para uno en particular.
async function handleReminderJob(request: NextRequest) {
  const expected = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization");

  if (!expected || provided !== `Bearer ${expected}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const result = await runReminderJob();
  return NextResponse.json(result);
}

export const GET = handleReminderJob;
export const POST = handleReminderJob;
