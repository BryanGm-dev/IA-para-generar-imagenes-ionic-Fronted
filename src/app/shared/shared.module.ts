import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { PostDetailComponent } from './post-detail/post-detail.component';
import { HeaderComponent } from './header/header.component';



@NgModule({
  declarations: [
    HeaderComponent,
    PostDetailComponent
  ],
  exports: [
    ReactiveFormsModule,
    HeaderComponent,
    PostDetailComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    RouterModule,]
})
export class SharedModule { }
