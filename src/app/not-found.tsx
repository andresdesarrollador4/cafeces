import Link from "next/link";
import { GranoDeCafe } from "@/components/marca";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-32 text-center">
      <GranoDeCafe className="mx-auto size-10 text-cobre" />
      <h1 className="titular mt-8 text-[clamp(2rem,5vw,3rem)]">
        Esta página no existe
      </h1>
      <p className="mt-4 text-lg text-tostado">
        Puede que el lote ya se haya agotado o que la dirección esté mal
        escrita. El catálogo es pequeño por diseño y cambia con cada tueste.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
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
    </div>
  );
}
