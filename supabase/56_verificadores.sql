-- =====================================================================
-- FRECS! · 56 · Verificadores con código corto, placa en las entradas y quién consulta los códigos
-- ---------------------------------------------------------------------
--   · Verificadores (los agrega el administrador): cada uno con un código al azar de 4 letras/números,
--     sin caracteres que se confundan (sin 0/O, 1/I, 2/Z, 5/S, 8/B). El código nunca se repite ni se
--     reutiliza. Desactivar no borra: el código se sigue pudiendo consultar (rótulos viejos).
--   · En «Rótulos para T1» se escoge el verificador (solo el nombre) y se escribe la placa del vehículo;
--     la entrada guarda los dos y la respuesta trae el código, que es lo que sale impreso en el rótulo.
--   · Consultar un código (código → nombre): solo los usuarios a los que el administrador les da el
--     permiso (perfiles.ver_codigos). Cada consulta queda registrada.
-- =====================================================================
create table if not exists public.verificadores (
  id         bigint generated always as identity primary key,
  nombre     text not null,
  codigo     text not null unique,
  activo     boolean not null default true,
  creado_por text,
  creado_en  timestamptz not null default now()
);
alter table public.verificadores enable row level security;
create unique index if not exists verificadores_nombre_activo on public.verificadores (lower(nombre)) where activo;

create table if not exists public.verificador_consultas (
  id      bigint generated always as identity primary key,
  codigo  text not null,
  por     text not null,
  hallado boolean not null,
  en      timestamptz not null default now()
);
alter table public.verificador_consultas enable row level security;

alter table public.perfiles add column if not exists ver_codigos boolean not null default false;
alter table public.entradas add column if not exists placa text;
alter table public.entradas add column if not exists verificador_id bigint references public.verificadores (id);

-- Código nuevo (4 caracteres) que no exista
create or replace function public._verif_codigo() returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare a text := 'ACDEFGHJKMNPQRTUVWXY34679'; c text; k int := 0;
begin
  loop
    c := '';
    for i in 1..4 loop c := c || substr(a, 1 + (get_byte(gen_random_bytes(1), 0) % length(a)), 1); end loop;
    exit when not exists (select 1 from verificadores where codigo = c);
    k := k + 1; if k > 200 then raise exception 'No se pudo crear el código.'; end if;
  end loop;
  return c;
end $$;

-- ¿El usuario puede consultar códigos? (para mostrar la sección «Consultar verificador» en el menú)
create or replace function public.verificador_puedo(p_token text) returns boolean
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin return u.ver_codigos; end $$;

-- Para el desplegable de «Rótulos para T1»: solo los nombres (el código no viaja aquí)
create or replace function public.verificadores_activos(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'nombre', v.nombre) order by v.nombre) from verificadores v where v.activo), '[]'::jsonb);
end $$;

-- Pantalla de administración: verificadores (con código solo si el administrador tiene el permiso) y usuarios con el permiso
create or replace function public.verificadores_admin(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'administrador');
begin
  return jsonb_build_object(
    'verCodigos', u.ver_codigos,
    'lista', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'nombre', v.nombre, 'activo', v.activo,
        'codigo', case when u.ver_codigos then v.codigo else null end,
        'creadoPor', coalesce(v.creado_por, ''), 'creado', to_char(v.creado_en at time zone 'America/Bogota', 'YYYY-MM-DD'),
        'rotulos', (select coalesce(sum(e.estibas), 0) from entradas e where e.verificador_id = v.id and e.estado = 'ACTIVA'))
      order by v.activo desc, v.nombre) from verificadores v), '[]'::jsonb),
    'usuarios', coalesce((select jsonb_agg(jsonb_build_object('nombre', p.nombre, 'rol', p.rol, 'permiso', p.ver_codigos) order by p.nombre)
      from perfiles p where p.activo), '[]'::jsonb));
end $$;

create or replace function public.verificador_crear(p_token text, p_nombre text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'administrador'); n text := left(regexp_replace(btrim(coalesce(p_nombre, '')), '\s+', ' ', 'g'), 80);
begin
  if length(n) < 3 then raise exception 'Escribe el nombre del verificador.'; end if;
  if exists (select 1 from verificadores where lower(nombre) = lower(n) and activo) then raise exception 'Ya hay un verificador activo con ese nombre.'; end if;
  insert into verificadores (nombre, codigo, creado_por) values (n, _verif_codigo(), u.nombre);
  return verificadores_admin(p_token);
