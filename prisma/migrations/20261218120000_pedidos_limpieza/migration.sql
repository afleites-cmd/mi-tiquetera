-- Pedidos mensuales de productos de limpieza por sede
CREATE TYPE "CleaningOrderStatus" AS ENUM ('BORRADOR', 'ENVIADO', 'COMPRADO', 'ENTREGADO');

CREATE TABLE "CleaningOrder" (
    "id" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "status" "CleaningOrderStatus" NOT NULL DEFAULT 'BORRADOR',
    "note" TEXT,
    "createdById" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3),
    "purchasedAt" TIMESTAMP(3),
    "deliveredAt" TIMESTAMP(3),
    "stockApplied" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CleaningOrder_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CleaningOrder_month_locationId_key" ON "CleaningOrder"("month", "locationId");
CREATE INDEX "CleaningOrder_month_idx" ON "CleaningOrder"("month");
ALTER TABLE "CleaningOrder" ADD CONSTRAINT "CleaningOrder_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "CleaningOrder" ADD CONSTRAINT "CleaningOrder_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE TABLE "CleaningOrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "delivered" INTEGER,
    "note" TEXT,
    CONSTRAINT "CleaningOrderItem_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CleaningOrderItem_orderId_productId_key" ON "CleaningOrderItem"("orderId", "productId");
ALTER TABLE "CleaningOrderItem" ADD CONSTRAINT "CleaningOrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "CleaningOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CleaningOrderItem" ADD CONSTRAINT "CleaningOrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "CleaningProduct"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
