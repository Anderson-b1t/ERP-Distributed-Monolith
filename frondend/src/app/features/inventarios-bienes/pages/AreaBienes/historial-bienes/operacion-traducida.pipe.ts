import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'operacionTraducida',
  standalone: true, //  permite usarlo sin declararlo en un módulo
})
export class OperacionTraducidaPipe implements PipeTransform {
  transform(value: string): string {
    switch (value?.toUpperCase()) {
      case 'INSERT':
        return 'Ingreso';
      case 'UPDATE':
        return 'Actualización';
      case 'DELETE':
        return 'Eliminación';
      case 'UPDATE_STOCK':
        return 'Ingreso Stock';
      default:
        return value;
    }
  }
}