end $$;

create or replace function public.verificador_activo(p_token text, p_id bigint, p_activo boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'administrador'); x public.verificadores;
begin
  select * into x from verificadores where id = p_id for update;
  if not found then raise exception 'Ese verificador ya no está.'; end if;
  if p_activo and exists (select 1 from verificadores where lower(nombre) = lower(x.nombre) and activo and id <> x.id) then
    raise exception 'Ya hay un verificador activo con ese nombre.'; end if;
  update verificadores set activo = coalesce(p_activo, false) where id = p_id;
  return verificadores_admin(p_token);
end $$;

-- Dar o quitar el permiso de consultar códigos (el administrador no se lo puede quitar a sí mismo si es el último)
create or replace function public.verificador_permiso(p_token text, p_nombre text, p_permiso boolean) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'administrador'); x public.perfiles;
begin
  select * into x from perfiles where nombre = p_nombre for update;
  if not found then raise exception 'Ese usuario no existe.'; end if;
  if not coalesce(p_permiso, false) and x.ver_codigos and (select count(*) from perfiles where ver_codigos and activo) <= 1 then
    raise exception 'Debe quedar al menos una persona que pueda consultar los códigos.'; end if;
  update perfiles set ver_codigos = coalesce(p_permiso, false) where id = x.id;
  return verificadores_admin(p_token);
end $$;

