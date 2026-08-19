import type { Metadata } from "next";
import { caficultores } from "@/lib/datos";
import { TarjetaCaficultor } from "@/components/tarjeta-caficultor";

export const metadata: Metadata = {
  title: "Los caficultores",
  description:
    "Conozca a los caficultores del Eje Cafetero que producen y tuestan el café de CAFETEANDO. Cada uno con su finca, su vereda y su forma de trabajar.",
};

export default function Caficultores() {
  const municipios = new Set(caficultores.map((c) => c.municipio));
  const alturaPromedio = Math.round(
    caficultores.reduce((s, c) => s + c.altitudMsnm, 0) / caficultores.length,
  );

  return (
    <>
      <header className="border-b border-linea bg-hueso papel">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <p className="versalita text-cobre">Quién produce</p>
          <h1 className="titular mt-2 text-[clamp(2.25rem,5vw,3.5rem)]">
            Los caficultores
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-tostado">
            No son proveedores anónimos detrás de una marca. Cada café del
            catálogo lleva el nombre de quien lo sembró, lo recogió, lo benefició
            y lo tostó — con su finca, su vereda y su manera de trabajar.
          </p>

          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6 border-t border-linea pt-8">
            {[
              { v: String(caficultores.length), t: "caficultores vinculados" },
              { v: String(municipios.size), t: "municipios del Eje Cafetero" },
              {
                v: alturaPromedio.toLocaleString("es-CO"),
                t: "msnm de altura promedio",
              },
            ].map((d) => (
              <div key={d.t}>
                <dt className="cifra titular text-3xl text-espresso">{d.v}</dt>
                <dd className="mt-1 text-sm text-tinta-suave">{d.t}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {caficultores.map((c) => (
            <TarjetaCaficultor key={c.id} caficultor={c} />
          ))}
        </div>
      </div>
    </>
  );
}
