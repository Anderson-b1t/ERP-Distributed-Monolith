using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class Persona
{
    public int IdPersona { get; set; }

    public string? Nombre { get; set; }

    public string? Telefono { get; set; }

    public string? Correo { get; set; }
}
