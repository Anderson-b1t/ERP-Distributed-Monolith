// Representa un stock existente
export interface StockDto {
  id_Stock: number;      // Id del stock
  id_Bienes: number;      // Id del bien asociado
  id_Almacen: number;     // Id del almacén
  cantidad: number;       // Cantidad actual
}

// Para crear un nuevo stock (POST)
export interface CreateStockDto {
  id_Bienes: number;      // Id del bien a registrar
  id_Almacen: number;     // Id del almacén donde se registrará
  cantidad: number;       // Cantidad inicial
}

export interface UpdateStockDto extends CreateStockDto {

}
