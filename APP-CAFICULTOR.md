# La aplicación del caficultor

APK de Android con el panel completo del productor. Es **la misma aplicación**
que `/panel` en el sitio web —el mismo código, las mismas reglas de negocio—
empaquetada para que abra desde el teléfono y funcione sin señal.

> Esto cambia una decisión de [ARQUITECTURA-TECNICA.md](../ARQUITECTURA-TECNICA.md)
> § 6, que descartaba la aplicación móvil. El motivo del cambio es de campo: el
> caficultor declara el tueste cuando está en el beneficiadero, no cuando está
> frente a un computador.

---

## Qué puede hacer el caficultor desde la app

Todo lo del panel web, sin excepción:

| Pantalla | Qué resuelve |
|---|---|
| Tablero | Bolsas vendidas, lo que le corresponde, pendientes, próximos tuestes |
| Mi perfil y mi finca | Identificación, ubicación, altura, hectáreas, historia, variedades |
| Mis cafés | Sus lotes, y registrar uno nuevo |
| Editor del lote | Nombre, descripción, variedad, proceso, altura, carta de cata, notas, atributos, presentaciones, precios, cupo y fecha de tueste |
| Calendario de tostión | Programar la fecha y **declarar el tueste** |
| Cómo se publica | Qué le falta para que el café salga en la tienda |

**Activar y desactivar un café** es el ciclo de estados del lote, y es lo mismo
en la app que en la web:

```
borrador → en revisión → verificado → preventa abierta → preventa cerrada
                                            ↓
                                        tostado → despachado
     ▲            ▲            ▲              ▲          ▲
caficultor   CAFETEANDO   caficultor     caficultor  caficultor
```

Abrir la preventa es lo que pone el café en la tienda; cerrarla es lo que deja
de recibir pedidos. La única transición que no es del productor es la
verificación de la carta de cata.

---

## Cómo está diseñada

El panel nació como tablero de escritorio y eso se notaba en el teléfono. Se
midió a 375 × 812 px —un teléfono común— y se rehízo sobre tres decisiones.

**La navegación se ve.** Antes las cinco secciones vivían detrás del botón de
hamburguesa. Para un caficultor que no es digital, lo que no se ve no se busca.
Ahora hay barra inferior fija con las cinco a la vista y al alcance del pulgar;
en pantalla ancha sigue el menú lateral de siempre. Es el mismo componente: no
hay dos paneles que mantener.

**El editor va por pasos.** Era una sola página de veintiocho campos y 7,7
pantallas de desplazamiento. Pedirle eso a alguien de pie en el beneficiadero es
pedirle que abandone a la mitad, y un lote a medio llenar no sale a la tienda.
Ahora el lote abre en un resumen —estado, la acción que toca, y qué le falta a
cada tema— y cada tema es un paso que cabe en dos pantallas y se guarda solo:

| | Antes | Ahora |
|---|---|---|
| Editor del lote | 7,7 pantallas · 28 campos | 2,4 de resumen · pasos de 2,6 con 10 campos máximo |
| Tablero | 1,8 pantallas, cifras primero | 1,4 pantallas, lo accionable primero |

El paso viaja en `?paso=`, igual que el lote en `?id=`. No es capricho: el panel
se exporta como sitio estático para el APK y no puede haber una página por lote
ni por paso.

**Se toca con el dedo.** Todo control mide al menos 48 px de alto, y los campos
usan 16 px de tipografía en el teléfono —por debajo de eso, Safari en iOS hace
zoom automático al enfocar y descuadra la pantalla.

Lo que no se tocó: la paleta, la tipografía y el lenguaje. «Declarar el tueste»,
«Lo de hoy», «Le corresponde» están escritos en la voz del caficultor, y eso es
lo caro de conseguir.

---

## Los dos modos

La app arranca en uno u otro según haya o no un proyecto de Supabase
configurado. Lo decide `hayBaseDeDatos` en `src/lib/supabase/cliente.ts`.

**Sin base de datos** — se entra escogiendo un caficultor, sin contraseña, y los
datos salen de `src/lib/datos.ts`. Lo que se cambie se guarda en el teléfono y
no sale de ahí. Sirve para mostrarle la app a un productor durante la
prospección, antes de abrirle cuenta.

**Con base de datos** — se entra con correo y contraseña, y lo que el caficultor
cambia queda en la misma base que lee la tienda.

---

## Cómo se compila

Todo el andamiaje está listo; se necesita Android Studio (aporta el SDK y el
JDK 21) y las variables `JAVA_HOME` y `ANDROID_HOME` apuntando ahí.

```bash
npm --prefix plataforma run app:apk
```

Eso hace tres cosas en orden: compila el panel como sitio estático, lo copia al
proyecto de Android y corre Gradle. El resultado queda en:

```
plataforma/android/app/build/outputs/apk/debug/app-debug.apk
```

Para abrir el proyecto en Android Studio —firmar, cambiar el ícono, generar el
`.aab` de Play Store— `npm run app:abrir`.

### Cómo está armada la compilación

El APK no lleva la tienda: solo el panel. Eso no se resuelve filtrando después,
sino en `next.config.ts`, con `APP_MOVIL=1`:

- `pageExtensions: ["movil.tsx"]` hace que la compilación **solo reconozca**
  archivos `*.movil.tsx`. Para ella, las páginas de la tienda no existen: ni
  siquiera se intentan prerenderizar. Por eso el panel se refleja en archivos
  `*.movil.tsx` de tres líneas sobre las páginas reales.
