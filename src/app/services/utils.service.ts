import { Injectable } from '@angular/core';
import { LoadingController, LoadingOptions, ModalController, ModalOptions, ToastController, ToastOptions } from '@ionic/angular';
import { Clipboard } from '@capacitor/clipboard';
import * as fs from 'file-saver';
import { Share } from '@capacitor/share';
import { Filesystem, Directory } from '@capacitor/filesystem';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor(
    private modalController: ModalController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) { }

  // Mostrar carga
  async presentLoading(opts?: LoadingOptions) {
    const loading = await this.loadingController.create(opts);
    await loading.present();
  }

  // Ocultar carga
  async dismissLoading() {
    return await this.loadingController.dismiss();
  }

  // Mostrar modal
  async presentModal(opts: ModalOptions) {
    const modal = await this.modalController.create(opts);
    await modal.present();
  }

  // Compartir imagen en dispositivos móviles
  async shareImageInMobile(url: string) {
    let base64: string;
    const path = `${Date.now()}.jpg`;

    this.presentLoading();

    if (url.includes('https')) {
      base64 = await this.convertUrlToBase64(url) as string;
    } else {
      base64 = url;
    }

    await Filesystem.writeFile({
      path,
      data: base64,
      directory: Directory.Cache
    }).then(async (res) => {
      this.dismissLoading();

      await Share.share({ url: res.uri }).then(() =>
        this.presentToast({
          message: 'Imagen compartida exitosamente.',
          color: 'primary',
          icon: 'share-social-outline',
          duration: 1000
        })
      );
    });

    await Filesystem.deleteFile({
      path,
      directory: Directory.Cache
    });
  }

  // Convertir URL a Base64
  async convertUrlToBase64(url: string) {
    const response = await fetch(url);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }

  // Guardar imagen en la web
  saveImagesInWeb(url: string, description: string) {
    // Reemplaza espacios y caracteres especiales en la descripción para que sea un nombre de archivo válido
    const safeDescription = description.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safeDescription}.png`;  // Cambia a PNG si prefieres ese formato
    fs.saveAs(url, filename);
}

  // Cerrar modal
  dismissModal() {
    return this.modalController.dismiss();
  }

  // Copiar texto al portapapeles
  async copyTopClipboard(text: string) {
    return await Clipboard.write({ string: text });
  }

  // Mostrar toast de notificación
  async presentToast(opts: ToastOptions) {
    const toast = await this.toastController.create(opts);
    toast.present();
  }
}
