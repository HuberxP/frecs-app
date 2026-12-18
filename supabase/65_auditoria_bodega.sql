-- =====================================================================
-- FRECS! · 65 · Auditoría bodega
-- ---------------------------------------------------------------------
-- Por zona (A, B, C…): lo que dice el aplicativo frente a lo que se encuentra al frente del módulo.
-- Las líneas van en un jsonb (módulo, SKU, vencimiento y estibas del aplicativo —corregibles— y lo encontrado).
-- Solo lectura del WMS: aquí se guarda la auditoría, no se toca el inventario.
-- =====================================================================
create table if not exists public.auditorias (
  id          bigint generated always as identity primary key,
  zona        text not null,
  rango       text,
  estado      text not null default 'ABIERTA' check (estado in ('ABIERTA', 'CERRADA')),
  lineas      jsonb not null default '[]'::jsonb,
  resumen     jsonb,
  creada_por  text not null,
  creada_en   timestamptz not null default now(),
  editada_por text,
  editada_en  timestamptz,
  cerrada_por text,
  cerrada_en  timestamptz
);
alter table public.auditorias enable row level security;
revoke all on table public.auditorias from anon, authenticated;

create or replace function public.auditorias_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'zona', a.zona, 'rango', coalesce(a.rango, ''), 'estado', a.estado,
      'resumen', a.resumen, 'creada_por', a.creada_por, 'creada_en', to_char(a.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'),
      'editada_en', to_char(a.editada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'), 'cerrada_por', a.cerrada_por) order by a.creada_en desc)
    from (select * from auditorias order by creada_en desc limit 40) a), '[]'::jsonb);
end $$;

create or replace function public.auditoria_obtener(p_token text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias;
begin
  select * into a from auditorias where id = p_id;
  if not found then raise exception 'Esa auditoría no existe.'; end if;
  return jsonb_build_object('id', a.id, 'zona', a.zona, 'rango', coalesce(a.rango, ''), 'estado', a.estado, 'lineas', a.lineas, 'resumen', a.resumen,
    'creada_por', a.creada_por, 'creada_en', to_char(a.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'),
    'editada_por', a.editada_por, 'cerrada_por', a.cerrada_por, 'cerrada_en', to_char(a.cerrada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'));
end $$;

-- p_id null o 0 = auditoría nueva. p_cerrar = true la cierra (ya no se edita).
create or replace function public.auditoria_guardar(p_token text, p_id bigint, p_zona text, p_rango text, p_lineas jsonb, p_resumen jsonb, p_cerrar boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias; z text := upper(btrim(coalesce(p_zona, '')));
begin
  if jsonb_typeof(p_lineas) <> 'array' then raise exception 'Líneas no válidas.'; end if;
  if jsonb_array_length(p_lineas) > 1500 or length(p_lineas::text) > 600000 then raise exception 'La auditoría es demasiado grande: hazla por tramos.'; end if;
  if coalesce(p_id, 0) = 0 then
    if z !~ '^[A-Z]{1,8}$' then raise exception 'Zona no válida.'; end if;
    insert into auditorias (zona, rango, lineas, resumen, creada_por, editada_por, editada_en, estado, cerrada_por, cerrada_en)
    values (z, nullif(left(btrim(coalesce(p_rango, '')), 30), ''), p_lineas, p_resumen, u.nombre, u.nombre, now(),
            case when coalesce(p_cerrar, false) then 'CERRADA' else 'ABIERTA' end,
            case when coalesce(p_cerrar, false) then u.nombre end, case when coalesce(p_cerrar, false) then now() end)
    returning * into a;
  else
    select * into a from auditorias where id = p_id for update;
    if not found then raise exception 'Esa auditoría no existe.'; end if;
    if a.estado = 'CERRADA' then raise exception 'Esta auditoría ya está cerrada: no se puede editar.'; end if;
    update auditorias set lineas = p_lineas, resumen = p_resumen, editada_por = u.nombre, editada_en = now(),
      estado = case when coalesce(p_cerrar, false) then 'CERRADA' else estado end,
      cerrada_por = case when coalesce(p_cerrar, false) then u.nombre else cerrada_por end,
      cerrada_en = case when coalesce(p_cerrar, false) then now() else cerrada_en end
     where id = p_id returning * into a;
  end if;
  return jsonb_build_object('id', a.id, 'estado', a.estado, 'creada_en', to_char(a.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'));
end $$;

grant execute on function public.auditorias_listar(text) to anon, authenticated, service_role;
grant execute on function public.auditoria_obtener(text, bigint) to anon, authenticated, service_role;
grant execute on function public.auditoria_guardar(text, bigint, text, text, jsonb, jsonb, boolean) to anon, authenticated, service_role;
