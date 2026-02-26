import { Component, Input, OnInit } from '@angular/core';
import { Platform, ModalController,AlertController  } from '@ionic/angular';
import { Post } from 'src/app/models/post.model';
import { UtilsService } from 'src/app/services/utils.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-post-detail',
  templateUrl: './post-detail.component.html',
  styleUrls: ['./post-detail.component.scss'],
})
export class PostDetailComponent implements OnInit {

  @Input() post!: Post;
  @Input() isNew!: boolean;
  @Input() isModal: boolean = false;

  selectedImage: string = '';
  userPosts: Post[] = [];

  constructor(
    public platform: Platform,
    private utilsSvc: UtilsService,
    private router: Router,
    private modalController: ModalController,
    private alertController: AlertController
  ) { }

  ngOnInit() {
    if (this.post.images && this.post.images.length > 0) {
      this.selectedImage = this.post.images[0];
    }

    // Cargar userPosts desde localStorage
    const storedPosts = localStorage.getItem('userPosts');
    if (storedPosts) {
      this.userPosts = JSON.parse(storedPosts);
    }
  }

  // Método para guardar o compartir imágenes
  saveImages() {
    if (this.platform.is('capacitor')) {
      this.utilsSvc.shareImageInMobile(this.selectedImage);
    } else {
      this.utilsSvc.saveImagesInWeb(this.selectedImage, this.post.prompt);
    }
  }

  // Método para copiar el prompt al portapapeles
  copyPromptTopClipboard() {
    this.utilsSvc.copyTopClipboard(this.post.prompt);
    this.utilsSvc.presentToast({
      message: 'Copiado en portapapeles',
      icon: 'clipboard-outline',
      duration: 1000,
      color: 'primary'
    });
  }

  // Método para editar el post
  async editPost() {
    if (this.isModal) {
      // Mostrar una alerta para indicar que el usuario debe cerrar el modal
      const alert = await this.alertController.create({
        header: 'Atención',
        message: 'Cierra esta pestaña para continuar.',
        buttons: ['OK']
      });
  
      await alert.present();
    } else {
      // Si no es un modal, redirige a 'create-images' pasando el prompt
      this.router.navigate(['/create-images'], {
        queryParams: {
          prompt: this.post.prompt
        }
      });
    }
  }

  // Método para eliminar la imagen seleccionada
  deleteSelectedImage() {
    if (confirm('¿Estás seguro de que deseas eliminar esta imagen?')) {
      // Filtrar la imagen seleccionada del arreglo de imágenes del post
      this.post.images = this.post.images.filter(image => image !== this.selectedImage);
  
      // Si el post ya no tiene imágenes, eliminar el post completo de userPosts
      if (this.post.images.length === 0) {
        this.userPosts = this.userPosts.filter(p => p !== this.post);
      } else {
        // Actualizar el post en userPosts con el nuevo arreglo de imágenes
        const index = this.userPosts.findIndex(p => p === this.post);
        if (index !== -1) {
          this.userPosts[index] = this.post;
        }
        // Actualizar la imagen seleccionada, si hay más imágenes
        this.selectedImage = this.post.images[0] || '';  // Asegúrate de no dejar una referencia a una imagen vacía
      }
  
      // Actualizar el localStorage con la nueva lista de posts
      localStorage.setItem('userPosts', JSON.stringify(this.userPosts));
  
      // Cerrar el modal si ya no hay imágenes en el post
      if (this.post.images.length === 0) {
        this.dismissModal({ updated: true });
      }
    }
  }
  
  
  // Método para cerrar el modal y pasar datos al componente padre
  dismissModal(data?: any) {
    this.modalController.dismiss(data);
  }
  
  
}
