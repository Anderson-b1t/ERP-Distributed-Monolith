import { Injectable } from '@angular/core';
import { NgbDatepickerI18n, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

@Injectable()
export class CalendarioService extends NgbDatepickerI18n {

  // Cambiado para que los días empiecen desde lunes
  getWeekdayLabel(weekday: number): string {
    const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    return weekdays[weekday - 1];  // weekday: 1 = Lunes, 7 = Domingo
  }

  // Devuelve el nombre completo del mes
  getMonthFullName(month: number): string {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return months[month - 1];  // month: 1 = Enero, 12 = Diciembre
  }

  // Devuelve el nombre corto del mes (abreviatura)
  getMonthShortName(month: number): string {
    const monthsShort = [
      'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
      'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
    ];
    return monthsShort[month - 1];  // month: 1 = Ene, 12 = Dic
  }

  // Formato ARIA para la fecha (día, mes, año)
  getDayAriaLabel(date: NgbDateStruct): string {
    return `${date.day} de ${this.getMonthFullName(date.month)} de ${date.year}`;
  }
}
