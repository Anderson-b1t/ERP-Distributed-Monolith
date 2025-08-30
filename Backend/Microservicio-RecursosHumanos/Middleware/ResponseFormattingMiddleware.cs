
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

            // Si el endpoint devolvió 204 (No Content), lo transformamos
            if (context.Response.StatusCode == StatusCodes.Status204NoContent)
            {
                context.Response.ContentType = "application/json";
                context.Response.StatusCode = StatusCodes.Status200OK; // opcional: usar 200 en vez de 204

                var json = JsonSerializer.Serialize(new
                {
                    success = true,
                    message = "Registro eliminado correctamente ✅",
                    data = (object?)null
                });

                await context.Response.WriteAsync(json);
            }
        }
    }
}