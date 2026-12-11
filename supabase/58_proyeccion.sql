-- =====================================================================
-- FRECS! · 58 · Proyección de sobrante y candidatos para el seguimiento de rotación
-- ---------------------------------------------------------------------
--   · La foto diaria del WMS (rotacion_historial) ahora se guarda de TODOS los productos con existencias
--     (antes solo de los vigilados): con eso se mide a qué ritmo sale cada uno.
--   · Ritmos por producto (para la página): facturación de las conciliaciones cerradas de los últimos
--     30 días (cajas y días con conciliación) y salidas según la foto diaria (lo que bajó día a día,
--     sin contar lo que subió por entradas) de los últimos 31 días.
--   · La página simula la salida por FEFO hasta el último día que cada lote puede salir por algún canal
--     y calcula cuánto sobraría; con eso arma los candidatos (productos que conviene vigilar).
-- =====================================================================
create or replace function public._rotacion_foto() returns void
language sql volatile security definer set search_path = public as $$
  insert into rotacion_historial (fecha, sku, cajas, estibas, bloq, lotes, en)
  select (now() at time zone 'America/Bogota')::date, s.sku,
         coalesce(sum(w.cajas), 0), coalesce(sum(w.estibas), 0),
         coalesce(sum(w.cajas) filter (where upper(btrim(coalesce(w.estado, ''))) <> 'DISPONIBLE'), 0),
         coalesce((select jsonb_agg(jsonb_build_object('v', to_char(l.vence, 'YYYY-MM-DD'), 'c', l.c, 'e', l.e) order by l.vence nulls last)
                     from (select w2.vence, sum(w2.cajas) c, sum(w2.estibas) e from wms_base w2 where w2.sku = s.sku group by 1) l), '[]'::jsonb),
         now()
    from (select sku from rotacion_vigilados union select distinct sku from wms_base where coalesce(sku, '') <> '') s
    left join wms_base w on w.sku = s.sku
   group by s.sku
  on conflict (sku, fecha) do update set cajas = excluded.cajas, estibas = excluded.estibas, bloq = excluded.bloq, lotes = excluded.lotes, en = excluded.en
$$;

-- Ritmo de salida de cada producto
create or replace function public._rotacion_ritmos() returns jsonb
language sql stable security definer set search_path = public as $$
  with hoy as (select (now() at time zone 'America/Bogota')::date d),
  conc as (select c.id, c.fecha from conciliaciones c, hoy where c.estado = 'CERRADA' and c.fecha > hoy.d - 30),
  nconc as (select count(distinct fecha) n from conc),
  fact as (select i.sku, sum(coalesce(i.facturacion, 0)) f, count(distinct c.fecha) filter (where coalesce(i.facturacion, 0) > 0) dpos
             from conc_items i join conc c on c.id = i.conc_id group by i.sku),
  enc as (select distinct i.sku from conc_items i join conciliaciones c on c.id = i.conc_id, hoy where c.estado = 'CERRADA' and c.fecha > hoy.d - 60),
  ult as (select i.sku, max(c.fecha) u from conc_items i join conciliaciones c on c.id = i.conc_id, hoy
           where c.estado = 'CERRADA' and coalesce(i.facturacion, 0) > 0 and c.fecha > hoy.d - 180 group by i.sku),
  h as (select sku, fecha, cajas, lag(cajas) over (partition by sku order by fecha) ant from rotacion_historial, hoy where fecha > hoy.d - 31),
  hs as (select sku, sum(greatest(coalesce(ant, cajas) - cajas, 0)) sal, max(fecha) - min(fecha) dias, count(*) n from h group by sku),
  todos as (select sku from fact union select sku from enc union select sku from hs union select sku from ult)
  select jsonb_build_object('concDias', (select n from nconc),
    'skus', coalesce((select jsonb_object_agg(t.sku, jsonb_build_object(
        'f', coalesce(fact.f, 0), 'fd', coalesce(fact.dpos, 0), 'enConc', enc.sku is not null,
        'ultF', to_char(ult.u, 'YYYY-MM-DD'),
        'hs', coalesce(hs.sal, 0), 'hd', coalesce(hs.dias, 0), 'hn', coalesce(hs.n, 0)))
      from todos t left join fact on fact.sku = t.sku left join enc on enc.sku = t.sku left join ult on ult.sku = t.sku left join hs on hs.sku = t.sku), '{}'::jsonb))
$$;

-- La lista de vigilados trae también los ritmos (para la proyección y los candidatos)
create or replace function public.rotacion_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin perform _rotacion_foto(); return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos()); end $$;

create or replace function public.rotacion_agregar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador'); s text := btrim(coalesce(p_sku, ''));
begin
  if not exists (select 1 from sku where sku = s) then raise exception 'Ese producto no está en la hoja Sku.'; end if;
  if (select count(*) from rotacion_vigilados) >= 40 then raise exception 'La lista ya tiene 40 productos: quita alguno.'; end if;
  insert into rotacion_vigilados (sku, agregado_por) values (s, u.nombre) on conflict (sku) do nothing;
  perform _rotacion_foto();
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos());
end $$;

create or replace function public.rotacion_quitar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador');
begin
  delete from rotacion_vigilados where sku = btrim(coalesce(p_sku, ''));
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos());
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
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos());
end $$;

revoke execute on function public._rotacion_ritmos() from public, anon, authenticated;
revoke execute on function public._rotacion_foto() from public, anon, authenticated;
