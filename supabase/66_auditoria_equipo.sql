-- =====================================================================
-- FRECS! · 66 · Auditoría bodega entre varios + cancelar
-- ---------------------------------------------------------------------
-- · Varias personas pueden trabajar la misma auditoría abierta: cada uno manda solo las líneas que cambió
--   (por su clave «k») y el servidor las mezcla con las de los demás; «ver» sube en cada cambio.
-- · Cancelar: queda en el historial como cancelada (no se borra). La cancela quien la creó o un rotador/administrador.
-- =====================================================================
alter table public.auditorias add column if not exists cancelada_por text;
alter table public.auditorias add column if not exists cancelada_en timestamptz;
alter table public.auditorias add column if not exists ver integer not null default 0;

create or replace function public._auditoria_json(a public.auditorias, p_lineas boolean) returns jsonb
language sql stable as $$
  select jsonb_build_object('id', a.id, 'zona', a.zona, 'rango', coalesce(a.rango, ''), 'estado', a.estado, 'resumen', a.resumen, 'ver', a.ver,
    'creada_por', a.creada_por, 'creada_en', to_char(a.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'),
    'editada_por', a.editada_por, 'editada_en', to_char(a.editada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'),
    'cerrada_por', a.cerrada_por, 'cerrada_en', to_char(a.cerrada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'),
    'cancelada', a.cancelada_en is not null, 'cancelada_por', a.cancelada_por)
  || case when p_lineas then jsonb_build_object('lineas', a.lineas) else '{}'::jsonb end
$$;

create or replace function public.auditorias_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  return coalesce((select jsonb_agg(_auditoria_json(a, false) order by a.creada_en desc)
    from (select * from auditorias order by creada_en desc limit 40) a), '[]'::jsonb);
end $$;

create or replace function public.auditoria_obtener(p_token text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias;
begin
  select * into a from auditorias where id = p_id;
  if not found then raise exception 'Esa auditoría no existe.'; end if;
  return _auditoria_json(a, true);
end $$;

-- Guarda solo las líneas que cambió esta persona (p_cambios) y quita las que borró (p_quitar: claves «k»).
create or replace function public.auditoria_lineas(p_token text, p_id bigint, p_cambios jsonb, p_quitar jsonb, p_resumen jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias; nl jsonb; c jsonb; idx int;
begin
  if jsonb_typeof(coalesce(p_cambios, '[]'::jsonb)) <> 'array' or jsonb_typeof(coalesce(p_quitar, '[]'::jsonb)) <> 'array' then raise exception 'Cambios no válidos.'; end if;
  select * into a from auditorias where id = p_id for update;
  if not found then raise exception 'Esa auditoría no existe.'; end if;
  if a.estado <> 'ABIERTA' then raise exception 'Esta auditoría ya está %: no se puede editar.', case when a.cancelada_en is not null then 'cancelada' else 'cerrada' end; end if;
  select coalesce(jsonb_agg(x order by i), '[]'::jsonb) into nl
    from jsonb_array_elements(a.lineas) with ordinality t(x, i)
   where not ((x->>'k') in (select jsonb_array_elements_text(coalesce(p_quitar, '[]'::jsonb))));
  for c in select * from jsonb_array_elements(coalesce(p_cambios, '[]'::jsonb)) loop
    if coalesce(c->>'k', '') = '' then continue; end if;
    select (i - 1)::int into idx from jsonb_array_elements(nl) with ordinality t(x, i) where x->>'k' = c->>'k' limit 1;
    if idx is null then nl := nl || jsonb_build_array(c); else nl := jsonb_set(nl, array[idx::text], c); end if;
  end loop;
  if jsonb_array_length(nl) > 1500 or length(nl::text) > 600000 then raise exception 'La auditoría es demasiado grande: hazla por tramos.'; end if;
  update auditorias set lineas = nl, resumen = coalesce(p_resumen, resumen), editada_por = u.nombre, editada_en = now(), ver = ver + 1
   where id = p_id returning * into a;
  return _auditoria_json(a, true);
end $$;

-- p_accion: 'cerrar' (cualquiera) o 'cancelar' (quien la creó, o un rotador/administrador)
create or replace function public.auditoria_estado(p_token text, p_id bigint, p_accion text, p_resumen jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias;
begin
  select * into a from auditorias where id = p_id for update;
  if not found then raise exception 'Esa auditoría no existe.'; end if;
  if a.estado <> 'ABIERTA' then raise exception 'Esta auditoría ya no está abierta.'; end if;
  if p_accion = 'cerrar' then
    update auditorias set estado = 'CERRADA', cerrada_por = u.nombre, cerrada_en = now(), resumen = coalesce(p_resumen, resumen), ver = ver + 1 where id = p_id returning * into a;
  elsif p_accion = 'cancelar' then
    if a.creada_por <> u.nombre and _nivel(u.rol) < 2 then raise exception 'Solo quien la empezó, un rotador o un administrador puede cancelarla.'; end if;
    update auditorias set estado = 'CERRADA', cancelada_por = u.nombre, cancelada_en = now(), ver = ver + 1 where id = p_id returning * into a;
  else raise exception 'Acción no válida.'; end if;
  return _auditoria_json(a, false);
end $$;

-- Crear (y compatibilidad): sube «ver»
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
    update auditorias set lineas = p_lineas, resumen = p_resumen, editada_por = u.nombre, editada_en = now(), ver = ver + 1,
      estado = case when coalesce(p_cerrar, false) then 'CERRADA' else estado end,
      cerrada_por = case when coalesce(p_cerrar, false) then u.nombre else cerrada_por end,
      cerrada_en = case when coalesce(p_cerrar, false) then now() else cerrada_en end
     where id = p_id returning * into a;
  end if;
  return _auditoria_json(a, false);
end $$;

revoke execute on function public._auditoria_json(public.auditorias, boolean) from public, anon, authenticated;
grant execute on function public.auditoria_lineas(text, bigint, jsonb, jsonb, jsonb) to anon, authenticated, service_role;
grant execute on function public.auditoria_estado(text, bigint, text, jsonb) to anon, authenticated, service_role;
