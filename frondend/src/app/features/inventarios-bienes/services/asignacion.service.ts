import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateAsignarBienDto } from '../Dto/AsignarBienDto';
import { environment } from '@/src/environments/environment';



@Injectable({
  providedIn: 'root',
})
export class AsignarBienService {
     private endpoint = environment.apiURL;
      private Urlbase = `${this.endpoint}AsignarBien`;


  constructor(private http: HttpClient) {}

  createAsignacion(dto: CreateAsignarBienDto): Observable<number> {
    return this.http.post<number>(this.Urlbase, dto);
  }
}
