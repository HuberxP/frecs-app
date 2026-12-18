-- =====================================================================
-- FRECS! · 63 · Agregar un verificador desde «Rótulos para T1»
-- ---------------------------------------------------------------------
-- Si el verificador no está en la lista, quien hace los rótulos lo puede agregar ahí mismo (no solo el
-- administrador). El código se crea solo y no se muestra; si ya hay uno activo con ese nombre, se usa ese.
-- Límite: 10 verificadores nuevos por persona en 24 horas.
-- =====================================================================
create or replace function public.verificador_agregar(p_token text, p_nombre text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
  n text := left(regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g'), 80); vid bigint;
begin
  if length(n) < 3 then raise exception 'Escribe el nombre completo del verificador.'; end if;
  select id into vid from verificadores where lower(nombre) = lower(n) and activo limit 1;
  if vid is null then
    if (select count(*) from verificadores where creado_por = u.nombre and creado_en > now() - interval '24 hours') >= 10 then
      raise exception 'Ya agregaste 10 verificadores hoy. Pídele al administrador que agregue los demás.';
    end if;
    insert into verificadores (nombre, codigo, creado_por) values (n, _verif_codigo(), u.nombre) returning id into vid;
  end if;
  return jsonb_build_object('id', vid, 'lista', verificadores_activos(p_token));
end $$;
grant execute on function public.verificador_agregar(text, text) to anon, authenticated, service_role;
