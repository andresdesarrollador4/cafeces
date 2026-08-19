import type { Metadata } from "next";
import Link from "next/link";
import {
  DIAS_FRESCURA_GRANO,
  DIAS_FRESCURA_MOLIDO,
  DIAS_RECIEN_TOSTADO,
  PUNTAJE_MINIMO,
  PUNTAJE_RESERVA,
  UMBRAL_ENVIO_GRATIS,
} from "@/lib/negocio";
import { pesos } from "@/lib/formato";
import { InsigniaPuntaje } from "@/components/insignias";

export const metadata: Metadata = {
  title: "Cómo funciona",
  description:
    "El café se tuesta después de que usted lo compra. Así funciona la preventa por calendario de tostión, la promesa de frescura y los dos niveles del catálogo.",
};

const PASOS = [
  {
    n: "01",
    titulo: "El caficultor publica su calendario de tostión",
    texto:
      "Anuncia la fecha exacta en que va a encender el tostador y cuántas bolsas va a sacar de ese lote. No es una estimación: es un compromiso con fecha.",
  },
  {
    n: "02",
    titulo: "Se abre la preventa de ese lote",
    texto:
      "El café aparece en el catálogo con su cupo. Cuando decimos “quedan 12 bolsas”, quedan doce: el cupo es real y por eso se agota.",
  },
  {
    n: "03",
    titulo: "Usted reserva y paga por anticipado",
    texto:
      "Su pago queda registrado en la plataforma. El caficultor sabe cuánto va a vender antes de gastar un peso en tostar.",
  },
  {
    n: "04",
    titulo: "Se cierra la preventa y se tuesta lo vendido",
    texto:
      "Ni un gramo de más. No hay bodega, no hay inventario, no hay café esperando comprador ni café venciéndose en un estante.",
  },
  {
    n: "05",
    titulo: "Se empaca, se rotula y se despacha",
    texto:
      "Con la fecha de tostión impresa, empaque con válvula desgasificadora y sello de seguridad. Si pidió molido, se muele en este momento y no antes.",
  },
  {
    n: "06",
    titulo: "Llega a su casa recién tostado",
    texto: `Entre el día 3 y el 5 después del tueste — dentro de la ventana de "Recién tostado". Usted compara la fecha de la bolsa con la del sitio.`,
  },
];

const PREGUNTAS = [
  {
    p: "¿Por qué demora entre 8 y 12 días?",
    r: "Porque cuando usted compra, el café todavía no está tostado. Esa espera es exactamente lo que hace posible que llegue fresco: no hay stock, hay un caficultor que va a tostar el día que anunció con la cantidad que se vendió.",
  },
  {
    p: "¿Y si el lote no alcanza el cupo mínimo?",
    r: "El caficultor tiene tres salidas posibles: tostar igual, aplazar al siguiente tueste o cancelar y reembolsar. La regla se comunica antes de cerrar la preventa y el dinero nunca queda en el aire.",
  },
  {
    p: "¿Quién tuesta el café?",
    r: "El caficultor, siempre. CAFETEANDO no tuesta ni empaca. El café no cambia de dueño hasta que llega a sus manos, y eso es deliberado: el productor conserva el control de su producto y una parte mucho mayor del valor.",
  },
  {
    p: "¿Cómo sé que la fecha de tostión es real?",
    r: "El caficultor declara el tueste desde la plataforma, con registro de fecha y hora del sistema y foto de la etiqueta del lote. La desviación entre la fecha prometida y la ejecutada queda registrada. Sin ese control, la promesa de frescura no valdría nada.",
  },
  {
    p: "¿Puedo pedir café de varias fincas en un mismo pedido?",
    r: "Sí. Cada caficultor tuesta y despacha el suyo, así que los paquetes pueden llegar en fechas distintas — cada uno recién tostado, que es el punto.",
  },
  {
    p: "¿Grano o molido?",
    r: `Recomendamos grano: conserva el aroma mucho más tiempo. Si pide molido, lo molemos justo antes de despachar, pero la promesa de frescura se acorta a ${DIAS_FRESCURA_MOLIDO} días en lugar de ${DIAS_FRESCURA_GRANO}. Manejamos una sola molienda media, apta para la mayoría de métodos caseros.`,
  },
];

