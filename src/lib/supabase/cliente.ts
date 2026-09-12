/**
 * Cliente de Supabase para el navegador y para el APK.
 *
 * Es el mismo objeto en los dos sitios. Dentro del teléfono no hay servidor de
 * Next que haga de intermediario: la aplicación le habla directamente a
 * Supabase con la llave pública, y lo que decide qué puede leer y escribir cada
 * caficultor son las políticas RLS de `migraciones/0001_politicas.sql`.
 *
 * Que la llave pública viaje dentro del APK es correcto. Un APK se puede
 * descompilar, así que cualquier secreto metido ahí deja de serlo — por eso la
 * seguridad vive en la base y no en el cliente.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const llave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/**
 * Falso cuando no hay proyecto de Supabase configurado.
 *
 * Mientras dure la transición, el panel sigue funcionando contra los datos
 * simulados: la maqueta tiene que poder mostrarse a un caficultor aunque no
 * haya base montada todavía.
 */
export const hayBaseDeDatos = Boolean(url && llave);

let instancia: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!hayBaseDeDatos) {
    throw new Error(
      "No hay Supabase configurado. Llene NEXT_PUBLIC_SUPABASE_URL y " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local — ver .env.example.",
    );
  }

  // Una sola conexión por proceso: dos clientes con persistencia de sesión se
  // pisan el token al refrescarlo.
  instancia ??= createClient(url!, llave!, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // El APK no abre por enlaces con token en la URL. La sesión se abre con
      // correo y contraseña, que el equipo entrega durante la vinculación.
      detectSessionInUrl: false,
    },
  });

  return instancia;
}
