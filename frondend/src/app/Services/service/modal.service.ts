// modal.service.ts
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ModalService {
private abrirAsignacionBienSource = new Subject<void>();
  abrirAsignacionBien$ = this.abrirAsignacionBienSource.asObservable();

  abrirAsignacionBien() {
    this.abrirAsignacionBienSource.next();
  }
}
