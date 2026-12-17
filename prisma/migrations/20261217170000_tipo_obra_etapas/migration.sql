-- Tipo de ticket (mantenimiento puntual vs obra con etapas) y etapas de obra
CREATE TYPE "TicketType" AS ENUM ('MANTENIMIENTO', 'OBRA');
ALTER TABLE "Ticket" ADD COLUMN "type" "TicketType" NOT NULL DEFAULT 'MANTENIMIENTO';

CREATE TABLE "WorkItem" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "doneAt" TIMESTAMP(3),
    CONSTRAINT "WorkItem_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "WorkItem_ticketId_order_idx" ON "WorkItem"("ticketId", "order");
ALTER TABLE "WorkItem" ADD CONSTRAINT "WorkItem_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Los tickets importados de la planilla con rubro OBRA pasan a tipo OBRA
UPDATE "Ticket" SET "type" = 'OBRA' WHERE "rubro" = 'OBRA';
