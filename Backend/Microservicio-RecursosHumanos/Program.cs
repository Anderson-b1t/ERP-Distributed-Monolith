using Microservicio_RecursosHumanos.Data;
using Microservicio_RecursosHumanos.Middleware;
using Microservicio_RecursosHumanos.Repository;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Repository.Repository;
using Microservicio_RecursosHumanos.Service;
using Microservicio_RecursosHumanos.Service.IService;
using Microservicio_RecursosHumanos.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Microsoft.Extensions.FileProviders;
using System.IO;

var builder = WebApplication.CreateBuilder(args);


var logger = LoggerFactory.Create(loggingBuilder =>
{
    loggingBuilder.AddConsole();
}).CreateLogger("Startup");

logger.LogInformation("Ruta de uploads: {Path}",
    Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "uploads"));


// Configuración de autenticación JWT para validar el token recibido del API Gateway
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var key = builder.Configuration["Jwt:Key"];
        if (string.IsNullOrEmpty(key))
        {
            throw new ArgumentNullException("La clave JWT no puede ser nula o vacía");
        }

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true, // Validar el emisor
            ValidateAudience = true, // Validar la audiencia
            ValidateLifetime = true, // Validar la expiración del token
            ValidateIssuerSigningKey = true, // Validar la clave de firma
            ValidIssuer = builder.Configuration["Jwt:Issuer"], // Emisor esperado
            ValidAudience = builder.Configuration["Jwt:Audience"], // Audiencia esperada
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)) // Clave de firma
        };

        // En caso de que se use HTTPS, puedes forzar que solo se usen tokens por HTTPS
        options.RequireHttpsMetadata = true;
    });

// Registrar los servicios (repositorios, servicios, etc.)
builder.Services.AddSingleton<DapperContext>();

// Repositorios y servicios para el microservicio de recursos humanos
builder.Services.AddScoped<IEmpleadoAreaRepository, EmpleadoAreaRepository>();
builder.Services.AddScoped<IEmpleadosRepository, EmpleadosRepository>();
builder.Services.AddScoped<IUsuariosRepository, UsuariosRepository>();
builder.Services.AddScoped<IUsuarioAlmacenRepository, UsuarioAlmacenRepository>();
// (otros repositorios aquí)

// Servicios para el microservicio de recursos humanos
builder.Services.AddScoped<IEmpleadoAreaService, EmpleadoAreaService>();
builder.Services.AddScoped<IEmpleadosService, EmpleadosService>();
builder.Services.AddScoped<IUsuariosService, UsuariosService>();
builder.Services.AddScoped<IUsuarioAlmacenService, UsuarioAlmacenService>();
// (otros servicios aquí)

// Configuración de controllers y Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Description = "Ingresa 'Bearer {token}'"
    });

    c.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

// Middlewares: Manejo de errores y formato de respuestas
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseMiddleware<ResponseFormattingMiddleware>();

// Swagger en desarrollo
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}


app.UseStaticFiles();
// Configurar archivos estáticos específicos para las imágenes de los empleados
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(
        Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads")),
    RequestPath = "/uploads" // Esto hace que las imágenes estén accesibles en /uploads/empleados
});



Console.WriteLine(
    Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "uploads")
);

app.UseHttpsRedirection();

// Autenticación y autorización
app.UseAuthentication(); // Asegúrate de que esté antes de UseAuthorization
app.UseAuthorization();  // Permitir el acceso a rutas protegidas

// Mapeo de los controladores
app.MapControllers();

app.Run();
