-- =====================================================================
-- FRECS! · 59 · Rótulos para T1 también se pueden guardar en la lista para imprimir después
-- ---------------------------------------------------------------------
-- Nueva sección ROTULOS_T1 en tarjetas_cola. Cada guardado es una entrada ya registrada (con placa y
-- verificador); al imprimir salen sus N rótulos numerados 1/N… (N va en los datos; copias queda en 1).
-- =====================================================================
alter table public.tarjetas_cola drop constraint if exists tarjetas_cola_seccion_check;
alter table public.tarjetas_cola add constraint tarjetas_cola_seccion_check check (seccion in ('ROJAS', 'ROTULOS', 'ROTULOS_T1'));

create or replace function public._trj_seccion(p text) returns text
language plpgsql immutable as $$
declare s text := upper(btrim(coalesce(p, '')));
begin
  if s not in ('ROJAS', 'ROTULOS', 'ROTULOS_T1') then raise exception 'Sección no válida.'; end if;
  return s;
end $$;
