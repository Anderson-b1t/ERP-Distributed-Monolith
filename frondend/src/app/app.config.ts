import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),   // Manejo global de errores
    provideZonelessChangeDetection(),       // Angular sin Zone.js
    provideRouter(routes),                  // Tus rutas principales
    provideHttpClient(
      withFetch()                           // 👈 habilita fetch en lugar de XHR
    ),
    provideClientHydration(
      withEventReplay(),                    // Hidratación + replay de eventos
                  // 👈 Oculta los logs en consola
    )
  ]
};
