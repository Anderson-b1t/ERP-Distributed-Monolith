
using Microsoft.AspNetCore.Http;
using System.Text.Json;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Middleware
{
    public class ResponseFormattingMiddleware
    {
        private readonly RequestDelegate _next;

        public ResponseFormattingMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task Invoke(HttpContext context)
        {
            await _next(context);

            // Solo interceptamos si es 204 (NoContent)
            if (context.Response.StatusCode == StatusCodes.Status204NoContent)
            {
                context.Response.ContentType = "application/json";
                context.Response.StatusCode = StatusCodes.Status200OK;

                // Detectar el método HTTP y asignar mensaje
                string mensaje = context.Request.Method switch
                {
                    "DELETE" => "Registro eliminado correctamente ✅",
                    "PUT" => "Registro actualizado correctamente ✅",
                    "PATCH" => "Registro modificado correctamente ✅",
                    "POST" => "Operación realizada correctamente ✅",
                    _ => "Operación completada exitosamente ✅"
                };

                var json = JsonSerializer.Serialize(new
                {
                    success = true,
                    message = mensaje,
                    data = (object?)null
                });

                await context.Response.WriteAsync(json);
            }
        }
    }
}