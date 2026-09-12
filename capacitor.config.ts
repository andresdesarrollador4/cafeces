import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Empaquetado del panel del caficultor como aplicación de Android.
 *
 * `webDir` apunta a la salida de `APP_MOVIL=1 next build`: el panel exportado
 * como sitio estático. Adentro del APK no hay servidor de Next — Capacitor
 * sirve esos archivos desde el propio teléfono, así que la app abre sin señal.
 */
const config: CapacitorConfig = {
  appId: "com.cafeteando.caficultor",
  appName: "CAFETEANDO Caficultor",
  webDir: ".next-movil",
  android: {
    // El panel se ve bien sobre fondo claro; el contenido no se pinta debajo
    // de la barra de estado.
    backgroundColor: "#f7f3ec",
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      backgroundColor: "#f7f3ec",
      androidSpinnerStyle: "small",
      spinnerColor: "#8a5a3b",
    },
  },
};

export default config;
