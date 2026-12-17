-- Adelantos al proveedor sobre presupuestos aprobados
CREATE TYPE "AdvanceKind" AS ENUM ('MONTO', 'SEMANAL', 'PORCENTAJE');

CREATE TABLE "Advance" (
    "id" TEXT NOT NULL,
    "quoteId" TEXT NOT NULL,
    "kind" "AdvanceKind" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "percent" INTEGER,
    "weeklyAmount" DECIMAL(12,2),
    "weeks" INTEGER,
    "paymentDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'TRANSFERENCIA',
    "reference" TEXT,
    "receiptUrl" TEXT,
    "registeredById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Advance_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "Advance_quoteId_idx" ON "Advance"("quoteId");
ALTER TABLE "Advance" ADD CONSTRAINT "Advance_quoteId_fkey" FOREIGN KEY ("quoteId") REFERENCES "Quote"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Advance" ADD CONSTRAINT "Advance_registeredById_fkey" FOREIGN KEY ("registeredById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