- `output: "export"` porque dentro del teléfono no hay servidor de Next.
- `tsconfig.movil.json` deja fuera del chequeo de tipos las páginas de la
  tienda, que en esa compilación no tienen tipos de ruta generados. El sitio web
  sí las compila y ahí es donde se verifican.

Un detalle que vale la pena conocer: el editor de lotes vive en
`/panel/cafes/editar?id=…` y no en `/panel/cafes/[id]`. Un sitio exportado no
puede tener una página por lote, porque los lotes que el caficultor registre
desde el teléfono no existen al momento de compilar. La forma de esa URL se
decide en un solo lugar, `rutaLote()` en `src/lib/almacen-panel.ts`.

---

## Cómo se conecta a la base de datos

### 1. Crear el proyecto de Supabase

Lo tiene que hacer usted: hay que crear una cuenta, y eso no lo puedo hacer yo.
En [supabase.com](https://supabase.com) → nuevo proyecto, región **East US** (la
más cercana a Colombia en el plan gratuito).

### 2. Llenar `.env.local`

```bash
cp plataforma/.env.example plataforma/.env.local
```

Los valores salen de *Project Settings → API* y *→ Database*. El archivo
explica cuál es cuál. Lo importante:

- `NEXT_PUBLIC_SUPABASE_ANON_KEY` viaja dentro del APK, y eso está bien: un APK
  se descompila, así que cualquier secreto ahí deja de serlo. Lo que protege los
  datos son las políticas RLS.
- `SUPABASE_SERVICE_ROLE_KEY` se salta RLS por completo. Nunca con prefijo
  `NEXT_PUBLIC_`, nunca en el APK.
- `DATABASE_URL` tiene que ser la conexión **directa**, no la del pooler: el
  pooler no soporta las sentencias DDL de las migraciones.

### 3. Migrar y sembrar

```bash
npm --prefix plataforma run db:migrar
npm --prefix plataforma run db:sembrar
```

La primera crea las tablas y aplica las políticas; la segunda mete los seis
caficultores y diez lotes de la maqueta para tener con qué probar. Las dos son
idempotentes.

### 4. Abrirle la cuenta a un caficultor

No hay registro abierto, y es a propósito: al productor se le abre la cuenta
cuando ya se verificó quién es y de qué finca. En el panel de Supabase:

1. *Authentication → Users → Add user*, con su correo y una contraseña que se le
   entrega a él. Copie el UUID que queda.
2. *Table editor → caficultores*, busque su fila y pegue ese UUID en
   `usuario_id`.

Desde ese momento entra con ese correo, desde la app o desde la web, y ve solo
sus lotes.

### 5. Recompilar el APK

```bash
npm --prefix plataforma run app:apk
```

Las llaves se hornean en la compilación, así que un APK compilado sin
`.env.local` queda en modo maqueta para siempre.

---

## Lo que la base hace cumplir sola

Un teléfono es un cliente que no se puede creer: cualquiera puede hablarle a la
API con la llave pública. Por eso las tres reglas que sostienen el modelo están
en `migraciones/0001_politicas.sql` y no en el código de las pantallas.

1. **Un lote no se publica sin carta verificada por un humano.** Las columnas
   `carta_verificado_*` están bloqueadas para el caficultor; solo las escribe el
   equipo. Es el filtro que sostiene la credibilidad de todo el catálogo.
2. **La fecha de tostión la pone el servidor.** Al declarar el tueste, un
   disparador escribe `current_date`. Si la escribiera el teléfono, bastaría
   cambiarle la hora al dispositivo para que un café de un mes apareciera recién
   tostado.
3. **El nivel del catálogo se deriva del puntaje.** Otro disparador, para que la
   app y la web no puedan opinar distinto.

Y las políticas RLS: cada caficultor lee y escribe solo sus lotes; el comprador
ve únicamente los publicados. La condición de visibilidad está escrita una sola
vez, en la función `esta_publicado()`, que es `estaPublicado()` de `negocio.ts`
en SQL.

---

## Trabajar sin señal

En la finca la señal va y viene, y el momento de declarar el tueste es
justamente cuando está en el beneficiadero. Así que la app guarda siempre:

- Cada cambio se aplica en pantalla de una vez y se encola.
- La cola vive en el almacenamiento del teléfono, así que aguanta que cierre la
  app o se quede sin batería.
- Cuando vuelve la señal se vacía en orden, y se detiene en el primer error para
  no dejar al teléfono y a la base contando historias distintas.
- El menú lateral dice en qué va: *Todo guardado en CAFETEANDO*, *N cambios sin
  enviar*, o el error.

El código está en `src/lib/panel/remoto.ts`.

---

## Lo que falta

| Pendiente | Qué implica |
|---|---|
| **La tienda todavía lee de `datos.ts`** | El caficultor ya escribe en la base, pero el catálogo público sigue sirviéndose de los datos simulados. Falta pasar las consultas de `datos.ts` a la base, y eso arrastra el carrito, que hoy resuelve los lotes del lado del cliente |
| **Firmar el APK** | El que se genera es de depuración. Para distribuirlo por fuera de pruebas hay que crear un keystore y firmarlo |
| **Ícono y pantalla de arranque** | Van los de Capacitor por defecto |
| **Recuperación de contraseña** | Hoy la repone el equipo a mano. Con seis productores alcanza |
| **Fotografía** | Sigue pendiente en toda la plataforma, no solo aquí |
