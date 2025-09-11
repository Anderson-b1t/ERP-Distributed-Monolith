import { Injectable } from '@angular/core';
import { NgbDateParserFormatter, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

@Injectable()
export class CustomDateParserFormatter extends NgbDateParserFormatter {
// 🔹 Formato de entrada/salida: dd/MM/yyyy
  override parse(value: string | null): NgbDateStruct | null {
    if (!value) return null;
    const parts = value.trim().split('/');
    if (parts.length === 3) {
      return {
        day: +parts[0],
        month: +parts[1],
        year: +parts[2],
      };
    }
    return null;
  }

  override format(date: NgbDateStruct | null): string {
    return date
      ? `${this.pad(date.day)}/${this.pad(date.month)}/${date.year}`
      : '';
  }

  private pad(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }
}
