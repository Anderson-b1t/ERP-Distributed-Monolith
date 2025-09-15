import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TipoSedeDto } from '../Dto/TipoSedeDto';
import { environment } from '@/src/environments/environment';


@Injectable({
  providedIn: 'root'
})
export class TipoSedeService {
      private endpoint = environment.apiURL;
    private Urlbase = `${this.endpoint}tipoSede`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<TipoSedeDto[]> {
    return this.http.get<TipoSedeDto[]>(this.Urlbase);
  }
}