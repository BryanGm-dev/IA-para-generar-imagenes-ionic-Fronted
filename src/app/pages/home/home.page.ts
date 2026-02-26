import { Component, OnInit } from '@angular/core';
import { Post } from 'src/app/models/post.model';
import { UtilsService } from 'src/app/services/utils.service';
import { PostDetailComponent } from 'src/app/shared/post-detail/post-detail.component';
import { Posts as defaultPosts } from 'src/assets/data/images';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
})
export class HomePage implements OnInit {
  userPosts: Post[] = [];
  defaultPosts: Post[] = [];
  loading: boolean = false;

  constructor(
    private utilsSvc: UtilsService
  ) { }

  ngOnInit() {
    this.getPosts();  // Cargamos los posts cuando la página se inicializa
  }

  ionViewWillEnter() {
    this.getPosts();  // Cargamos los posts cada vez que la vista entra
  }

  doRefresh(event: any) {
    setTimeout(() => {
      this.getPosts();  // Refrescamos los posts
      event.target.complete();
    }, 2000);
  }

  getPosts() {
    // Cargar publicaciones del usuario desde localStorage
    const storedPosts = localStorage.getItem('userPosts');
    if (storedPosts) {
      this.userPosts = JSON.parse(storedPosts);  // Asigna las publicaciones guardadas a `userPosts`
    } else {
      this.userPosts = [];  // Si no hay publicaciones guardadas, la lista está vacía
    }
    this.defaultPosts = defaultPosts;  // Siempre asignamos las publicaciones predeterminadas
  }

  async showPostDetail(post: Post) {
    await this.utilsSvc.presentModal({
      component: PostDetailComponent,
      componentProps: { post },
      cssClass: 'modal-full-size'
    });
  }
}
