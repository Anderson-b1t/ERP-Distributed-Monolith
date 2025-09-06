using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class AsignacionMaquinaria
{
    public int IdAsigMaquinaria { get; set; }

    public int IdBienes { get; set; }

    public int IdSede { get; set; }

    public DateOnly FechaAsignacion { get; set; }

    public DateOnly? FechaRetorno { get; set; }
}
