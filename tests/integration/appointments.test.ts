import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";
import { prisma } from "../../lib/db";
import { POST as createAppointment } from "../../app/api/appointments/route";
import { GET as getSlots } from "../../app/api/businesses/[businessId]/slots/route";
import { getZonedParts } from "../../lib/services/timezone";

interface Fixture {
  businessId: string;
  serviceId: string;
}

// Los negocios de prueba no cambian el timezone por defecto del schema: toda
// la hora de pared de estos tests se expresa en esta zona, nunca en la del
// proceso que corre los tests (que en CI/Vercel es UTC) — así se ejercita de
// verdad la conversión de lib/services/timezone.ts en vez de depender de que
// coincida por casualidad con la zona del runner.
const BUSINESS_TIMEZONE = "America/Lima";

/** "YYYY-MM-DDTHH:mm:00" — hora de pared de `date` vista en `BUSINESS_TIMEZONE`. */
function businessLocalIso(date: Date): string {
  const { dateStr, hours, minutes } = getZonedParts(date, BUSINESS_TIMEZONE);
  return `${dateStr}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
}

let fixtureCounter = 0;
let createdBusinessIds: string[] = [];

// Próximo cuarto de hora "en punto" (00 o 30 min), al menos 2h en el futuro,
// para caer siempre dentro de un slot válido y nunca en el pasado.
function nextValidSlotTime(): Date {
  const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
  d.setMinutes(d.getMinutes() < 30 ? 0 : 30, 0, 0);
  return d;
}

// Disponibilidad abierta todo el día **del día de `forDate`** — se deriva de
// la misma fecha que se va a reservar, nunca de "hoy", porque si la hora de
// la prueba cae cerca de medianoche, `nextValidSlotTime()` puede caer en el
// día siguiente y un dayOfWeek fijo a "hoy" desincronizaría la disponibilidad.
async function createFixture(forDate: Date, withAvailability = true): Promise<Fixture> {
  fixtureCounter += 1;
  const suffix = `${Date.now()}-${fixtureCounter}`;

  const business = await prisma.business.create({
    data: {
      slug: `test-biz-${suffix}`,
      name: "Negocio de prueba (integración)",
      email: `test-${suffix}@agendaya.test`,
      passwordHash: "no-se-usa-en-estos-tests",
    },
  });
  createdBusinessIds.push(business.id);

  const service = await prisma.service.create({
    data: { businessId: business.id, name: "Servicio de prueba", durationMinutes: 30, price: 20 },
  });

  if (withAvailability) {
    await prisma.availability.create({
      data: {
        businessId: business.id,
        dayOfWeek: getZonedParts(forDate, BUSINESS_TIMEZONE).dayOfWeek,
        startTime: "00:00",
        endTime: "23:59",
      },
    });
  }

  return { businessId: business.id, serviceId: service.id };
}

function postAppointment(body: unknown, ip: string) {
  const request = new NextRequest("http://localhost:3000/api/appointments", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
  return createAppointment(request);
}

afterEach(async () => {
  if (createdBusinessIds.length > 0) {
    // onDelete: Cascade en el esquema se lleva services/availability/appointments.
    await prisma.business.deleteMany({ where: { id: { in: createdBusinessIds } } });
    createdBusinessIds = [];
  }
});

describe("POST /api/appointments", () => {
  it("crea la cita cuando el horario está realmente disponible", async () => {
    const slotDate = nextValidSlotTime();
    const fixture = await createFixture(slotDate);
    const startAt = businessLocalIso(slotDate);

    const res = await postAppointment(
      {
        businessId: fixture.businessId,
        serviceId: fixture.serviceId,
        startAt,
        clientName: "Cliente de prueba",
        clientPhone: "+51900000001",
      },
      "10.1.0.1"
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.status).toBe("pending");

    const stored = await prisma.appointment.findUnique({ where: { id: body.id } });
    expect(stored).not.toBeNull();
  });

  it("acepta un startAt con offset explícito (-05:00) para la misma hora de pared", async () => {
    // Antes de usar Business.timezone, un `startAt` con offset se comparaba
    // con getHours()/getDay() del proceso (UTC en Vercel) y siempre daba 409
    // aunque la hora de pared coincidiera con la disponibilidad real.
    const slotDate = nextValidSlotTime();
    const fixture = await createFixture(slotDate);
    const { dateStr, hours, minutes } = getZonedParts(slotDate, BUSINESS_TIMEZONE);
    const startAt = `${dateStr}T${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00-05:00`;

    const res = await postAppointment(
      {
        businessId: fixture.businessId,
        serviceId: fixture.serviceId,
        startAt,
        clientName: "Cliente con offset",
        clientPhone: "+51900000009",
      },
      "10.1.0.9"
    );

    expect(res.status).toBe(201);
    const body = await res.json();
    expect(new Date(body.startAt).toISOString()).toBe(slotDate.toISOString());
  });

  it("rechaza un horario fuera de la disponibilidad configurada", async () => {
    const slotDate = nextValidSlotTime();
    const fixture = await createFixture(slotDate, /* withAvailability */ false);
    const startAt = businessLocalIso(slotDate);

    const res = await postAppointment(
      {
        businessId: fixture.businessId,
        serviceId: fixture.serviceId,
        startAt,
        clientName: "Cliente de prueba",
        clientPhone: "+51900000002",
      },
      "10.1.0.2"
    );

    expect(res.status).toBe(409);
  });

  it("bloquea una segunda reserva en el mismo hueco (double booking)", async () => {
    const slotDate = nextValidSlotTime();
    const fixture = await createFixture(slotDate);
    const startAt = businessLocalIso(slotDate);
    const payload = {
      businessId: fixture.businessId,
      serviceId: fixture.serviceId,
      startAt,
      clientName: "Primer cliente",
      clientPhone: "+51900000003",
    };

    const first = await postAppointment(payload, "10.1.0.3");
    expect(first.status).toBe(201);

    const second = await postAppointment(
      { ...payload, clientName: "Segundo cliente", clientPhone: "+51900000004" },
      "10.1.0.4"
    );
    expect(second.status).toBe(409);

    const count = await prisma.appointment.count({ where: { businessId: fixture.businessId } });
    expect(count).toBe(1);
  });
});

describe("GET /api/businesses/[businessId]/slots", () => {
  it("deja de ofrecer un hueco en cuanto se reserva una cita", async () => {
    const slotDate = nextValidSlotTime();
    const fixture = await createFixture(slotDate);
    const dateParam = getZonedParts(slotDate, BUSINESS_TIMEZONE).dateStr;

    async function fetchSlots() {
      const request = new NextRequest(
        `http://localhost:3000/api/businesses/${fixture.businessId}/slots?serviceId=${fixture.serviceId}&date=${dateParam}`,
        { headers: { "x-forwarded-for": "10.1.0.5" } }
      );
      const res = await getSlots(request, { params: Promise.resolve({ businessId: fixture.businessId }) });
      return res.json();
    }

    const before = await fetchSlots();
    const slotZoned = getZonedParts(slotDate, BUSINESS_TIMEZONE);
    const slotLabel = `${String(slotZoned.hours).padStart(2, "0")}:${String(slotZoned.minutes).padStart(2, "0")}`;
    expect(before.slots).toContain(slotLabel);

    await postAppointment(
      {
        businessId: fixture.businessId,
        serviceId: fixture.serviceId,
        startAt: businessLocalIso(slotDate),
        clientName: "Cliente de prueba",
        clientPhone: "+51900000005",
      },
      "10.1.0.6"
    );

    const after = await fetchSlots();
    expect(after.slots).not.toContain(slotLabel);
  });
});
