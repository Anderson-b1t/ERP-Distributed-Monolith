import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecargaService {
  private _recargar$ = new Subject<void>();
  recargar$ = this._recargar$.asObservable();

  dispararRecarga() {
    this._recargar$.next();
  }
}
