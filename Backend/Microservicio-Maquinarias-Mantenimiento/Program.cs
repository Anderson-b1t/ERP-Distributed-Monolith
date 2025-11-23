using Microservicio_Maquinarias_Mantenimiento.Repository;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using MicroservicioMaquinariasMantenimiento.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);


// 1. Configuración de la autenticación JWT(aaa)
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
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key))
        };
    });


// 2. Configuración de los servicios (repositorios, servicios, etc.)

builder.Services.AddSingleton<DapperContext>();


builder.Services.AddScoped<IMaquinariaRepository, MaquinariaRepository>();
builder.Services.AddScoped<ICombustibleRepository, CombustibleRepository>();
builder.Services.AddScoped<IRepuestoInsumoRepository, RepuestoInsumoRepository>();
builder.Services.AddScoped<IMantenimientoRepository, MantenimientoRepository>();
builder.Services.AddScoped<IEmpleadosRepository, EmpleadosRepository>();
builder.Services.AddScoped<IAsignacionMaquinaRepository, AsignacionMaquinaRepository>();
builder.Services.AddScoped<IConsumoCombustibleRepository, ConsumoCombustibleRepository>();

builder.Services.AddScoped<IMaquinariaService, MaquinariaService>();
builder.Services.AddScoped<ICombustibleService, CombustibleService>();
builder.Services.AddScoped<IRepuestoInsumoService, RepuestoInsumoService>();
builder.Services.AddScoped<IMantenimientoService, MantenimientoService>();
builder.Services.AddScoped<IEmpleadosService, EmpleadosService>(); 
builder.Services.AddScoped<IAsignacionMaquinaService, AsignacionMaquinaService>();
builder.Services.AddScoped<IConsumoCombustibleService, ConsumoCombustibleService>();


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
        Description = "Ingresa 'Bearer {token}' para autenticar"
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
// 3. Configuración de los Middlewares

// 4. Middleware de autenticación y autorización

// Configuración de Swagger en desarrollo
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();
