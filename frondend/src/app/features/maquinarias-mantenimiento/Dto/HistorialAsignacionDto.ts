export interface HistorialAsignacionDto{

id_historial:number;
id_asignacion_bien:number;	
id_bienes:number;	
nombre_bien:string;	
id_empleado:number;	
nombre_empleado?:string;	
id_almacen:number;	
cantidad_entregada:number;	
fecha_asignacion:string;
fecha_devolucion:string;	
observacion?:string;	
nombre_almacen?:string;

}
