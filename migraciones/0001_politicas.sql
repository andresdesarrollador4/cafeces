-- Políticas de acceso y reglas que la base hace cumplir sola.
--
-- Desde la Fase 1 hay dos clientes sobre la MISMA base: el sitio web, que lee
-- desde el servidor, y la aplicación del caficultor, que lee y escribe desde el
-- teléfono. Un teléfono es un cliente no confiable: cualquiera puede hablarle a
-- la API con la llave pública. Por eso las reglas que sostienen el modelo no
-- pueden vivir en las vistas — viven aquí.
--
-- Espejo de `src/lib/negocio.ts`. Cuando una regla cambie allá, cambia acá.

-- ---------------------------------------------------------------------------
-- La condición única de visibilidad
--
-- Es `estaPublicado()` de negocio.ts, en SQL. Se define una sola vez y la usan
-- todas las políticas: el panel y la tienda no pueden opinar distinto.
-- ---------------------------------------------------------------------------

create or replace function public.esta_publicado(
  p_estado public.estado_lote,
  p_verificado_por text
) returns boolean
language sql
immutable
as $fn$
  select p_verificado_por is not null
     and p_estado not in ('borrador', 'en_revision')
$fn$;

-- ¿La ficha de caficultor le pertenece a quien está pidiendo?
create or replace function public.es_mio(p_caficultor_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $fn$
  select exists (
    select 1 from public.caficultores c
    where c.id = p_caficultor_id
      and c.usuario_id = auth.uid()
  )
$fn$;

-- ---------------------------------------------------------------------------
-- Regla 1 — un lote no se publica sin carta verificada por un humano
--
-- ARQUITECTURA-TECNICA.md § 5. La verificación la hace el equipo de CAFETEANDO
-- contrastando la carta contra el laboratorio que la firmó, y es el filtro que
-- sostiene la credibilidad de todo el catálogo. Un caficultor no puede
-- verificarse a sí mismo, así que estas columnas se le bloquean por completo:
-- RLS decide sobre filas, no sobre columnas, y esto necesita ser por columna.
-- ---------------------------------------------------------------------------

create or replace function public.proteger_verificacion()
returns trigger
language plpgsql
as $fn$
begin
  -- `service_role` es el equipo de CAFETEANDO desde su admin; nadie más.
  if auth.role() = 'service_role' then
    return new;
  end if;

  if new.carta_verificado_por is distinct from old.carta_verificado_por
     or new.carta_verificado_en is distinct from old.carta_verificado_en then
    raise exception
      'La verificación de la carta de cata la hace el equipo de CAFETEANDO.';
  end if;

  return new;
end
$fn$;

-- ---------------------------------------------------------------------------
-- Regla 2 — la fecha de tostión es verificable, no autodeclarada
--
-- ARQUITECTURA-TECNICA.md § 5.3. El productor declara el tueste DESDE el
-- sistema y la fecha la pone el servidor, no el teléfono. Si la escribiera el
-- cliente, toda la promesa de frescura quedaría en el aire: bastaría cambiar la
-- hora del dispositivo para que un café de un mes apareciera recién tostado.
-- ---------------------------------------------------------------------------

create or replace function public.sellar_tueste()
returns trigger
language plpgsql
as $fn$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;

  -- Al pasar a 'tostado', la fecha la pone el servidor.
  if new.estado = 'tostado'
     and (old.estado is distinct from 'tostado'
          or old.fecha_tueste_declarada is null) then
    new.fecha_tueste_declarada := current_date;

  -- Fuera de esa transición, la fecha declarada no se toca.
  elsif new.fecha_tueste_declarada is distinct from old.fecha_tueste_declarada then
    new.fecha_tueste_declarada := old.fecha_tueste_declarada;
  end if;

  return new;
end
$fn$;

-- ---------------------------------------------------------------------------
-- Regla 3 — el nivel del catálogo se deriva del puntaje, nunca se escoge
--
-- MODELO-DE-NEGOCIO.md § 6.7 — `nivelPorPuntaje()` en negocio.ts.
-- ---------------------------------------------------------------------------

create or replace function public.derivar_nivel()
returns trigger
language plpgsql
as $fn$
begin
  new.nivel := case
    when new.carta_puntaje >= 84 then 'reserva'::public.nivel_catalogo
    else 'origen'::public.nivel_catalogo
  end;
  new.actualizado_en := now();
  return new;
end
$fn$;

create or replace function public.marcar_actualizado()
returns trigger
language plpgsql
as $fn$
begin
  new.actualizado_en := now();
  return new;
end
$fn$;

drop trigger if exists lotes_derivar_nivel on public.lotes;
create trigger lotes_derivar_nivel
  before insert or update on public.lotes
  for each row execute function public.derivar_nivel();

drop trigger if exists lotes_proteger_verificacion on public.lotes;
create trigger lotes_proteger_verificacion
  before update on public.lotes
  for each row execute function public.proteger_verificacion();

drop trigger if exists lotes_sellar_tueste on public.lotes;
create trigger lotes_sellar_tueste
  before update on public.lotes
  for each row execute function public.sellar_tueste();

drop trigger if exists caficultores_actualizado on public.caficultores;
create trigger caficultores_actualizado
  before update on public.caficultores
  for each row execute function public.marcar_actualizado();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.caficultores   enable row level security;
alter table public.lotes          enable row level security;
alter table public.presentaciones enable row level security;

-- Caficultores: el perfil es público —es la mitad de la propuesta de valor—
-- pero solo su dueño lo edita.
drop policy if exists caficultores_lectura on public.caficultores;
create policy caficultores_lectura on public.caficultores
  for select using (true);

drop policy if exists caficultores_edicion on public.caficultores;
create policy caficultores_edicion on public.caficultores
  for update using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid());

-- Lotes: el comprador ve los publicados; el caficultor ve además sus
-- borradores, que son justamente los que todavía no puede ver nadie más.
drop policy if exists lotes_lectura on public.lotes;
create policy lotes_lectura on public.lotes
  for select using (
    public.esta_publicado(estado, carta_verificado_por)
    or public.es_mio(caficultor_id)
  );

drop policy if exists lotes_creacion on public.lotes;
create policy lotes_creacion on public.lotes
  for insert with check (public.es_mio(caficultor_id));

drop policy if exists lotes_edicion on public.lotes;
create policy lotes_edicion on public.lotes
  for update using (public.es_mio(caficultor_id))
  with check (public.es_mio(caficultor_id));

drop policy if exists lotes_borrado on public.lotes;
create policy lotes_borrado on public.lotes
  for delete using (
    public.es_mio(caficultor_id)
    -- Un lote que ya salió a la tienda tiene compradores detrás: se archiva
    -- por estado, no se borra.
    and estado in ('borrador', 'en_revision')
  );

-- Presentaciones: siguen la suerte de su lote.
drop policy if exists presentaciones_lectura on public.presentaciones;
create policy presentaciones_lectura on public.presentaciones
  for select using (
    exists (
      select 1 from public.lotes l
      where l.id = lote_id
        and (public.esta_publicado(l.estado, l.carta_verificado_por)
             or public.es_mio(l.caficultor_id))
    )
  );

drop policy if exists presentaciones_escritura on public.presentaciones;
create policy presentaciones_escritura on public.presentaciones
  for all using (
    exists (
      select 1 from public.lotes l
      where l.id = lote_id and public.es_mio(l.caficultor_id)
    )
  )
  with check (
    exists (
      select 1 from public.lotes l
      where l.id = lote_id and public.es_mio(l.caficultor_id)
    )
  );
