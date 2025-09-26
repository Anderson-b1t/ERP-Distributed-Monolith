export interface EmpleadoDto {
    
    id_empleado:number;	
    dni:string;	
    nombres:string;	
    apellidos:string;		
    telefono?:string;	
    direccion?:string;		
    correo?:string;		
    fecha_nacimiento:string;		
    foto_url?:string;
}