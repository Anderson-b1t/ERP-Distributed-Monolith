export interface ConCombustible2Dto {

idConCombustible:number;
id_maquina:number;
id_asignacion_bien:number;	
id_combustible:number;
cantidadAsignada:number;
fecha:string;	
ruta?:string;	
observaciones?:string;
}


export interface ConCombustibleDto {
  idConCombustible: number;
  id_Maquina: number;
  nombreMaquina: string;          // 👈 NUEVO
  id_Asignacion_Bien: number;
  id_Combustible: number;
  nombreCombustible: string;      // 👈 NUEVO
  unidad: string;                 // 👈 NUEVO
  cantidadAsignada: number;
  fecha: string;
  ruta?: string;
  observaciones?: string;
  nombreEmpleadoActual?:string;
}



export interface RegConCombustibleDto{
// idConCombustible:number;
// idAsignacionBien:number;	
id_maquina:number;
id_combustible:number;
cantidadAsignada:number;
fecha:string;	
ruta?:string;	
observaciones?:string;
}

