import { Pipe, PipeTransform } from '@angular/core';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

@Pipe({
  name: 'jsonDate',
  standalone: true
})
export class JsonDatePipe implements PipeTransform {
  transform(value: NgbDateStruct | null, format: string = 'dd/MM/yyyy'): string {
    if (!value) return '';
    const date = new Date(value.year, value.month - 1, value.day);

    if (format === 'dd/MM/yyyy') {
      return `${date.getDate().toString().padStart(2, '0')}/${
        (date.getMonth() + 1).toString().padStart(2, '0')
      }/${date.getFullYear()}`;
    }

    // fallback: Intl
    return new Intl.DateTimeFormat('es-PE').format(date);
  }
}
