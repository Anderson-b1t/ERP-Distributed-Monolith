
using Microservicio_Inventarios_Bienes.Logg_ResponseHandler; // tu ResponseHandler
using Microsoft.AspNetCore.Mvc;


namespace Microservicio_Inventarios_Bienes.Middleware
{
    public class ErrorHandlingMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ErrorHandlingMiddleware> _logger;

        public ErrorHandlingMiddleware(RequestDelegate next, ILogger<ErrorHandlingMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task Invoke(HttpContext context)
        {
            try
            {
                await _next(context); // continuar
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error inesperado");

                context.Response.ContentType = "application/json";

                IActionResult result;

                switch (ex)
                {
                    case KeyNotFoundException:
                        result = ResponseHandler.NotFound(ex.Message);
                        break;

                    case InvalidOperationException:
                        result = ResponseHandler.Conflict(ex.Message);
                        break;

                    case UnauthorizedAccessException:
                        result = ResponseHandler.Unauthorized(ex.Message);
                        break;

                    case ArgumentException:
                        result = ResponseHandler.BadRequest(ex.Message);
                        break;

                    default:
                        result = ResponseHandler.Error("Ocurrió un error interno en el servidor ❌", ex);
                        break;
                }

                // Escribir la respuesta JSON
                var json = System.Text.Json.JsonSerializer.Serialize(((ObjectResult)result).Value);
                context.Response.StatusCode = context.Response.StatusCode; // ya lo setea ResponseHandler
                await context.Response.WriteAsync(json);
            }
        }
    }
}
