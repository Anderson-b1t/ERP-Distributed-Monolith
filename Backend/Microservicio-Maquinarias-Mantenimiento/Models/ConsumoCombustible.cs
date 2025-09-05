using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class ConsumoCombustible
{
    public int IdConCombustible { get; set; }

    public int IdAsignacionBien { get; set; }

    public int id_bienes { get; set; }

    public decimal CantidadAsignada { get; set; }

    public DateOnly Fecha { get; set; }

    public string? Ruta { get; set; }

    public string? Observaciones { get; set; }
}
