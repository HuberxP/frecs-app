-- =====================================================================
-- FRECS! · 68 · Auditoría «como un turno»
-- ---------------------------------------------------------------------
-- Una auditoría (zona GENERAL) abarca los módulos que se vayan abriendo (A, B, C…). Al abrir un módulo se
-- agregan sus posiciones marcadas como «_nuevo»: si otra persona ya las había agregado (y quizá llenado),
-- el servidor no las pisa.
-- =====================================================================
create or replace function public.auditoria_lineas(p_token text, p_id bigint, p_cambios jsonb, p_quitar jsonb, p_resumen jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); a public.auditorias; nl jsonb; c jsonb; idx int; nuevo boolean;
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
    nuevo := coalesce((c->>'_nuevo')::boolean, false); c := c - '_nuevo';
    idx := null;
    select (i - 1)::int into idx from jsonb_array_elements(nl) with ordinality t(x, i) where x->>'k' = c->>'k' limit 1;
    if idx is null then nl := nl || jsonb_build_array(c);
    elsif not nuevo then nl := jsonb_set(nl, array[idx::text], c);
    end if;
  end loop;
  if jsonb_array_length(nl) > 3000 or length(nl::text) > 1200000 then raise exception 'La auditoría es demasiado grande.'; end if;
  update auditorias set lineas = nl, resumen = coalesce(p_resumen, resumen), editada_por = u.nombre, editada_en = now(), ver = ver + 1
   where id = p_id returning * into a;
  return _auditoria_json(a, true);
end $$;
