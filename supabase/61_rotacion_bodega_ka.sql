-- =====================================================================
-- FRECS! · 61 · Rotación: ritmo solo con bodega, y qué productos salen por KA
-- ---------------------------------------------------------------------
--   · La foto diaria guarda aparte las cajas de BODEGA (bod): sin KA, PREV / picking ni lo bloqueado por
--     PNC FRESCURA. El ritmo de salida de la proyección se mide solo con eso (desde que existe la columna).
--   · Qué productos salen por KA: automático (lo contado en KA en las conciliaciones cerradas de los últimos
--     60 días; la página suma lo que hoy está en módulos KA) y a mano (sku_ka: sí / no / automático).
-- =====================================================================
alter table public.rotacion_historial add column if not exists bod numeric;

create or replace function public._rotacion_foto() returns void
language sql volatile security definer set search_path = public as $$
  insert into rotacion_historial (fecha, sku, cajas, estibas, bloq, lotes, bod, en)
  select (now() at time zone 'America/Bogota')::date, s.sku,
         coalesce(sum(w.cajas), 0), coalesce(sum(w.estibas), 0),
         coalesce(sum(w.cajas) filter (where upper(btrim(coalesce(w.estado, ''))) <> 'DISPONIBLE'), 0),
         coalesce((select jsonb_agg(jsonb_build_object('v', to_char(l.vence, 'YYYY-MM-DD'), 'c', l.c, 'e', l.e) order by l.vence nulls last)
                     from (select w2.vence, sum(w2.cajas) c, sum(w2.estibas) e from wms_base w2 where w2.sku = s.sku group by 1) l), '[]'::jsonb),
         coalesce(sum(w.cajas) filter (where upper(btrim(coalesce(w.modulo, ''))) !~ '^(KA[0-9]+|PREV[0-9]+|PICKING PREV)'
                                         and not coalesce(w.picking, false)
                                         and upper(btrim(coalesce(w.estado, ''))) <> 'PNC FRESCURA'), 0),
         now()
    from (select sku from rotacion_vigilados union select distinct sku from wms_base where coalesce(sku, '') <> '') s
    left join wms_base w on w.sku = s.sku
   group by s.sku
  on conflict (sku, fecha) do update set cajas = excluded.cajas, estibas = excluded.estibas, bloq = excluded.bloq, lotes = excluded.lotes, bod = excluded.bod, en = excluded.en
$$;

