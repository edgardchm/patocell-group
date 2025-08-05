import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class IconLoaderService {
  private iconsLoaded = false;

  constructor() {
    this.ensureIconsLoaded();
  }

  private ensureIconsLoaded(): void {
    // Verificar si Ionicons ya está disponible
    if (typeof (window as any).Ionicons !== 'undefined') {
      this.iconsLoaded = true;
      return;
    }

    // Esperar a que Ionicons se cargue
    const checkIcons = () => {
      if (typeof (window as any).Ionicons !== 'undefined') {
        this.iconsLoaded = true;
        // Forzar la actualización de los iconos en el DOM
        this.refreshIcons();
      } else {
        setTimeout(checkIcons, 100);
      }
    };

    checkIcons();
  }

  private refreshIcons(): void {
    // Forzar la actualización de los iconos en el DOM
    const icons = document.querySelectorAll('ion-icon');
    icons.forEach(icon => {
      const name = icon.getAttribute('name');
      if (name) {
        icon.setAttribute('name', name);
      }
    });
  }

  // Método público para verificar si los iconos están cargados
  areIconsReady(): boolean {
    return this.iconsLoaded;
  }

  // Método para forzar la recarga de iconos si es necesario
  forceRefreshIcons(): void {
    this.refreshIcons();
  }
} 