import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class MensajeService {

  exito(mensaje: string) {
    Swal.fire({
      icon: 'success',
      title: 'Éxito',
      text: mensaje,
      timer: 2500,
      showConfirmButton: false
    });
  }

  error(mensaje: string) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: mensaje,
      timer: 3000,
      showConfirmButton: false
    });
  }

  info(mensaje: string) {
    Swal.fire({
      icon: 'info',
      title: 'Información',
      text: mensaje,
      timer: 2500,
      showConfirmButton: false
    });
  }
    advertencia(mensaje: string) {
    Swal.fire({
      icon: 'warning',
      title: 'Advertencia',
      text: mensaje,
      timer: 3000,
      showConfirmButton: false
    });
  }
  advertenciaConfirmacion(mensaje: string) {
  return Swal.fire({
    icon: 'warning',
    title: 'Advertencia',
    text: mensaje,
    showCancelButton: true,
    confirmButtonText: 'Sí, continuar',
    cancelButtonText: 'Cancelar',
    reverseButtons: true
  });
}

// this.mensaje.advertenciaConfirmacion('¿Está seguro de eliminar este registro?')
//   .then((resultado) => {
//     if (resultado.isConfirmed) {
//       // ✅ Usuario confirmó
//       this.eliminar(id);
//     } else {
//       // ❌ Usuario canceló
//       this.mensaje.info('Operación cancelada');
//     }
//   });


}