-- La lista (el historial trae también la bodega)
create or replace function public._rotacion_json() returns jsonb
language sql stable security definer set search_path = public as $$
  with v as (select * from rotacion_vigilados)
  select jsonb_build_object(
    'hoy', to_char((now() at time zone 'America/Bogota')::date, 'YYYY-MM-DD'),
    'lista', coalesce((select jsonb_agg(jsonb_build_object(
        'sku', v.sku, 'motivo', coalesce(v.motivo, ''), 'pedido', coalesce(v.pedido, ''), 'ajustes', v.ajustes,
        'agregadoPor', coalesce(v.agregado_por, ''), 'agregadoEn', to_char(v.agregado_en at time zone 'America/Bogota', 'YYYY-MM-DD'),
        'editadoPor', coalesce(v.editado_por, ''), 'editadoEn', coalesce(to_char(v.editado_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'), ''),
        'hist', coalesce((select jsonb_agg(jsonb_build_object('dia', to_char(h.fecha, 'YYYY-MM-DD'), 'c', h.cajas, 'e', h.estibas, 'b', h.bloq, 'bod', h.bod) order by h.fecha)
                          from rotacion_historial h where h.sku = v.sku and h.fecha > (now() at time zone 'America/Bogota')::date - 400), '[]'::jsonb),
        'entradas', coalesce((select jsonb_agg(jsonb_build_object('rec', to_char(e.recibo, 'YYYY-MM-DD'), 'vence', to_char(e.vence, 'YYYY-MM-DD'),
                                'est', e.estibas, 'tot', e.total_cajas) order by e.recibo desc, e.id desc)
                          from entradas e where e.sku = v.sku and e.estado = 'ACTIVA' and e.recibo > (now() at time zone 'America/Bogota')::date - 365), '[]'::jsonb),
        'fact', coalesce((select jsonb_agg(jsonb_build_object('dia', to_char(x.fecha, 'YYYY-MM-DD'), 'cajas', x.f) order by x.fecha)
                          from (select c.fecha, sum(i.facturacion) f from conciliaciones c join conc_items i on i.conc_id = c.id
                                 where c.estado = 'CERRADA' and i.sku = v.sku and coalesce(i.facturacion, 0) > 0
                                   and c.fecha > (now() at time zone 'America/Bogota')::date - 180 group by 1) x), '[]'::jsonb),
        'concDesde', (select to_char(min(c.fecha), 'YYYY-MM-DD') from conciliaciones c where c.estado = 'CERRADA'))
      order by v.agregado_en) from v), '[]'::jsonb))
$$;

-- Ritmo: lo que bajó la bodega día a día (sin contar lo que subió por entradas), solo con fotos que ya traen bodega
create or replace function public._rotacion_ritmos() returns jsonb
language sql stable security definer set search_path = public as $$
  with hoy as (select (now() at time zone 'America/Bogota')::date d),
  h as (select sku, fecha, bod, lag(bod) over (partition by sku order by fecha) ant from rotacion_historial, hoy where fecha > hoy.d - 31 and bod is not null),
  hs as (select sku, sum(greatest(coalesce(ant, bod) - bod, 0)) sal, max(fecha) - min(fecha) dias, count(*) n, min(fecha) desde from h group by sku)
  select jsonb_build_object(
    'desde', (select to_char(min(fecha), 'YYYY-MM-DD') from rotacion_historial where bod is not null),
    'skus', coalesce((select jsonb_object_agg(hs.sku, jsonb_build_object('hs', hs.sal, 'hd', hs.dias, 'hn', hs.n)) from hs), '{}'::jsonb))
$$;

create table if not exists public.sku_ka (
  sku  text primary key,
  sale boolean,
  por  text,
  en   timestamptz not null default now()
);
alter table public.sku_ka enable row level security;

create or replace function public._sku_ka() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'manual', coalesce((select jsonb_object_agg(k.sku, k.sale) from sku_ka k where k.sale is not null), '{}'::jsonb),
    'auto', coalesce((select jsonb_agg(distinct i.sku) from conc_items i join conciliaciones c on c.id = i.conc_id
                       where c.estado = 'CERRADA' and coalesce(i.ka, 0) > 0 and c.fecha > (now() at time zone 'America/Bogota')::date - 60), '[]'::jsonb))
$$;

create or replace function public.sku_ka_datos(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin return _sku_ka(); end $$;

-- sale: true (sí sale por KA), false (no sale), null (que Frecs lo decida solo)
create or replace function public.sku_ka_poner(p_token text, p_sku text, p_sale boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador'); s text := btrim(coalesce(p_sku, ''));
begin
  if not exists (select 1 from sku where sku = s) then raise exception 'Ese producto no está en la hoja Sku.'; end if;
  insert into sku_ka (sku, sale, por, en) values (s, p_sale, u.nombre, now())
    on conflict (sku) do update set sale = excluded.sale, por = excluded.por, en = excluded.en;
  return _sku_ka();
end $$;

-- La lista de vigilados trae los ritmos y lo de KA
create or replace function public.rotacion_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin perform _rotacion_foto(); return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka()); end $$;

create or replace function public.rotacion_agregar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador'); s text := btrim(coalesce(p_sku, ''));
begin
  if not exists (select 1 from sku where sku = s) then raise exception 'Ese producto no está en la hoja Sku.'; end if;
  if (select count(*) from rotacion_vigilados) >= 40 then raise exception 'La lista ya tiene 40 productos: quita alguno.'; end if;
  insert into rotacion_vigilados (sku, agregado_por) values (s, u.nombre) on conflict (sku) do nothing;
  perform _rotacion_foto();
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka());
end $$;

create or replace function public.rotacion_quitar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador');
begin
  delete from rotacion_vigilados where sku = btrim(coalesce(p_sku, ''));
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka());
end $$;

create or replace function public.rotacion_guardar(p_token text, p_sku text, p_datos jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador'); s text := btrim(coalesce(p_sku, ''));
begin
  if not exists (select 1 from rotacion_vigilados where sku = s) then raise exception 'Ese producto ya no está en la lista.'; end if;
  if length(coalesce(p_datos->'ajustes', '{}'::jsonb)::text) > 6000 then raise exception 'Demasiados ajustes.'; end if;
  update rotacion_vigilados set
      motivo  = case when p_datos ? 'motivo' then nullif(left(btrim(coalesce(p_datos->>'motivo', '')), 300), '') else motivo end,
      pedido  = case when p_datos ? 'pedido' then nullif(left(btrim(coalesce(p_datos->>'pedido', '')), 300), '') else pedido end,
      ajustes = case when p_datos ? 'ajustes' and jsonb_typeof(p_datos->'ajustes') = 'object' then p_datos->'ajustes' else ajustes end,
      editado_por = u.nombre, editado_en = now()
   where sku = s;
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka());
end $$;

revoke all on table public.sku_ka from anon, authenticated;
revoke execute on function public._sku_ka() from public, anon, authenticated;
revoke execute on function public._rotacion_ritmos() from public, anon, authenticated;
revoke execute on function public._rotacion_foto() from public, anon, authenticated;
grant execute on function public.sku_ka_datos(text) to anon, authenticated, service_role;
grant execute on function public.sku_ka_poner(text, text, boolean) to anon, authenticated, service_role;
