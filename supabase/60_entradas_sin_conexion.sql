-- =====================================================================
-- FRECS! · 60 · Rótulos para T1 sin internet
-- ---------------------------------------------------------------------
-- Sin conexión, la página imprime de una vez y deja la entrada en espera en el equipo; al volver el
-- internet la sube con:
--   · cliente: un código único que pone el equipo. Si la misma entrada llega dos veces (se cortó la
--     conexión justo al subirla), no se registra doble: se devuelve la que ya estaba.
--   · en: la hora real de la impresión. Se respeta si es de las últimas 72 horas (y no del futuro); con ella
--     salen la fecha de recibo, el turno y la hora de registro.
--   · Si el verificador escogido se desactivó mientras tanto, igual queda (fue el que verificó).
-- =====================================================================
alter table public.entradas add column if not exists cliente_id text;
create unique index if not exists entradas_cliente_id on public.entradas (cliente_id) where cliente_id is not null;

create or replace function public.entrada_registrar(p_token text, p_datos jsonb, p_forzar boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  u public.perfiles := _sesion(p_token, 'lector');
  s text := left(btrim(coalesce(p_datos->>'sku', '')), 30);
  p text := left(btrim(coalesce(p_datos->>'prod', '')), 200);
  pl text := left(upper(regexp_replace(coalesce(p_datos->>'placa', ''), '[^A-Za-z0-9]', '', 'g')), 8);
  cli text := nullif(left(btrim(coalesce(p_datos->>'cliente', '')), 60), '');
  ts timestamptz := now(); td timestamptz;
  v date; en date; li date; n int; c numeric; t numeric; cs numeric; vid bigint; vcod text; hoy date;
  r public.entradas; nuevo public.entradas;
begin
  -- Hora real (entradas hechas sin internet)
  begin td := nullif(p_datos->>'en', '')::timestamptz; exception when others then td := null; end;
  if td is not null and td <= now() + interval '5 minutes' and td >= now() - interval '72 hours' then ts := least(td, now()); end if;
  hoy := (ts at time zone 'America/Bogota')::date;
  -- Ya subida antes (mismo código del equipo): se devuelve la misma
  if cli is not null then
    select * into r from entradas where cliente_id = cli;
    if found then
      return jsonb_build_object('entrada', _entrada_json(r), 'yaEstaba', true, 'placa', coalesce(r.placa, ''),
        'verif', (select codigo from verificadores where id = r.verificador_id));
    end if;
  end if;
  if s = '' or p = '' then raise exception 'Escoge el producto.'; end if;
  begin v := (p_datos->>'vence')::date; exception when others then v := null; end;
  if v is null then raise exception 'Escribe la fecha de vencimiento.'; end if;
  begin n := (p_datos->>'est')::int; exception when others then n := null; end;
  if n is null or n < 1 or n > 200 then raise exception 'Escribe cuántos rótulos (estibas) son: de 1 a 200.'; end if;
  if p_datos ? 'placa' and (pl !~ '^[A-Z0-9]{5,7}$' or pl !~ '[A-Z]' or pl !~ '[0-9]') then raise exception 'Escribe la placa del vehículo (ej: ABC123).'; end if;
  begin vid := nullif(p_datos->>'verif', '')::bigint; exception when others then vid := null; end;
  if cli is not null then
    select id, codigo into vid, vcod from verificadores where id = vid;
  else
    select id, codigo into vid, vcod from verificadores where id = vid and activo;
    if vid is null and p_datos ? 'verif' and exists (select 1 from verificadores where activo) then raise exception 'Escoge el verificador.'; end if;
  end if;
  begin en := nullif(p_datos->>'env', '')::date; exception when others then en := null; end;
  begin li := nullif(p_datos->>'lim', '')::date; exception when others then li := null; end;
  begin c := nullif(p_datos->>'cpe', '')::numeric; exception when others then c := null; end;
  begin t := nullif(p_datos->>'tot', '')::numeric; exception when others then t := null; end;
  begin cs := nullif(p_datos->>'cpeSku', '')::numeric; exception when others then cs := null; end;
  cs := coalesce(cs, _sku_cpe(s));
  if not coalesce(p_forzar, false) then
    select * into r from entradas where estado = 'ACTIVA' and sku = s and vence = v and creada_en > now() - interval '30 minutes' order by creada_en desc limit 1;
    if found then return jsonb_build_object('repetida', _entrada_json(r), 'verif', vcod, 'placa', pl); end if;
  end if;
  insert into entradas (sku, producto, presentacion, vence, envasado, recibo, limite, cajas_estiba, cajas_estiba_sku, estibas, total_cajas, creada_por, rol, turno, alerta, placa, verificador_id, creada_en, cliente_id)
    values (s, p, left(nullif(btrim(coalesce(p_datos->>'pres', '')), ''), 40), v, en, hoy, li, c, cs, n, t, u.nombre, u.rol, _turno_hora(ts), (v - hoy) < 90, nullif(pl, ''), vid, ts, cli)
    returning * into nuevo;
  return jsonb_build_object('entrada', _entrada_json(nuevo), 'verif', vcod, 'placa', pl);
end $$;
