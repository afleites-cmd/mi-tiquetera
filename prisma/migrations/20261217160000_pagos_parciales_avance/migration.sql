-- Avance de obra (%) y pagos parciales (varios pagos por factura)
ALTER TABLE "Ticket" ADD COLUMN "progress" INTEGER NOT NULL DEFAULT 0;
UPDATE "Ticket" SET "progress" = 100 WHERE "completedAt" IS NOT NULL;

DROP INDEX IF EXISTS "Payment_invoiceId_key";
CREATE INDEX IF NOT EXISTS "Payment_invoiceId_idx" ON "Payment"("invoiceId");
