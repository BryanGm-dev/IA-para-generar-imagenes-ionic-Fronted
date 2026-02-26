import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ImageaiService {

  private apiUrl = 'http://localhost:8080/generate-image'; // URL ajustada al endpoint de tu backend

  constructor(private http: HttpClient) { }

  sendPrompt(prompt: string): Observable<any> {
    const body = { prompt }; // Aquí estamos usando 'prompt' en lugar de 'inputs'
    return this.http.post(this.apiUrl, body, {
      responseType: 'blob',  // Establecer el tipo de respuesta como 'blob' para obtener la imagen binaria
    });
  }
}
