import type { Metadata } from "next";
import Link from "next/link";
import {
  TARIFA_FUNDADOR,
  COMISION_FUNDADOR,
  PUNTAJE_MINIMO,
  APORTE_PLATAFORMA_ENVIO,
} from "@/lib/negocio";
import { pesos } from "@/lib/formato";
import { MarcadorFoto } from "@/components/marcador-foto";
import { GranoDeCafe } from "@/components/marca";

export const metadata: Metadata = {
  title: "Vender su café en CAFETEANDO",
  description:
    "Su marca, su precio, su café. Le construimos la identidad, le publicamos el perfil, le llevamos clientes y le giramos dentro de los 3 días hábiles siguientes al recaudo.",
};

const RECIBE = [
  {
    t: "Su marca construida",
    d: "Logo, identidad visual, perfil digital y la historia de su finca redactada. No una plantilla: una sesión de escucha de hora y media donde usted cuenta cómo trabaja.",
  },
  {
    t: "Un canal con tráfico propio",
    d: "No es un tablón de anuncios donde usted espera. Es un sitio con contenido, posicionamiento y clientes que llegan buscando café de especialidad.",
  },
  {
    t: "Gestión del cobro",
    d: "El cliente le paga a la plataforma y nosotros le giramos. Usted no persigue a nadie ni maneja carteras.",
  },
  {
    t: "Servicio al cliente",
    d: "Las preguntas, los reclamos y el seguimiento de los envíos los atendemos nosotros. Usted se dedica a producir y tostar.",
  },
  {
    t: "Venta antes de tostar",
    d: "Usted sabe cuánto vendió antes de encender el tostador. Nada de producir para bodega.",
  },
  {
    t: "Su café sigue siendo suyo",
    d: "No se lo compramos ni se lo revendemos. Usted tuesta, empaca, rotula y fija su precio. Nosotros aportamos el canal.",
  },
];

const SERVICIOS = [
  {
    servicio: "Perfil, catálogo, preventa, pasarela y servicio al cliente",
    tipo: "Base",
    cobro: `${pesos(TARIFA_FUNDADOR)}/mes + ${COMISION_FUNDADOR * 100}% de comisión`,
  },
  {
    servicio: "Asesoría en identidad de marca y contenido",
    tipo: "Opcional",
    cobro: "Paquetes desde $300.000",
  },
  {
    servicio: "Gestión de despacho con transportadora",
    tipo: "Opcional",
    cobro: `Sin tarifa adicional · la plataforma aporta ${pesos(APORTE_PLATAFORMA_ENVIO)} al envío`,
  },
  {
    servicio: "Punto de entrega para veredas sin cobertura",
    tipo: "Opcional",
    cobro: "Tarifa de manipulación por paquete",
  },
  {
    servicio: "Gestión de carta de cata con aliado certificado",
    tipo: "Opcional",
    cobro: "Costo del aliado + gestión",
  },
  {
    servicio: "Gestión de trámite sanitario y rotulado",
    tipo: "Opcional",
    cobro: "Costo del trámite + gestión",
  },
];

const VINCULACION = [
  { n: "1", t: "Contacto inicial", d: "Llamada o WhatsApp", dur: "15 minutos" },
  {
    n: "2",
    t: "Sesión de escucha",
    d: "Videollamada sobre su historia, su finca, su café y qué quiere transmitir",
    dur: "1 a 1,5 horas",
  },
  {
    n: "3",
    t: "Envío de material",
    d: "Usted manda fotos, carta de cata y ficha técnica",
    dur: "A su ritmo",
  },
  {
    n: "4",
    t: "Diseño",
    d: "Logo, identidad, perfil y textos — trabajo nuestro",
    dur: "8 a 12 horas",
  },
  {
    n: "5",
    t: "Revisión",
    d: "Videollamada de ajustes hasta que quede como usted quiere",
    dur: "1 hora",
  },
  {
    n: "6",
    t: "Publicación",
    d: "Su perfil sale al aire y empieza a vender",
    dur: "—",
  },
];

