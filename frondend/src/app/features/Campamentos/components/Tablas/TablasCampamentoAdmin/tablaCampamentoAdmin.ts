import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDropdownModule,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-tablaCampamentoAdmin',
  templateUrl: './tablaCampamentoAdmin.html',

  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbDropdownModule, NgbDatepickerModule],
})
export class TablaCampamentoAdminComponet {}
