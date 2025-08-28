import { Component } from '@angular/core';
import {  Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import {  Footer } from '../footer/footer';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [Header, Sidebar, RouterOutlet, RouterModule, CommonModule, Footer],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {}
