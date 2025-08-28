using Microsoft.AspNetCore.Mvc;
namespace Microservicio_Inventarios_Bienes.Logg_ResponseHandler
{
    public static class ResponseHandler
    {
        public static IActionResult Success(object? data = null, string message = "Operación exitosa ✅")
        {
            return new OkObjectResult(new
            {
                success = true,
                message,
                data
            });
        }

        public static IActionResult Created(object? data = null, string message = "Recurso creado correctamente ✅")
        {
            return new ObjectResult(new
            {
                success = true,
                message,
                data
            })
            {
                StatusCode = StatusCodes.Status201Created
            };
        }

        public static IActionResult BadRequest(string message = "La petición no es válida ❌", object? errors = null)
        {
            return new BadRequestObjectResult(new
            {
                success = false,
                message,
                errors
            });
        }

        public static IActionResult Unauthorized(string message = "No autorizado 🔒")
        {
            return new ObjectResult(new
            {
                success = false,
                message
            })
            {
                StatusCode = StatusCodes.Status401Unauthorized
            };
        }

        public static IActionResult Forbidden(string message = "Acceso prohibido 🚫")
        {
            return new ObjectResult(new
            {
                success = false,
                message
            })
            {
                StatusCode = StatusCodes.Status403Forbidden
            };
        }

        public static IActionResult NotFound(string message = "Recurso no encontrado 🔎")
        {
            return new NotFoundObjectResult(new
            {
                success = false,
                message
            });
        }

        public static IActionResult Conflict(string message = "Conflicto detectado ⚠️")
        {
            return new ObjectResult(new
            {
                success = false,
                message
            })
            {
                StatusCode = StatusCodes.Status409Conflict
            };
        }

        public static IActionResult Error(string message = "Error interno en el servidor ❌", Exception? ex = null)
        {
            return new ObjectResult(new
            {
                success = false,
                message,
                error = ex?.Message
            })
            {
                StatusCode = StatusCodes.Status500InternalServerError
            };
        }
    }

}
