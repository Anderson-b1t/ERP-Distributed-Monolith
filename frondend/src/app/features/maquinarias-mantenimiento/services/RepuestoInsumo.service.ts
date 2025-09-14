import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeService } from './eventos.service';

@Injectable({
  providedIn: 'root'
})
export class RepuestoInsumoService {
  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}Maquinaria`;

  constructor(private http: HttpClient, private mensaje: MensajeService) {}
  
}