export default function ParaCaficultores() {
  return (
    <>
      {/* Hero */}
      <header className="border-b border-linea bg-espresso text-crema">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:py-24">
          <div>
            <p className="versalita flex items-center gap-2 text-cobre-claro">
              <GranoDeCafe className="size-3" />
              Para caficultores
            </p>
            <h1 className="titular mt-5 text-[clamp(2.25rem,5.5vw,4rem)]">
              Su marca, su precio, su café.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-crema/75">
              Usted tuesta y empaca. Nosotros le construimos la marca, le
              publicamos el perfil, le llevamos los clientes y le giramos dentro
              de los <strong className="text-crema">3 días hábiles</strong>{" "}
              siguientes al recaudo. El café no deja de ser suyo en ningún
              momento.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#vinculacion"
                className="rounded-md bg-crema px-6 py-3.5 text-espresso transition-colors hover:bg-cobre hover:text-crema"
              >
                Cómo vincularse
              </a>
              <a
                href="#servicios"
                className="rounded-md border border-crema/30 px-6 py-3.5 text-crema transition-colors hover:border-cobre-claro hover:text-cobre-claro"
              >
                Qué cuesta
              </a>
              <Link
                href="/panel"
                className="rounded-md border border-crema/30 px-6 py-3.5 text-crema transition-colors hover:border-cobre-claro hover:text-cobre-claro"
              >
                Ya vendo aquí: entrar al panel
              </Link>
            </div>
          </div>

          <div className="hidden lg:block">
            <MarcadorFoto
              semilla="caficultores-hero"
              etiqueta="EM"
              className="aspect-[4/5] rounded-lg"
            />
          </div>
        </div>
      </header>

      {/* El argumento del pago */}
      <section id="pago" className="scroll-mt-32 border-b border-linea">
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre">Lo que más importa</p>
          <h2 className="titular mt-2 max-w-3xl text-[clamp(1.9rem,4vw,2.75rem)]">
            Le pagamos en 3 días hábiles, no en 45
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-tostado">
            Sabemos con qué nos compara: con la cooperativa, que le paga de
            contado el mismo día. Por eso no le prometemos plazos largos
            disfrazados de innovación.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                t: "El giro se ata al recaudo",
                d: "Dentro de los 3 días hábiles siguientes a la confirmación de entrega conforme y al recaudo efectivo. No a un calendario que nos convenga.",
              },
              {
                t: "El cliente paga por adelantado",
                d: "En el canal en línea el consumidor paga antes del despacho. No hay plazos ni cartera que perseguir.",
              },
              {
                t: "Todo queda trazable",
                d: "Cada venta, cada comisión y cada giro quedan registrados. Usted ve de dónde sale cada peso.",
              },
            ].map((x) => (
              <div key={x.t} className="rounded-lg border border-linea bg-hueso p-6">
                <h3 className="titular text-xl">{x.t}</h3>
                <p className="mt-2.5 leading-relaxed text-tinta-suave">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Qué recibe */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="versalita text-cobre">Qué recibe</p>
        <h2 className="titular mt-2 text-[clamp(1.9rem,4vw,2.75rem)]">
          No es un tablón de anuncios
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-tostado">
          Hay plataformas gratuitas donde usted publica y espera. Esto es otra
          cosa: le construimos la marca y le traemos el cliente.
        </p>

        <div className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {RECIBE.map((r) => (
            <div key={r.t} className="border-t border-linea-fuerte pt-5">
              <h3 className="titular text-xl">{r.t}</h3>
              <p className="mt-2.5 leading-relaxed text-tinta-suave">{r.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Servicios y precios */}
      <section
        id="servicios"
        className="scroll-mt-32 border-y border-linea bg-hueso papel"
      >
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre">Qué cuesta</p>
          <h2 className="titular mt-2 max-w-3xl text-[clamp(1.9rem,4vw,2.75rem)]">
            Usted arma el paquete que necesita
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-tostado">
            Hay una base y hay servicios opcionales. El que ya sabe despachar no
            paga por despacho; el que no sabe, sí. Cada quien paga por lo que
            usa.
          </p>

          <div className="mt-10 overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-linea-fuerte">
                  <th className="versalita py-3 pr-6 text-tinta-suave">
                    Servicio
                  </th>
                  <th className="versalita py-3 pr-6 text-tinta-suave">Tipo</th>
                  <th className="versalita py-3 text-tinta-suave">
                    Cómo se cobra
                  </th>
                </tr>
              </thead>
              <tbody>
                {SERVICIOS.map((s) => (
                  <tr key={s.servicio} className="border-b border-linea">
                    <td className="py-4 pr-6 text-sm text-espresso">
                      {s.servicio}
                    </td>
                    <td className="py-4 pr-6">
                      <span
                        className={`versalita rounded-full px-2.5 py-1 ${
                          s.tipo === "Base"
                            ? "bg-espresso text-crema"
                            : "border border-linea-fuerte text-tostado"
                        }`}
                      >
                        {s.tipo}
                      </span>
                    </td>
                    <td className="py-4 text-sm text-tostado">{s.cobro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tarifa Fundador */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-cobre/35 bg-crema p-8">
              <p className="versalita text-cobre">Tarifa Fundador</p>
              <p className="cifra titular mt-3 text-4xl">
                {pesos(TARIFA_FUNDADOR)}
                <span className="text-lg text-tinta-suave"> / mes</span>
              </p>
              <p className="mt-4 leading-relaxed text-tostado">
                Los primeros 20 caficultores vinculados conservan esta tarifa de
                forma permanente, aunque el precio suba para quienes lleguen
                después. Si en seis meses no ve resultados, se retira sin
                penalidad y sin cláusulas.
              </p>
              <p className="mt-4 text-sm text-tinta-suave">
                Se la cobramos también por una razón sencilla: para saber quién
                va en serio.
              </p>
            </div>

            <div className="rounded-lg border border-linea bg-crema p-8">
              <p className="versalita text-cobre">Comisión por venta</p>
              <p className="cifra titular mt-3 text-4xl">
                {COMISION_FUNDADOR * 100}
                <span className="text-lg text-tinta-suave">%</span>
              </p>
              <p className="mt-4 leading-relaxed text-tostado">
                Sobre el valor de cada venta en el canal en línea. Los
                caficultores fundadores conservan el {COMISION_FUNDADOR * 100}%
                de forma permanente.
              </p>
              <p className="mt-4 text-sm text-tinta-suave">
                Un marketplace que además tuesta, empaca y despacha necesita
                entre 18 y 25%. Aquí usted tuesta, empaca y rotula — por eso la
                comisión está calibrada distinto.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Requisitos */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="versalita text-cobre">Requisitos</p>
        <h2 className="titular mt-2 text-[clamp(1.9rem,4vw,2.75rem)]">
          Qué necesita para publicar
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-tostado">
          El catálogo vale exactamente lo que valga el filtro que le pongamos.
          Por eso estos requisitos no se negocian.
        </p>

        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              t: `Puntaje mínimo ${PUNTAJE_MINIMO} SCA`,
              d: "Umbral internacional de café de especialidad. No publicamos café comercial.",
            },
            {
              t: "Carta de cata del lote",
              d: "De fuente reconocida y correspondiente al lote que se publica. Si no la tiene, se la gestionamos.",
            },
            {
              t: "Café tostado y empacado",
              d: "Con válvula desgasificadora, fecha de tostión visible y sello de seguridad.",
            },
            {
              t: "Frecuencia de tueste",
              d: "Un productor que tuesta cada dos meses no sostiene un canal de venta continua.",
            },
          ].map((r, i) => (
            <li key={r.t} className="rounded-lg border border-linea bg-hueso p-6">
              <span className="cifra titular text-3xl text-cobre">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="titular mt-2.5 text-lg leading-snug">{r.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-tinta-suave">
                {r.d}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Vinculación */}
      <section
        id="vinculacion"
        className="scroll-mt-32 border-y border-linea bg-espresso text-crema"
      >
        <div className="mx-auto max-w-6xl px-4 py-20">
          <p className="versalita text-cobre-claro">Vinculación</p>
          <h2 className="titular mt-2 max-w-3xl text-[clamp(1.9rem,4vw,2.75rem)]">
            Todo se hace a distancia, sin que usted salga de la finca
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-crema/75">
            No necesitamos ir hasta su vereda para empezar. La sesión de escucha
            es por videollamada y el diseño lo hacemos nosotros con el material
            que usted nos envíe.
          </p>

          <ol className="mt-12 space-y-0">
            {VINCULACION.map((p) => (
              <li
                key={p.n}
                className="grid gap-2 border-t border-crema/20 py-5 sm:grid-cols-[3rem_1fr_auto] sm:items-baseline sm:gap-6"
              >
                <span className="cifra titular text-2xl text-cobre-claro">
                  {p.n}
                </span>
                <div>
                  <h3 className="text-lg font-medium">{p.t}</h3>
                  <p className="mt-1 text-sm text-crema/65">{p.d}</p>
                </div>
                <span className="text-sm text-crema/50">{p.dur}</span>
              </li>
            ))}
          </ol>

          <div className="mt-12 border-t border-crema/20 pt-8">
            <p className="max-w-2xl leading-relaxed text-crema/75">
              ¿No tiene fotos buenas de la finca? Le damos una guía de fotografía
              para que las tome con el celular, o contratamos un fotógrafo local
              dentro del paquete completo.
            </p>
          </div>
        </div>
      </section>

      {/* Cierre */}
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="titular text-[clamp(1.9rem,4.5vw,3rem)]">
          Hablemos de su café
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-tostado">
          Una llamada de quince minutos para entender qué produce, cómo lo
          trabaja y si esto le sirve. Sin compromiso y sin letra pequeña.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <span className="cursor-not-allowed rounded-md bg-espresso/40 px-7 py-4 text-crema">
            Escribir por WhatsApp
          </span>
          <Link
            href="/caficultores"
            className="rounded-md border border-linea-fuerte px-7 py-4 text-tostado transition-colors hover:border-cobre hover:text-cobre"
          >
            Ver quiénes ya están
          </Link>
        </div>
        <p className="mt-5 text-xs text-tinta-suave">
          Maqueta visual — el contacto por WhatsApp se conecta en la Fase 1.
        </p>
      </section>
    </>
  );
}
