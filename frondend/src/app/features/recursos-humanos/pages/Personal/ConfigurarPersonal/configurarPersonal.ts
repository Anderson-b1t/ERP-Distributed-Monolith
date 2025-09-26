import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Usuario {
  id_usuario: number;
  id_empleado: number;
  nombre_usuario: string;
  rol: string;
  id_area: number;
  fecha_creacion: string;
  estado: string;
  contrasena: string;
}

interface Empleado {
  id_empleado: number;
  nombres: string;
  apellidos: string;
}

interface Area {
  id_area: number;
  nombre: string;
}

interface Sede {
  id_sede: number;
  nombre: string;
}

@Component({
  selector: 'app-configurar-personal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './configurarPersonal.html',
  styleUrls: ['./configurarPersonal.css'],
})
export class ConfigurarPersonal {
  // pestañas
  activeTab: string = 'configurar';






  

  // roles válidos (mismos que tu constraint CK_usuarios_rol + nuevos)
  rolesPredefinidos: string[] = [
    'AlmaceneroCampamento',
    'Almacenero',
    'Administrador',
    'Supervisor',
    'RH',
    'AdministradorSupremo',
    'Forestal',
    'Logistoca',
    'Economista',
    'Trabajador',
    'Maquinista',
  ];

  // datos simulados
  usuarios: Usuario[] = [
    {
      id_usuario: 1,
      id_empleado: 1,
      nombre_usuario: 'Gabryel',
      rol: 'Administrador',
      id_area: 1,
      fecha_creacion: '2025-08-30',
      estado: 'Activo',
      contrasena: '****',
    },
    {
      id_usuario: 48,
      id_empleado: 2,
      nombre_usuario: 'Luis Anderson',
      rol: 'Almacenero',
      id_area: 7,
      fecha_creacion: '2025-09-01',
      estado: 'Activo',
      contrasena: '****',
    },
  ];

  empleados: Empleado[] = [
    { id_empleado: 1, nombres: 'Danny Gabryel', apellidos: 'Pastor Mantary' },
    { id_empleado: 2, nombres: 'Luis Anderson', apellidos: 'Espiritu Rojas' },
    { id_empleado: 4, nombres: 'Juan', apellidos: 'Lopez Aliaga' },
  ];

  areas: Area[] = [
    { id_area: 1, nombre: 'Gerencia' },
    { id_area: 7, nombre: 'Almacén' },
  ];

  sedes: Sede[] = [
    { id_sede: 1, nombre: 'Sede Central' },
    { id_sede: 2, nombre: 'Sede Campamento' },
  ];

  // objeto para configurar un usuario
  usuarioConfig: any = {
    id_empleado: 0,
    id_area: 0,
    rol: '',
    tipo: 'Trabajador',
    id_sede: 0,
  };

  // === Métodos auxiliares ===
  getNombreArea(id_area: number): string {
    return this.areas.find((a) => a.id_area === id_area)?.nombre || 'Sin área';
  }

  guardarConfiguracion() {
    // ⚡ Lógica de guardado (simulada)
    const empleadoSel = this.empleados.find(
      (e) => e.id_empleado === this.usuarioConfig.id_empleado
    );
    if (!empleadoSel) return;

    const nuevo: Usuario = {
      id_usuario: this.usuarios.length + 1,
      id_empleado: this.usuarioConfig.id_empleado,
      nombre_usuario: empleadoSel.nombres,
      rol: this.usuarioConfig.rol,
      id_area: this.usuarioConfig.id_area,
      fecha_creacion: new Date().toISOString(),
      estado: 'Activo',
      contrasena: '***',
    };

    this.usuarios.push(nuevo);

    // reset
    this.usuarioConfig = {
      id_empleado: 0,
      id_area: 0,
      rol: '',
      tipo: 'Trabajador',
      id_sede: 0,
    };
    this.activeTab = 'lista';
  }

  // generar particularidades
  get resumenUsuarios() {
    return this.areas.map((a) => {
      const usuariosEnArea = this.usuarios.filter((u) => u.id_area === a.id_area);
      const roles = this.rolesPredefinidos.map((rol) => ({
        rol,
        cantidad: usuariosEnArea.filter((u) => u.rol === rol).length,
      }));
      return { area: a.nombre, roles: roles.filter((r) => r.cantidad > 0) };
    });
  }
}
