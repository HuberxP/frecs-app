-- =====================================================================
-- FRECS! · 57 · Seguimiento de rotación (producto que no sale)
-- ---------------------------------------------------------------------
--   · Lista de productos vigilados (la arma el rotador / administrador): motivo (p. ej. bloqueado en SAP
--     por rentas), lo que se pide, cantidades ajustadas a mano para presentar (quedan marcadas).
--   · Historial de existencias por día: una foto diaria del WMS de cada producto vigilado (cajas, estibas,
--     bloqueado y lotes). La de hoy se actualiza cada vez que se abre la sección; la de cada día queda
--     con lo último a las 11:55 p. m. Empieza el día en que el producto entra a la lista (antes no se guardaba).
--   · Entradas del producto (Rótulos para T1) y facturación de las conciliaciones cerradas.
--   · Lo del WMS (lotes, vencimientos, canales) lo arma la página con el inventario que ya tiene.
-- =====================================================================
create table if not exists public.rotacion_vigilados (
  sku          text primary key,
  motivo       text,
  pedido       text,
  ajustes      jsonb not null default '{}'::jsonb,
  agregado_por text,
  agregado_en  timestamptz not null default now(),
  editado_por  text,
  editado_en   timestamptz
);
alter table public.rotacion_vigilados enable row level security;

create table if not exists public.rotacion_historial (
  fecha   date not null,
  sku     text not null,
  cajas   numeric not null default 0,
  estibas numeric not null default 0,
  bloq    numeric not null default 0,
  lotes   jsonb not null default '[]'::jsonb,
  en      timestamptz not null default now(),
  primary key (sku, fecha)
);
alter table public.rotacion_historial enable row level security;

-- Foto de hoy (hora de Colombia) de los vigilados, desde wms_base
create or replace function public._rotacion_foto() returns void
language sql volatile security definer set search_path = public as $$
  insert into rotacion_historial (fecha, sku, cajas, estibas, bloq, lotes, en)
  select (now() at time zone 'America/Bogota')::date, v.sku,
         coalesce(sum(w.cajas), 0), coalesce(sum(w.estibas), 0),
         coalesce(sum(w.cajas) filter (where upper(btrim(coalesce(w.estado, ''))) <> 'DISPONIBLE'), 0),
         coalesce((select jsonb_agg(jsonb_build_object('v', to_char(l.vence, 'YYYY-MM-DD'), 'c', l.c, 'e', l.e) order by l.vence nulls last)
                     from (select w2.vence, sum(w2.cajas) c, sum(w2.estibas) e from wms_base w2 where w2.sku = v.sku group by 1) l), '[]'::jsonb),
         now()
    from rotacion_vigilados v left join wms_base w on w.sku = v.sku
   group by v.sku
  on conflict (sku, fecha) do update set cajas = excluded.cajas, estibas = excluded.estibas, bloq = excluded.bloq, lotes = excluded.lotes, en = excluded.en
$$;

create or replace function public._rotacion_json() returns jsonb
language sql stable security definer set search_path = public as $$
  with v as (select * from rotacion_vigilados)
  select jsonb_build_object(
    'hoy', to_char((now() at time zone 'America/Bogota')::date, 'YYYY-MM-DD'),
    'lista', coalesce((select jsonb_agg(jsonb_build_object(
        'sku', v.sku, 'motivo', coalesce(v.motivo, ''), 'pedido', coalesce(v.pedido, ''), 'ajustes', v.ajustes,
        'agregadoPor', coalesce(v.agregado_por, ''), 'agregadoEn', to_char(v.agregado_en at time zone 'America/Bogota', 'YYYY-MM-DD'),
        'editadoPor', coalesce(v.editado_por, ''), 'editadoEn', coalesce(to_char(v.editado_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'), ''),
        'hist', coalesce((select jsonb_agg(jsonb_build_object('dia', to_char(h.fecha, 'YYYY-MM-DD'), 'c', h.cajas, 'e', h.estibas, 'b', h.bloq, 'lotes', h.lotes) order by h.fecha)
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

create or replace function public.rotacion_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin perform _rotacion_foto(); return _rotacion_json(); end $$;

create or replace function public.rotacion_agregar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador'); s text := btrim(coalesce(p_sku, ''));
begin
  if not exists (select 1 from sku where sku = s) then raise exception 'Ese producto no está en la hoja Sku.'; end if;
  if (select count(*) from rotacion_vigilados) >= 40 then raise exception 'La lista ya tiene 40 productos: quita alguno.'; end if;
  insert into rotacion_vigilados (sku, agregado_por) values (s, u.nombre) on conflict (sku) do nothing;
  perform _rotacion_foto();
  return _rotacion_json();
end $$;

create or replace function public.rotacion_quitar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador');
begin
  delete from rotacion_vigilados where sku = btrim(coalesce(p_sku, ''));
  return _rotacion_json();
end $$;

-- Motivo, lo que se pide y las cantidades ajustadas a mano ({"lotes": {"2027-01-15": {"c": 900}}})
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
  return _rotacion_json();
end $$;

revoke all on table public.rotacion_vigilados, public.rotacion_historial from anon, authenticated;
revoke execute on function public._rotacion_foto() from public, anon, authenticated;
-- La foto de cada día, con lo último antes de medianoche (11:55 p. m. de Colombia = 04:55 UTC)
do $$ begin
  if exists (select 1 from pg_namespace where nspname = 'cron') then
    perform cron.schedule('frecs-rotacion-foto', '55 4 * * *', 'select public._rotacion_foto()');
  end if;
end $$;
revoke execute on function public._rotacion_json() from public, anon, authenticated;
grant execute on function public.rotacion_listar(text) to anon, authenticated, service_role;
grant execute on function public.rotacion_agregar(text, text) to anon, authenticated, service_role;
grant execute on function public.rotacion_quitar(text, text) to anon, authenticated, service_role;
grant execute on function public.rotacion_guardar(text, text, jsonb) to anon, authenticated, service_role;
