import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class IconLoaderService {
  private iconsLoaded = false;
  private maxRetries = 100; // 10 segundos máximo
  private retryCount = 0;
  private loadPromise: Promise<boolean> | null = null;

  constructor() {
    this.ensureIconsLoaded();
  }

  private ensureIconsLoaded(): void {
    // Verificar si Ionicons ya está disponible
    if (typeof (window as any).Ionicons !== 'undefined') {
      this.iconsLoaded = true;
      this.refreshIcons();
      return;
    }

    // Cargar Ionicons de forma más robusta
    this.loadIoniconsRobustly();
  }

  private loadIoniconsRobustly(): void {
    // Intentar cargar desde CDN primero
    this.loadFromCDN().then(() => {
      if (!this.iconsLoaded) {
        // Si falla, intentar cargar localmente
        this.loadLocally();
      }
    }).catch(() => {
      // Si falla CDN, cargar localmente
      this.loadLocally();
    });
  }

  private loadFromCDN(): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.type = 'module';
      script.src = 'https://unpkg.com/ionicons@7.1.0/dist/ionicons/ionicons.esm.js';
      script.onload = () => {
        this.iconsLoaded = true;
        this.refreshIcons();
        resolve();
      };
      script.onerror = () => {
        reject(new Error('Failed to load from CDN'));
      };
      
      document.head.appendChild(script);
    });
  }

  private loadLocally(): void {
    // Crear un script inline con los iconos básicos
    const script = document.createElement('script');
    script.textContent = `
      // Definir Ionicons básicos
      window.Ionicons = {
        add: 'add',
        home: 'home',
        person: 'person',
        settings: 'settings',
        search: 'search',
        close: 'close',
        menu: 'menu',
        arrowBack: 'arrow-back',
        arrowForward: 'arrow-forward',
        qrCode: 'qr-code',
        cart: 'cart',
        list: 'list',
        addCircle: 'add-circle',
        removeCircle: 'remove-circle',
        checkmark: 'checkmark',
        alert: 'alert',
        warning: 'warning',
        information: 'information-circle',
        trash: 'trash',
        edit: 'create',
        save: 'save',
        download: 'download',
        upload: 'upload',
        refresh: 'refresh',
        sync: 'sync',
        wifi: 'wifi',
        cellular: 'cellular',
        batteryFull: 'battery-full',
        batteryHalf: 'battery-half',
        batteryDead: 'battery-dead',
        camera: 'camera',
        image: 'image',
        document: 'document',
        folder: 'folder',
        mail: 'mail',
        call: 'call',
        location: 'location',
        time: 'time',
        calendar: 'calendar',
        heart: 'heart',
        star: 'star',
        thumbsUp: 'thumbs-up',
        thumbsDown: 'thumbs-down',
        share: 'share',
        link: 'link',
        copy: 'copy',
        cut: 'cut',
        paste: 'clipboard',
        print: 'print',
        scan: 'scan',
        barcode: 'barcode',
        qrCodeOutline: 'qr-code-outline',
        qrCodeSharp: 'qr-code-sharp',
        scanOutline: 'scan-outline',
        scanSharp: 'scan-sharp',
        cameraOutline: 'camera-outline',
        cameraSharp: 'camera-sharp',
        imageOutline: 'image-outline',
        imageSharp: 'image-sharp',
        documentOutline: 'document-outline',
        documentSharp: 'document-sharp',
        folderOutline: 'folder-outline',
        folderSharp: 'folder-sharp',
        mailOutline: 'mail-outline',
        mailSharp: 'mail-sharp',
        callOutline: 'call-outline',
        callSharp: 'call-sharp',
        locationOutline: 'location-outline',
        locationSharp: 'location-sharp',
        timeOutline: 'time-outline',
        timeSharp: 'time-sharp',
        calendarOutline: 'calendar-outline',
        calendarSharp: 'calendar-sharp',
        heartOutline: 'heart-outline',
        heartSharp: 'heart-sharp',
        starOutline: 'star-outline',
        starSharp: 'star-sharp',
        thumbsUpOutline: 'thumbs-up-outline',
        thumbsUpSharp: 'thumbs-up-sharp',
        thumbsDownOutline: 'thumbs-down-outline',
        thumbsDownSharp: 'thumbs-down-sharp',
        shareOutline: 'share-outline',
        shareSharp: 'share-sharp',
        linkOutline: 'link-outline',
        linkSharp: 'link-sharp',
        copyOutline: 'copy-outline',
        copySharp: 'copy-sharp',
        cutOutline: 'cut-outline',
        cutSharp: 'cut-sharp',
        pasteOutline: 'clipboard-outline',
        pasteSharp: 'clipboard-sharp',
        printOutline: 'print-outline',
        printSharp: 'print-sharp',
        scanOutline: 'scan-outline',
        scanSharp: 'scan-sharp',
        barcodeOutline: 'barcode-outline',
        barcodeSharp: 'barcode-sharp'
      };
    `;
    
    document.head.appendChild(script);
    this.iconsLoaded = true;
    this.refreshIcons();
  }

  private refreshIcons(): void {
    // Forzar la actualización de los iconos en el DOM
    const icons = document.querySelectorAll('ion-icon');
    
    icons.forEach(icon => {
      const name = icon.getAttribute('name');
      if (name) {
        // Forzar la actualización del icono
        icon.setAttribute('name', name);
        // También actualizar el src si existe
        const src = icon.getAttribute('src');
        if (src) {
          icon.setAttribute('src', src);
        }
      }
    });

    // También actualizar iconos en elementos dinámicos
    setTimeout(() => {
      this.refreshIcons();
    }, 100);
  }

  // Método público para verificar si los iconos están cargados
  areIconsReady(): boolean {
    return this.iconsLoaded;
  }

  // Método para forzar la recarga de iconos si es necesario
  forceRefreshIcons(): void {
    this.refreshIcons();
  }

  // Método para esperar a que los iconos estén listos
  waitForIcons(): Promise<boolean> {
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = new Promise((resolve) => {
      if (this.iconsLoaded) {
        resolve(true);
        return;
      }

      const checkReady = () => {
        if (this.iconsLoaded) {
          resolve(true);
        } else {
          setTimeout(checkReady, 50);
        }
      };

      checkReady();
    });

    return this.loadPromise;
  }

  // Método para verificar si los iconos están funcionando
  checkIconsWorking(): boolean {
    const testIcon = document.createElement('ion-icon');
    testIcon.setAttribute('name', 'home');
    document.body.appendChild(testIcon);
    
    // Verificar si el icono se renderiza correctamente
    const isWorking = testIcon.shadowRoot !== null;
    
    // Limpiar el icono de prueba
    document.body.removeChild(testIcon);
    
    return isWorking;
  }

  // Método para diagnosticar problemas con iconos
  diagnoseIcons(): void {
    console.log('=== Diagnóstico de Iconos ===');
    console.log('Ionicons disponible:', typeof (window as any).Ionicons !== 'undefined');
    console.log('Iconos cargados:', this.iconsLoaded);
    console.log('Iconos funcionando:', this.checkIconsWorking());
    console.log('Iconos en DOM:', document.querySelectorAll('ion-icon').length);
    console.log('=============================');
  }
} 