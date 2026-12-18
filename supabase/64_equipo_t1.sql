-- =====================================================================
-- FRECS! · 64 · Modo «Equipo T1»
-- ---------------------------------------------------------------------
-- El computador o la tablet de T1 se marca como «Equipo T1»: ahí solo se ve «Rótulos para T1», sin importar
-- qué usuario quedó abierto. La marca vive en el equipo (navegador); aquí se registra quién la puso o la quitó
-- y se revisa el PIN del administrador para quitarla (con el mismo bloqueo por intentos fallidos del ingreso).
-- «abrir»: un rotador (validador) o un administrador abre Rótulos bodega 8 minutos en ese equipo, con su PIN.
-- Reimprimir: los rótulos de las entradas de las últimas 24 horas salen otra vez (sin registrar otra entrada).
-- =====================================================================
create table if not exists public.equipo_t1_log (
  id      bigint generated always as identity primary key,
  accion  text not null check (accion in ('activar', 'quitar', 'abrir')),
  equipo  text,
  sesion  text,          -- usuario que estaba abierto en el equipo
  admin   text not null, -- administrador que lo autorizó
  en      timestamptz not null default now()
);
alter table public.equipo_t1_log enable row level security;
revoke all on table public.equipo_t1_log from anon, authenticated;

-- p_accion 'activar': lo hace un administrador con su sesión abierta (sin PIN).
-- p_accion 'quitar': cualquiera con sesión, pero con nombre y PIN de un administrador.
-- p_accion 'abrir': cualquiera con sesión, con nombre y PIN de un rotador (validador) o administrador.
create or replace function public.equipo_t1(p_token text, p_accion text, p_equipo text, p_nombre text, p_pin text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  s public.perfiles := _sesion(p_token, 'lector');
  clave text := lower(btrim(coalesce(p_nombre, '')));
  i public.intentos_ingreso; a public.perfiles; bueno boolean := false;
  eq text := left(nullif(btrim(coalesce(p_equipo, '')), ''), 60);
begin
  if p_accion = 'activar' then
    if s.rol <> 'administrador' then return jsonb_build_object('ok', false, 'error', 'Solo un administrador puede marcar este equipo como Equipo T1.'); end if;
    insert into equipo_t1_log (accion, equipo, sesion, admin) values ('activar', eq, s.nombre, s.nombre);
    return jsonb_build_object('ok', true, 'admin', s.nombre);
  end if;
  if p_accion not in ('quitar', 'abrir') then raise exception 'Acción no válida.'; end if;
  select * into i from intentos_ingreso where nombre_clave = clave;
  if found and i.bloqueado_hasta is not null and i.bloqueado_hasta > now() then
    return jsonb_build_object('ok', false, 'error', 'Demasiados intentos. Espera 10 minutos.');
  end if;
  select * into a from perfiles where lower(btrim(nombre)) = clave and activo
    and (rol = 'administrador' or (p_accion = 'abrir' and _nivel(rol) >= 2));
  if found then
    if a.pin_hash is not null then bueno := (crypt(coalesce(p_pin, ''), a.pin_hash) = a.pin_hash);
    elsif a.pin_legado is not null then bueno := (_pin_legado(a.nombre, coalesce(p_pin, '')) = a.pin_legado);
    end if;
  end if;
  if not bueno then
    insert into intentos_ingreso (nombre_clave, fallos) values (clave, 1)
      on conflict (nombre_clave) do update set
        fallos = case when intentos_ingreso.bloqueado_hasta is not null then 1 else intentos_ingreso.fallos + 1 end,
        bloqueado_hasta = case when intentos_ingreso.bloqueado_hasta is null and intentos_ingreso.fallos + 1 >= 5
                               then now() + interval '10 minutes' else null end;
    return jsonb_build_object('ok', false, 'error', case when p_accion = 'abrir' then 'Nombre o PIN incorrecto (debe ser un rotador o un administrador).' else 'Administrador o PIN incorrecto.' end);
  end if;
  delete from intentos_ingreso where nombre_clave = clave;
  insert into equipo_t1_log (accion, equipo, sesion, admin) values (p_accion, eq, s.nombre, a.nombre);
  return jsonb_build_object('ok', true, 'admin', a.nombre);
end $$;
grant execute on function public.equipo_t1(text, text, text, text, text) to anon, authenticated, service_role;

-- Reimprimir rótulos de T1: entradas activas de las últimas 24 horas (con el código del verificador, que ya va
-- impreso en el rótulo; el nombre no se manda).
create table if not exists public.entradas_reimpresiones (
  id         bigint generated always as identity primary key,
  entrada_id bigint not null references public.entradas (id),
  rotulos    text not null,
  por        text not null,
  en         timestamptz not null default now()
);
alter table public.entradas_reimpresiones enable row level security;
revoke all on table public.entradas_reimpresiones from anon, authenticated;

create or replace function public.entradas_para_reimprimir(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'sku', e.sku, 'prod', e.producto, 'vence', e.vence, 'env', e.envasado,
      'rec', e.recibo, 'lim', e.limite, 'cpe', e.cajas_estiba, 'est', e.estibas, 'placa', coalesce(e.placa, ''),
      'verif', coalesce((select v.codigo from verificadores v where v.id = e.verificador_id), ''), 'por', e.creada_por,
      'en', to_char(e.creada_en at time zone 'America/Bogota', 'YYYY-MM-DD"T"HH24:MI'),
      'reimp', (select count(*) from entradas_reimpresiones r where r.entrada_id = e.id)) order by e.creada_en desc)
    from (select * from entradas where estado = 'ACTIVA' and creada_en > now() - interval '24 hours' order by creada_en desc limit 80) e), '[]'::jsonb);
end $$;

create or replace function public.entrada_reimpresion(p_token text, p_id bigint, p_rotulos text) returns boolean
language plpgsql security definer set search_path = public as $$
declare u public.perfiles := _sesion(p_token, 'lector');
begin
  if not exists (select 1 from entradas where id = p_id) then raise exception 'Esa entrada no existe.'; end if;
  insert into entradas_reimpresiones (entrada_id, rotulos, por) values (p_id, left(coalesce(p_rotulos, ''), 200), u.nombre);
  return true;
end $$;
grant execute on function public.entradas_para_reimprimir(text) to anon, authenticated, service_role;
grant execute on function public.entrada_reimpresion(text, bigint, text) to anon, authenticated, service_role;
