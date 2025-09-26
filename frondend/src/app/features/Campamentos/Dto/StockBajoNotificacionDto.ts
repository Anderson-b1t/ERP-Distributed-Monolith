import { RecepcionBinesDto } from "../../inventarios-bienes/Dto/RecepcionBinesDto";

export interface StockBajoNotificacion {
  tipo: string;
  mensaje: string;
  data: RecepcionBinesDto[]; // o RecepcionBinesDto si corresponde
  fecha: string;
}