-- Los tickets importados de la planilla recibieron presupuestos e historial con la fecha
-- del import. Se alinean con la fecha de pedido del ticket para que la demora sea real.
UPDATE "Quote" q SET "createdAt" = t."createdAt", "reviewedAt" = CASE WHEN q."reviewedAt" IS NULL THEN NULL ELSE t."createdAt" END
FROM "Ticket" t
WHERE q."ticketId" = t."id"
  AND EXISTS (SELECT 1 FROM "StatusHistory" h WHERE h."ticketId" = t."id" AND h."comment" = 'Importado de la planilla Refacciones por sede');

UPDATE "StatusHistory" h SET "createdAt" = t."createdAt"
FROM "Ticket" t
WHERE h."ticketId" = t."id" AND h."comment" = 'Importado de la planilla Refacciones por sede';
