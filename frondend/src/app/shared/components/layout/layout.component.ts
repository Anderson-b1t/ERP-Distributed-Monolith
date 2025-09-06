import { Component, AfterViewInit } from '@angular/core';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [Header, Sidebar, Footer, RouterOutlet, RouterModule, CommonModule],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css'],
})
export class LayoutComponent implements AfterViewInit {
  homeUrl: string = '/';

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit() {
    // Evita ExpressionChangedAfterItHasBeenCheckedError
    setTimeout(() => {
      this.homeUrl = '/';
      this.cdr.detectChanges();
    });
  }
}
