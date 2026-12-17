import openpyxl, uuid, datetime, sys
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
RUBRO = {"Obra":"OBRA","Techos":"TECHOS","Climatización":"CLIMATIZACION","Electricidad":"ELECTRICIDAD"}
def esc(s): return str(s).replace("'", "''").strip()
def d(v):
    if isinstance(v, datetime.datetime): return v.date().isoformat()
    return None
NS = uuid.UUID("5f2a1b7e-0c3d-4e8f-9a6b-2d1c0e9f8a7b")  # ids determinísticos → migración idempotente
out = []
out.append("-- Carga inicial desde la planilla 'Refacciones por sede' (diciembre 2026).")
out.append("-- Idempotente: cada fila tiene un id fijo; si ya existe, no se vuelve a insertar.")
out.append("-- Usuario autor: el primer administrador activo (por si cambiaron los usuarios demo).")
out.append("""DO $$
DECLARE autor TEXT;
BEGIN
  SELECT "id" INTO autor FROM "User" WHERE 'ADMINISTRAR_USUARIOS' = ANY("permissions") AND "active" ORDER BY "createdAt" LIMIT 1;
  IF autor IS NULL THEN SELECT "id" INTO autor FROM "User" ORDER BY "createdAt" LIMIT 1; END IF;
  IF autor IS NULL THEN RAISE NOTICE 'Sin usuarios: se omite la carga inicial'; RETURN; END IF;
""")
n = 0
for ws in wb.worksheets:
    if ws.title == "Resumen": continue
    sede = ws.title
    for row in ws.iter_rows(min_row=1, values_only=True):
        num, fpedido, tarea, rubro, p1prov, p1m, p2prov, p2m, aprob, ejecuta, realizado, ffin, pagado, fpago = row[:14]
        if not tarea or not isinstance(num, (int, float)): continue
        n += 1
        tid = uuid.uuid5(NS, f"ticket:{sede}:{num}")
        hecho = (realizado or "").strip().lower() == "sí" or (realizado or "").strip().lower() == "si"
        created = (d(fpedido) or "2026-12-01") + " 12:00:00-03"  # mediodía Argentina, para que caiga en el día correcto
        # estado según lo que hay
        quotes = []
        for prov, monto, tag in [(p1prov, p1m, "p1"), (p2prov, p2m, "p2")]:
            if prov:
                approved = (aprob is not None and monto is not None and float(monto) == float(aprob))
                quotes.append((uuid.uuid5(NS, f"quote:{sede}:{num}:{tag}"), esc(prov), float(monto) if monto else None, approved))
        # "Quién lo ejecutó": si coincide con un presupuesto cargado, ese queda aprobado;
        # si no hay presupuesto de ese proveedor, se registra uno aprobado sin monto (0).
        if ejecuta and not any(q[3] for q in quotes):
            match = [i for i, q in enumerate(quotes) if q[1].lower() == esc(ejecuta).lower()]
            if match:
                i = match[0]; q = quotes[i]; quotes[i] = (q[0], q[1], q[2], True)
            else:
                quotes.append((uuid.uuid5(NS, f"quote:{sede}:{num}:exec"), esc(ejecuta), 0.0, True))
        any_approved = any(q[3] for q in quotes)
        if any_approved:
            status = "AUTORIZADO"
        elif quotes:
            status = "EN_PRESUPUESTACION"
        else:
            status = "NUEVO"
        if hecho and any_approved and not quotes[0][2]:
            status = "AUTORIZADO"
        comp = f"'{(d(ffin) + ' 12:00:00-03') if d(ffin) else created}'" if hecho else "NULL"
        est = f"'{d(ffin)}'" if (ffin and not hecho) else "NULL"
        desc = esc(tarea)
        rub = RUBRO.get((rubro or "").strip(), "INSUMOS" if "pilas" in desc.lower() else "OTRO")
        out.append(f"""  INSERT INTO "Ticket" ("id","locationId","floor","specificPlace","description","status","priority","rubro","estimatedEndDate","completedAt","createdById","createdAt","updatedAt")
  SELECT '{tid}', l."id", '-', '-', '{desc}', '{status}', 'VERDE', '{rub}', {est}, {comp}, autor, '{created}', now()
  FROM "Location" l WHERE l."name" = '{esc(sede)}' AND NOT EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '{tid}');""")
        out.append(f"""  INSERT INTO "StatusHistory" ("id","ticketId","fromStatus","toStatus","userId","comment")
  SELECT gen_random_uuid()::text, '{tid}', NULL, '{status}', autor, 'Importado de la planilla Refacciones por sede'
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '{tid}') AND NOT EXISTS (SELECT 1 FROM "StatusHistory" WHERE "ticketId" = '{tid}');""")
        for qid, prov, monto, approved in quotes:
            amt = f"{monto:.2f}" if monto is not None else "0.00"
            st = "APROBADO" if approved else "PENDIENTE"
            out.append(f"""  INSERT INTO "Quote" ("id","ticketId","supplier","amount","detail","fileUrl","coversLabor","coversMaterials","status","createdById","reviewedById","reviewedAt")
  SELECT '{qid}', '{tid}', '{prov}', {amt}, {"'Monto no informado en la planilla'" if monto is None or monto == 0 else "NULL"}, '', true, true, '{st}', autor, {"autor" if approved else "NULL"}, {"now()" if approved else "NULL"}
  WHERE EXISTS (SELECT 1 FROM "Ticket" WHERE "id" = '{tid}') AND NOT EXISTS (SELECT 1 FROM "Quote" WHERE "id" = '{qid}');""")
out.append("""
  -- Sedes de prueba: se quitan si no tienen tickets
  DELETE FROM "Location" WHERE "name" IN ('Sede Central','Sucursal Norte','Sucursal Sur') AND NOT EXISTS (SELECT 1 FROM "Ticket" t WHERE t."locationId" = "Location"."id");
END $$;""")
print("\n".join(out))
print(f"-- {n} refacciones", file=sys.stderr)