-- Código → verificador (solo con permiso; queda registrada)
create or replace function public.verificador_consultar(p_token text, p_codigo text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector'); c text := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g')); x public.verificadores;
begin
  if not u.ver_codigos then raise exception 'No tienes permiso para consultar códigos de verificador.'; end if;
  if c = '' then raise exception 'Escribe el código.'; end if;
  select * into x from verificadores where codigo = c;
  insert into verificador_consultas (codigo, por, hallado) values (left(c, 10), u.nombre, found);
  if x.id is null then return jsonb_build_object('hallado', false, 'codigo', c); end if;
  return jsonb_build_object('hallado', true, 'codigo', x.codigo, 'nombre', x.nombre, 'activo', x.activo,
    'entradas', coalesce((select jsonb_agg(jsonb_build_object('en', to_char(e.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'),
        'sku', e.sku, 'prod', e.producto, 'vence', to_char(e.vence, 'YYYY-MM-DD'), 'est', e.estibas, 'placa', coalesce(e.placa, ''), 'por', e.creada_por) order by e.creada_en desc)
      from (select * from entradas where verificador_id = x.id and estado = 'ACTIVA' order by creada_en desc limit 30) e), '[]'::jsonb));
end $$;

-- Últimas consultas (para que quien tiene el permiso vea quién consultó)
create or replace function public.verificador_consultas_listar(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  if not u.ver_codigos then raise exception 'No tienes permiso para consultar códigos de verificador.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('codigo', q.codigo, 'por', q.por, 'hallado', q.hallado,
      'en', to_char(q.en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI')) order by q.en desc)
    from (select * from verificador_consultas order by en desc limit 40) q), '[]'::jsonb);
end $$;

-- La entrada lleva placa y verificador (el código vuelve en la respuesta para imprimirlo)
create or replace function public._entrada_json(e public.entradas) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('id', e.id, 'sku', e.sku, 'prod', e.producto, 'pres', coalesce(e.presentacion, ''),
    'vence', to_char(e.vence, 'YYYY-MM-DD'), 'env', coalesce(to_char(e.envasado, 'YYYY-MM-DD'), ''), 'rec', to_char(e.recibo, 'YYYY-MM-DD'),
    'lim', coalesce(to_char(e.limite, 'YYYY-MM-DD'), ''), 'cpe', e.cajas_estiba, 'est', e.estibas, 'tot', e.total_cajas,
    'cpeSku', x.cs, 'estDif', coalesce(e.cajas_estiba is not null and x.cs is not null and round(e.cajas_estiba) <> round(x.cs), false),
    'por', e.creada_por, 'rol', coalesce(e.rol, ''), 'en', to_char(e.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI:SS'),
    'dia', to_char(e.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD'), 'turno', e.turno,
    'horas', round(extract(epoch from (now() - e.creada_en)) / 3600.0, 1),
    'dias', (e.vence - e.recibo), 'estado', e.estado, 'anuladaPor', coalesce(e.anulada_por, ''), 'motivo', coalesce(e.anulada_motivo, ''),
    'wms', e.wms_en is not null, 'wmsEn', coalesce(to_char(e.wms_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'), ''), 'wmsEst', e.wms_estibas,
    'alerta', e.alerta, 'revisadaPor', coalesce(e.revisada_por, ''), 'revisadaEn', coalesce(to_char(e.revisada_en at time zone 'America/Bogota', 'YYYY-MM-DD HH24:MI'), ''),
    'nota', coalesce(e.revisada_nota, ''), 'placa', coalesce(e.placa, ''), 'verif', (select v.codigo from verificadores v where v.id = e.verificador_id))
  from (select coalesce(e.cajas_estiba_sku, _sku_cpe(e.sku)) cs) x
$$;

create or replace function public.entrada_registrar(p_token text, p_datos jsonb, p_forzar boolean default false) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  u public.perfiles := _sesion(p_token, 'lector');
  s text := left(btrim(coalesce(p_datos->>'sku', '')), 30);
  p text := left(btrim(coalesce(p_datos->>'prod', '')), 200);
  pl text := left(upper(regexp_replace(coalesce(p_datos->>'placa', ''), '[^A-Za-z0-9]', '', 'g')), 8);
  v date; en date; li date; n int; c numeric; t numeric; cs numeric; vid bigint; vcod text; hoy date := (now() at time zone 'America/Bogota')::date;
  r public.entradas; nuevo public.entradas;
begin
  if s = '' or p = '' then raise exception 'Escoge el producto.'; end if;
  begin v := (p_datos->>'vence')::date; exception when others then v := null; end;
  if v is null then raise exception 'Escribe la fecha de vencimiento.'; end if;
  begin n := (p_datos->>'est')::int; exception when others then n := null; end;
  if n is null or n < 1 or n > 200 then raise exception 'Escribe cuántos rótulos (estibas) son: de 1 a 200.'; end if;
  -- Placa: de 5 a 7 letras y números (ABC123, ABC12D, R12345…). Las páginas viejas (sin el campo) siguen registrando
  if p_datos ? 'placa' and (pl !~ '^[A-Z0-9]{5,7}$' or pl !~ '[A-Z]' or pl !~ '[0-9]') then raise exception 'Escribe la placa del vehículo (ej: ABC123).'; end if;
  begin vid := nullif(p_datos->>'verif', '')::bigint; exception when others then vid := null; end;
  select id, codigo into vid, vcod from verificadores where id = vid and activo;
  -- Mientras el administrador no haya agregado verificadores, se puede registrar sin escoger
  if vid is null and p_datos ? 'verif' and exists (select 1 from verificadores where activo) then raise exception 'Escoge el verificador.'; end if;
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
  insert into entradas (sku, producto, presentacion, vence, envasado, recibo, limite, cajas_estiba, cajas_estiba_sku, estibas, total_cajas, creada_por, rol, turno, alerta, placa, verificador_id)
    values (s, p, left(nullif(btrim(coalesce(p_datos->>'pres', '')), ''), 40), v, en, hoy, li, c, cs, n, t, u.nombre, u.rol, _turno_hora(), (v - hoy) < 90, nullif(pl, ''), vid)
    returning * into nuevo;
  return jsonb_build_object('entrada', _entrada_json(nuevo), 'verif', vcod, 'placa', pl);
end $$;

-- Quien ya es administrador hoy puede consultar los códigos (después el administrador decide a quién más)
update public.perfiles set ver_codigos = true where rol = 'administrador' and activo and not exists (select 1 from public.perfiles where ver_codigos);

revoke all on table public.verificadores, public.verificador_consultas from anon, authenticated;
revoke execute on function public._verif_codigo() from public, anon, authenticated;
revoke execute on function public._entrada_json(public.entradas) from public, anon, authenticated;
grant execute on function public.verificador_puedo(text) to anon, authenticated, service_role;
grant execute on function public.verificadores_activos(text) to anon, authenticated, service_role;
grant execute on function public.verificadores_admin(text) to anon, authenticated, service_role;
grant execute on function public.verificador_crear(text, text) to anon, authenticated, service_role;
grant execute on function public.verificador_activo(text, bigint, boolean) to anon, authenticated, service_role;
grant execute on function public.verificador_permiso(text, text, boolean) to anon, authenticated, service_role;
grant execute on function public.verificador_consultar(text, text) to anon, authenticated, service_role;
grant execute on function public.verificador_consultas_listar(text) to anon, authenticated, service_role;
