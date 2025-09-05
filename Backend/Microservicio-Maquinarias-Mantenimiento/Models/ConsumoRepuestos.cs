using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class ConsumoRepuestos
{
    public int IdConRepuestos { get; set; }

    public int IdAsignacionBien { get; set; }

    public int id_bienes { get; set; }

    public int Cantidad { get; set; }

    public DateOnly Fecha { get; set; }

    public string? Observaciones { get; set; }
}
