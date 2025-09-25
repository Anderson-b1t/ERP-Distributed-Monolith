using System;
using System.Collections.Generic;

namespace Microservicio_Inventarios_Bienes.Dtos
{
    
    public class CreateControlStockCategoriaDto
    {
        public int? IdAlmacen { get; set; }
        public int CantidadMinima { get; set; }
        public List<int> ListaCategorias { get; set; } = new List<int>();
    }
    public class UpdateControlStockCategoriaDto
    {
        public int? IdAlmacen { get; set; }                 
        public int CantidadMinima { get; set; }            
        public List<int> ListaCategorias { get; set; } = new List<int>();
    }

   
    public class ControlStockCategoriaDto
    {
        public int IdControlStock { get; set; }           
        public int? IdAlmacen { get; set; }                 
        public int CantidadMinima { get; set; }           
        public List<int> ListaCategorias { get; set; } = new List<int>();
        public DateTime FechaCreacion { get; set; }       
    }
}
