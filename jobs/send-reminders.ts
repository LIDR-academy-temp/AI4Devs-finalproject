import "dotenv/config";
import { prisma } from "../lib/db";
import { runReminderJob } from "../lib/jobs/sendReminders";

runReminderJob()
  .then((result) => {
    console.log(
      `Recordatorios: ${result.sent} enviados, ${result.failed} fallidos, ${result.total} candidatos.`
    );
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
