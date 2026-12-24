-- Se quita la integración de WhatsApp del alcance del proyecto (decisión
-- explícita del autor antes de la entrega final): el recordatorio ya no se
-- envía, así que los campos que solo existían para eso se eliminan.
ALTER TABLE "Business" DROP COLUMN "confirmationMessageTemplate";
ALTER TABLE "Appointment" DROP COLUMN "reminderSentAt";
