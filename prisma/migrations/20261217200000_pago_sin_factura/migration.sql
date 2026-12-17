-- Presupuestos que se pagan sin factura
ALTER TABLE "Quote" ADD COLUMN "noInvoice" BOOLEAN NOT NULL DEFAULT false;
