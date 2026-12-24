import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "../../../../../lib/db";
import { computeAvailableSlots } from "../../../../../lib/services/slots";
import { zonedTimeToUtc } from "../../../../../lib/services/timezone";
import { checkRateLimit, clientIp } from "../../../../../lib/security/rateLimit";

const querySchema = z.object({
  serviceId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  const rateLimit = checkRateLimit(`slots:${clientIp(request)}`, 30, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Demasiadas solicitudes, intenta de nuevo en un momento" },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
    );
  }

  const { businessId } = await params;
  const parsed = querySchema.safeParse({
    serviceId: request.nextUrl.searchParams.get("serviceId"),
    date: request.nextUrl.searchParams.get("date"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { serviceId, date } = parsed.data;

  const [service, business] = await Promise.all([
    prisma.service.findFirst({ where: { id: serviceId, businessId, active: true } }),
    prisma.business.findUnique({ where: { id: businessId }, select: { timezone: true } }),
  ]);
  if (!service || !business) {
    return NextResponse.json({ error: "Service not found for this business" }, { status: 404 });
  }

  // El día de la semana depende solo de la fecha, no de una hora — se fija a
  // mediodía UTC para no depender de la zona del proceso (en Vercel es UTC,
  // en local no) ni de la del negocio.
  const dayOfWeek = new Date(`${date}T12:00:00Z`).getUTCDay();

  const availability = await prisma.availability.findMany({
    where: { businessId, dayOfWeek },
  });

  const dayStartUtc = zonedTimeToUtc(`${date}T00:00:00`, business.timezone);
  const dayEndUtc = new Date(dayStartUtc.getTime() + 24 * 60 * 60_000);

  const existingAppointments = await prisma.appointment.findMany({
    where: {
      businessId,
      status: { not: "cancelled" },
      startAt: { gte: dayStartUtc, lt: dayEndUtc },
    },
    select: { startAt: true, endAt: true },
  });

  const slots = computeAvailableSlots({
    dayStartUtc,
    availability: availability.map((a) => ({ startTime: a.startTime, endTime: a.endTime })),
    durationMinutes: service.durationMinutes,
    existingAppointments,
    now: new Date(),
  });

  return NextResponse.json({ date, serviceId, slots });
}