export default function ComoFunciona() {
  return (
    <>
      <header className="border-b border-linea bg-hueso papel">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <p className="versalita text-cobre">El proceso</p>
          <h1 className="titular mt-2 max-w-3xl text-[clamp(2.25rem,5.5vw,3.75rem)]">
            Cómo funciona CAFETEANDO
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-tostado">
            Casi todo el café que se vende en Colombia lleva meses empacado y no
            dice cuándo fue tostado. Aquí el orden está invertido: primero se
            vende, después se tuesta. Todo lo demás sale de esa decisión.
          </p>
        </div>
      </header>

      {/* Pasos */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="titular text-[clamp(1.75rem,3.5vw,2.5rem)]">
          De su pedido a su taza
        </h2>

        <ol className="mt-12 grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {PASOS.map((paso) => (
            <li key={paso.n} className="border-t border-linea-fuerte pt-5">
              <span className="cifra titular text-4xl text-cobre">{paso.n}</span>
              <h3 className="titular mt-3 text-xl leading-snug">
                {paso.titulo}
              </h3>
              <p className="mt-2.5 leading-relaxed text-tinta-suave">
                {paso.texto}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Frescura */}
      <section
        id="frescura"
        className="scroll-mt-32 border-y border-linea bg-espresso text-crema"
      >
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre-claro">La promesa</p>
          <h2 className="titular mt-2 max-w-3xl text-[clamp(1.9rem,4vw,2.75rem)]">
            Ningún café con más de {DIAS_FRESCURA_GRANO} días de tostado
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-crema/75">
            Es la única promesa del sitio que se puede comprobar sin creernos
            nada: la fecha va impresa en la bolsa y publicada en la ficha del
            café. Si no coinciden, la promesa se rompió.
          </p>

          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-crema/25">
                  <th className="versalita py-3 pr-4 font-semibold text-crema/60">
                    Presentación
                  </th>
                  <th className="versalita py-3 pr-4 font-semibold text-crema/60">
                    Etiqueta “Recién tostado”
                  </th>
                  <th className="versalita py-3 pr-4 font-semibold text-crema/60">
                    Vigencia de la promesa
                  </th>
                  <th className="versalita py-3 font-semibold text-crema/60">
                    Momento de molienda
                  </th>
                </tr>
              </thead>
              <tbody className="text-sm">
                <tr className="border-b border-crema/10">
                  <td className="py-4 pr-4 font-medium">En grano</td>
                  <td className="py-4 pr-4 text-crema/75">
                    Primeros {DIAS_RECIEN_TOSTADO} días
                  </td>
                  <td className="py-4 pr-4 text-crema/75">
                    Hasta {DIAS_FRESCURA_GRANO} días
                  </td>
                  <td className="py-4 text-crema/75">No aplica</td>
                </tr>
                <tr>
                  <td className="py-4 pr-4 font-medium">Molido</td>
                  <td className="py-4 pr-4 text-crema/75">
                    Ventana más corta
                  </td>
                  <td className="py-4 pr-4 text-crema/75">
                    Hasta {DIAS_FRESCURA_MOLIDO} días
                  </td>
                  <td className="py-4 text-crema/75">
                    Al despachar, nunca antes
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="mt-8 max-w-2xl border-l-2 border-cobre-claro pl-5 leading-relaxed text-crema/75">
            El grano conserva su aroma mucho más tiempo. Si prefiere molido, lo
            molemos justo antes de enviarlo — pero recomendamos consumirlo
            dentro de las dos semanas siguientes.
          </p>
        </div>
      </section>

      {/* Niveles */}
      <section id="niveles" className="mx-auto max-w-6xl scroll-mt-32 px-4 py-20">
        <p className="versalita text-cobre">El catálogo</p>
        <h2 className="titular mt-2 max-w-3xl text-[clamp(1.9rem,4vw,2.75rem)]">
          Dos niveles, y el puntaje siempre visible
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-tostado">
          Todo lo que pasa de {PUNTAJE_MINIMO} puntos es café de especialidad —
          ese es el umbral internacional. Dentro de esa franja hay diferencias
          reales, así que el catálogo se separa en dos niveles en lugar de
          esconderlas.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[
            {
              nombre: "Selección Origen",
              rango: `${PUNTAJE_MINIMO} – 83,9 puntos SCA`,
              ejemplo: 82.5,
              desc: "Café de especialidad trazable, de finca identificada y con carta de cata. Es la puerta de entrada al catálogo, no un café de segunda.",
              destacado: false,
            },
            {
              nombre: "Selección Reserva",
              rango: `${PUNTAJE_RESERVA} en adelante`,
              ejemplo: 87.25,
              desc: "Compite de tú a tú con el estándar más alto del mercado colombiano. Lotes separados, procesos cuidados y perfiles de taza definidos.",
              destacado: true,
            },
          ].map((n) => (
            <article
              key={n.nombre}
              className={`rounded-lg border p-8 ${
                n.destacado
                  ? "border-oro/40 bg-oro-claro/40"
                  : "border-linea-fuerte bg-hueso"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="titular text-2xl">{n.nombre}</h3>
                  <p className="cifra mt-1 text-sm text-tinta-suave">
                    {n.rango}
                  </p>
                </div>
                <InsigniaPuntaje valor={n.ejemplo} />
              </div>
              <p className="mt-4 leading-relaxed text-tostado">{n.desc}</p>
              <Link
                href={`/cafes?nivel=${n.destacado ? "reserva" : "origen"}`}
                className="mt-6 inline-block text-sm text-cobre underline underline-offset-4 hover:text-espresso"
              >
                Ver estos cafés
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-lg border border-linea bg-crema p-8">
          <h3 className="titular text-xl">
            El nivel es una ubicación. El puntaje es la prueba.
          </h3>
          <p className="mt-3 max-w-3xl leading-relaxed text-tostado">
            Por eso el puntaje va impreso en cada producto junto a la carta de
            cata: quién la emitió, cuándo y con qué resultado. Solo se aceptan
            cartas de catadores Q Grader certificados, laboratorios de
            cooperativas o trilladoras reconocidas, Almacafé, o el laboratorio
            aliado de la plataforma.
          </p>
          <p className="mt-4 max-w-3xl leading-relaxed text-tostado">
            La carta pertenece al lote, no al productor: cada cosecha cambia el
            perfil de taza, así que lote nuevo, carta nueva. Y nadie publica sin
            que alguien del equipo verifique que la carta existe, viene de fuente
            reconocida y corresponde al lote publicado.
          </p>
        </div>
      </section>

      {/* Envíos */}
      <section className="border-y border-linea bg-hueso papel">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre">Envíos</p>
          <h2 className="titular mt-2 text-[clamp(1.9rem,4vw,2.75rem)]">
            Cómo llega su café
          </h2>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {[
              {
                t: "Envío gratis",
                d: `En pedidos desde ${pesos(UMBRAL_ENVIO_GRATIS)}. Por debajo de ese valor el costo del despacho se calcula según la ciudad de destino.`,
              },
              {
                t: "Tiempos",
                d: "Café ya tostado: 3 a 5 días hábiles. Café en preventa: 8 a 12 días, contados desde la compra hasta la entrega.",
              },
              {
                t: "Cobertura",
                d: "Todo el país. Los caficultores en veredas sin cobertura de transportadora entregan en un punto y el café sale el mismo día.",
              },
            ].map((e) => (
              <div key={e.t} className="border-t border-linea-fuerte pt-5">
                <h3 className="titular text-xl">{e.t}</h3>
                <p className="mt-2.5 leading-relaxed text-tinta-suave">{e.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Preguntas */}
      <section className="mx-auto max-w-3xl px-4 py-20">
        <h2 className="titular text-[clamp(1.75rem,3.5vw,2.5rem)]">
          Preguntas frecuentes
        </h2>

        <dl className="mt-10">
          {PREGUNTAS.map((q) => (
            <div key={q.p} className="border-b border-linea py-7 first:pt-0">
              <dt className="titular text-xl leading-snug">{q.p}</dt>
              <dd className="mt-3 leading-relaxed text-tostado">{q.r}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href="/cafes"
            className="rounded-md bg-espresso px-6 py-3.5 text-crema transition-colors hover:bg-cobre"
          >
            Ver el catálogo
          </Link>
          <Link
            href="/calendario"
            className="rounded-md border border-linea-fuerte px-6 py-3.5 text-tostado transition-colors hover:border-cobre hover:text-cobre"
          >
            Próximos tuestes
          </Link>
        </div>
      </section>
    </>
  );
}
