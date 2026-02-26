import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';  // Agregar Router
import { Post } from 'src/app/models/post.model';
import { ImageaiService } from 'src/app/services/imageai.service';
import { UtilsService } from 'src/app/services/utils.service';
import { Posts as defaultPosts } from 'src/assets/data/images';
import { surpriseMePrompts } from 'src/assets/data/surprise-promts';
import { PostDetailComponent } from 'src/app/shared/post-detail/post-detail.component';

@Component({
  selector: 'app-create-images',
  templateUrl: './create-images.page.html',
  styleUrls: ['./create-images.page.scss'],
})
export class CreateImagesPage implements OnInit {
  form = new FormGroup({
    prompt: new FormControl('', Validators.required),
    name: new FormControl('', Validators.required),
  });

  userPosts: Post[] = [];
  defaultPosts: Post[] = [];
  isLoading = false;
  imageUrl: string | null = null;

  constructor(
    private utilsSvc: UtilsService,
    private imageAiSvc: ImageaiService,
    private route: ActivatedRoute,
    private router: Router // Inyectamos Router
  ) {}

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['prompt']) {
        this.form.get('prompt')?.setValue(params['prompt']);
      }
    });

    // Cargar publicaciones del usuario desde localStorage
    const storedPosts = localStorage.getItem('userPosts');
    if (storedPosts) {
      this.userPosts = JSON.parse(storedPosts);
    } else {
      this.userPosts = [];
    }
    // Cargar publicaciones predeterminadas
    this.defaultPosts = defaultPosts;
  }

  submit() {
    if (this.form.invalid || this.isLoading) return;
  
    this.isLoading = true;
    this.utilsSvc.presentLoading();
  
    const prompt = this.form.value.prompt as string;
    const name = this.form.value.name as string;
  
    this.imageAiSvc.sendPrompt(prompt).subscribe({
      next: async (res: any) => {
        this.utilsSvc.dismissLoading();
        this.form.reset();
        this.isLoading = false;
  
        if (res) {
          const imageBlob = res;
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = reader.result as string;
            
            const newPost: Post = {
              prompt: prompt,
              name: name,
              images: [base64data],  // Guardar en base64
            };
  
            this.userPosts.unshift(newPost);
            localStorage.setItem('userPosts', JSON.stringify(this.userPosts));
          };
          reader.readAsDataURL(imageBlob);
        } else {
          console.error('La respuesta no contiene la imagen correctamente.');
        }
      },
      error: (error) => {
        console.error('Error al generar la imagen:', error);
        this.utilsSvc.dismissLoading();
        this.isLoading = false;
  
        this.utilsSvc.presentToast({
          message: 'Hubo un error al generar la imagen.',
          color: 'danger',
          icon: 'alert-circle-outline',
          duration: 2000,
        });
      },
    });
  }
  

  randomPromt() {
    const randomIndex = Math.floor(Math.random() * surpriseMePrompts.length);
    const randomElements = surpriseMePrompts[randomIndex];
    this.form.controls.prompt.setValue(randomElements);
  }

  // Método para mostrar los detalles del post en un modal
  async showPostDetail(post: Post) {
    // Abre un modal con el componente PostDetailComponent
    await this.utilsSvc.presentModal({
      component: PostDetailComponent,  // Usa el componente PostDetailComponent
      componentProps: { post },        // Le pasas el objeto 'post' al modal
      cssClass: 'modal-full-size',     // Clase CSS para el tamaño completo del modal
    });
  }

  clearPrompt() {
    this.form.get('prompt')?.setValue('');
  }

  clearname() {
    this.form.get('name')?.setValue('');
  }

  // En tu componente TypeScript
deleteImage(post: Post, imageToDelete: string) {
  // Remover la imagen del arreglo de imágenes del post
  post.images = post.images.filter(image => image !== imageToDelete);

  // Si el post ya no tiene imágenes, eliminar el post completo
  if (post.images.length === 0) {
    this.userPosts = this.userPosts.filter(p => p !== post);
  }

  // Actualizar el localStorage con la nueva lista de posts
  localStorage.setItem('userPosts', JSON.stringify(this.userPosts));
}

}
