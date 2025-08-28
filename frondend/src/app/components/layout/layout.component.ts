import { Component } from '@angular/core';
import {  Header } from 'src/app/components/header/header';
import { Sidebar } from 'src/app/components/sidebar/sidebar';
import {  Footer } from 'src/app/components/footer/footer';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [Header, Sidebar, RouterOutlet, RouterModule, CommonModule, Footer],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export default class LayoutComponent {
 sidebarOpen = false;

 
}
