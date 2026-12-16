-- =====================================================================
-- FRECS! · 62 · Canales de salida por producto (en la hoja Sku)
-- ---------------------------------------------------------------------
--   · Por qué canales sale cada producto: T1, T2 y KA (sin fila = sale por los tres).
--   · Días mínimos forzados por canal (opcional): p. ej. latas por KA, lo preferible son 120 días, pero
--     forzadamente se aceptan 90. Con eso Frecs distingue «puede salir» (días preferidos) de «sale forzado».
--   · Lo edita el administrador (como la hoja Sku). Lo que se había marcado a mano en «¿sale por KA?» pasa aquí.
-- =====================================================================
create table if not exists public.sku_canal (
  sku        text primary key,
  t1         boolean not null default true,
  t2         boolean not null default true,
  ka         boolean not null default true,
  t1_forzado integer check (t1_forzado is null or t1_forzado between 0 and 720),
  t2_forzado integer check (t2_forzado is null or t2_forzado between 0 and 720),
  ka_forzado integer check (ka_forzado is null or ka_forzado between 0 and 720),
  por        text,
  en         timestamptz not null default now()
);
alter table public.sku_canal enable row level security;

-- Lo marcado antes a mano («no sale por KA»)
insert into public.sku_canal (sku, ka, por, en)
select k.sku, k.sale, k.por, k.en from public.sku_ka k where k.sale is not null
on conflict (sku) do nothing;

create or replace function public._sku_canales() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(c.sku, jsonb_build_object('T1', c.t1, 'T2', c.t2, 'KA', c.ka,
      'fT1', c.t1_forzado, 'fT2', c.t2_forzado, 'fKA', c.ka_forzado, 'por', coalesce(c.por, ''),
      'en', to_char(c.en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'))), '{}'::jsonb)
  from sku_canal c
$$;

create or replace function public.sku_canales_datos(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin return _sku_canales(); end $$;

-- p_filas: [{sku, T1, T2, KA (true/false), fT1, fT2, fKA (días o null)}]
create or replace function public.sku_canales_guardar(p_token text, p_filas jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'administrador'); f jsonb; s text; n int := 0;
begin
  if jsonb_typeof(p_filas) <> 'array' or jsonb_array_length(p_filas) = 0 then raise exception 'No hay cambios para guardar.'; end if;
  if jsonb_array_length(p_filas) > 500 then raise exception 'Demasiados productos de una vez (máximo 500).'; end if;
  for f in select * from jsonb_array_elements(p_filas) loop
    s := btrim(coalesce(f->>'sku', ''));
    if not exists (select 1 from sku where sku = s) then raise exception 'El producto % no está en la hoja Sku.', s; end if;
    insert into sku_canal (sku, t1, t2, ka, t1_forzado, t2_forzado, ka_forzado, por, en)
    values (s, coalesce((f->>'T1')::boolean, true), coalesce((f->>'T2')::boolean, true), coalesce((f->>'KA')::boolean, true),
            nullif(f->>'fT1', '')::numeric::int, nullif(f->>'fT2', '')::numeric::int, nullif(f->>'fKA', '')::numeric::int, u.nombre, now())
    on conflict (sku) do update set t1 = excluded.t1, t2 = excluded.t2, ka = excluded.ka,
      t1_forzado = excluded.t1_forzado, t2_forzado = excluded.t2_forzado, ka_forzado = excluded.ka_forzado, por = excluded.por, en = excluded.en;
    n := n + 1;
  end loop;
  return _sku_canales();
end $$;

-- La lista de vigilados trae también los canales de cada producto
create or replace function public.rotacion_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin perform _rotacion_foto(); return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka(), 'canales', _sku_canales()); end $$;

create or replace function public.rotacion_agregar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador'); s text := btrim(coalesce(p_sku, ''));
begin
  if not exists (select 1 from sku where sku = s) then raise exception 'Ese producto no está en la hoja Sku.'; end if;
  if (select count(*) from rotacion_vigilados) >= 40 then raise exception 'La lista ya tiene 40 productos: quita alguno.'; end if;
  insert into rotacion_vigilados (sku, agregado_por) values (s, u.nombre) on conflict (sku) do nothing;
  perform _rotacion_foto();
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka(), 'canales', _sku_canales());
end $$;

create or replace function public.rotacion_quitar(p_token text, p_sku text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'validador');
begin
  delete from rotacion_vigilados where sku = btrim(coalesce(p_sku, ''));
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka(), 'canales', _sku_canales());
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
  return _rotacion_json() || jsonb_build_object('ritmos', _rotacion_ritmos(), 'ka', _sku_ka(), 'canales', _sku_canales());
end $$;

revoke all on table public.sku_canal from anon, authenticated;
revoke execute on function public._sku_canales() from public, anon, authenticated;
grant execute on function public.sku_canales_datos(text) to anon, authenticated, service_role;
grant execute on function public.sku_canales_guardar(text, jsonb) to anon, authenticated, service_role;
