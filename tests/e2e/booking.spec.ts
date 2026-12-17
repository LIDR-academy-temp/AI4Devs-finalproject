import { test, expect } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Próximo día hábil (lunes a viernes): la disponibilidad del negocio demo
// (seed) solo cubre esos días, y el E2E debe pasar sin importar qué día de
// la semana corra.
function nextBusinessDayISO(): string {
  const d = new Date();
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

test.describe("Flujo principal: reserva pública -> aparece en la agenda del negocio", () => {
  // Sin dígitos: clientName ahora solo acepta letras/espacios/apóstrofes-guiones
  // (mitigación de inyección de contenido en el mensaje de WhatsApp — ver
  // app/api/appointments/route.ts). La unicidad para el cleanup no depende de
  // esto: es el único appointment con este nombre creado por la suite E2E.
  const clientName = "Cliente E2E Playwright";
  const clientPhone = "+51911000000";

  test.afterAll(async () => {
    await prisma.appointment.deleteMany({ where: { clientName } });
    await prisma.$disconnect();
  });

  test("el cliente reserva una cita y el negocio la ve en su agenda", async ({ page }) => {
    await page.goto("/barberia-demo");

    const dateInput = page.locator('input[type="date"]');
    await dateInput.fill(nextBusinessDayISO());

    const firstSlot = page.getByRole("button", { name: /^\d{2}:\d{2}$/ }).first();
    await expect(firstSlot).toBeVisible({ timeout: 10_000 });
    await firstSlot.click();

    await page.getByLabel("Nombre").fill(clientName);
    await page.getByLabel("Teléfono (WhatsApp)").fill(clientPhone);
    await page.getByRole("button", { name: "Reservar cita" }).click();

    await expect(page.getByText(`¡Listo, ${clientName}!`)).toBeVisible({ timeout: 10_000 });

    // El dueño del negocio inicia sesión y debe ver esa misma cita en su agenda.
    await page.goto("/login");
    await page.getByLabel("Email").fill("demo@agendaya.test");
    await page.getByLabel("Contraseña").fill("Demo1234!");
    await page.getByRole("button", { name: "Entrar" }).click();

    await page.waitForURL("**/agenda");
    await expect(page.getByRole("cell", { name: clientName })).toBeVisible();
  });
});
