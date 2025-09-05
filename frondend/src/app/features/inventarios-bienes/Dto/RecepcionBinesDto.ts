export interface RecepcionBinesDto {
   id_Bienes: number;           
  nombre: string;
  marca: string;
  codigo: string;
  cantidadTotal: number;          
  unidad: string;
  fecha: string;
  tipoMovimiento: string; 
  categoriaNombre: string; 
  idCategoria: number | null;  
  imagenBase64: string | null;   
  imagen: string | null;
  descripcion: string| null;
  idAlmacen: number;

}

export interface CreateRecepcionBinesDto {          
  nombre: string;
  marca: string;
  codigo: string;
  cantidadTotal: number;          
  unidad: string;
  fecha: string;
  tipoMovimiento: string; 
  categoriaNombre: string; 
  idCategoria: number | null;   
  imagenBase64: string | null;  //  aca se cambia para su conversion 
  descripcion: string| null;
  idAlmacen: number;
}



export interface UpdateRecepcionBinesDto extends CreateRecepcionBinesDto {}
