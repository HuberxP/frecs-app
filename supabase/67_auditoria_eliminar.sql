-- =====================================================================
-- FRECS! · 67 · Eliminar auditorías del historial
-- ---------------------------------------------------------------------
-- «Eliminar» la saca del historial (queda guardada con quién y cuándo, pero ya no se lista).
-- La elimina quien la empezó, un rotador o un administrador. Una abierta primero se cancela.
-- =====================================================================
alter table public.auditorias add column if not exists eliminada_por text;
alter table public.auditorias add column if not exists eliminada_en timestamptz;

create or replace function public.auditorias_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  return coalesce((select jsonb_agg(_auditoria_json(a, false) order by a.creada_en desc)
    from (select * from auditorias where eliminada_en is null order by creada_en desc limit 40) a), '[]'::jsonb);
end $$;

create or replace function public.auditoria_eliminar(p_token text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias;
begin
  select * into a from auditorias where id = p_id for update;
  if not found or a.eliminada_en is not null then raise exception 'Esa auditoría ya no está.'; end if;
  if a.creada_por <> u.nombre and _nivel(u.rol) < 2 then raise exception 'Solo quien la empezó, un rotador o un administrador puede eliminarla.'; end if;
  update auditorias set eliminada_por = u.nombre, eliminada_en = now(),
    estado = 'CERRADA', cancelada_por = coalesce(cancelada_por, case when estado = 'ABIERTA' then u.nombre end),
    cancelada_en = coalesce(cancelada_en, case when estado = 'ABIERTA' then now() end), ver = ver + 1
   where id = p_id;
  return auditorias_listar(p_token);
end $$;
grant execute on function public.auditoria_eliminar(text, bigint) to anon, authenticated, service_role;
