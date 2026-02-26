import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { PostDetailComponent } from './shared/post-detail/post-detail.component';  // Importa el componente de detalle

const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    loadChildren: () => import('./pages/home/home.module').then( m => m.HomePageModule)
  },
  {
    path: 'create-images',
    loadChildren: () => import('./pages/create-images/create-images.module').then( m => m.CreateImagesPageModule)
  },
  {
    path: 'post-detail',  
    component: PostDetailComponent  // Componente para mostrar el detalle
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
