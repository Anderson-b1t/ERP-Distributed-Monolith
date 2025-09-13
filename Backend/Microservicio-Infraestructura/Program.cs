using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;
using Microservicio_Infraestructura.Middleware;
using Microservicio_Infraestructura.Repository;
using Microservicio_Infraestructura.Service;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using System.Data;

using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ---------------------
// 1. Configuración JWT (opcional, si usas seguridad)
// ---------------------
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var key = builder.Configuration["Jwt:Key"];
        if (string.IsNullOrEmpty(key))
            throw new ArgumentNullException("La clave JWT no puede ser nula o vacía");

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

// ---------------------
// 2. Repositorios y servicios Dapper
// ---------------------
builder.Services.AddSingleton<DapperContext>();

// ---------------------
// Repositorios
// ---------------------
builder.Services.AddScoped<ITipoSedeRepository, TipoSedeRepository>();
builder.Services.AddScoped<ISedeRepository, SedeRepository>();
builder.Services.AddScoped<ILocalRepository, LocalRepository>();
builder.Services.AddScoped<IPuntoVentaRepository, PuntoVentaRepository>();
builder.Services.AddScoped<IAreaRepository, AreaRepository>();
builder.Services.AddScoped<IAlmacenRepository, AlmacenRepository>();


// ---------------------
// Servicios
// ---------------------
builder.Services.AddScoped<ITipoSedeService, TipoSedeService>();
builder.Services.AddScoped<ISedeService, SedeService>();
builder.Services.AddScoped<ILocalService, LocalService>();
builder.Services.AddScoped<IPuntoVentaService, PuntoVentaService>();
builder.Services.AddScoped<IAreaService, AreaService>();
builder.Services.AddScoped<IAlmacenService, AlmacenService>();

// ---------------------
// 3. Configuración CORS
// ---------------------
var origenesPermitidos = builder.Configuration["OrigenesPermitidos"];
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
    {
        policy.WithOrigins(origenesPermitidos!.Split(','))
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ---------------------
// 4. Controladores y JSON
// ---------------------
builder.Services.AddControllers()
    .AddJsonOptions(opt =>
    {
        opt.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });

// ---------------------
// 5. Swagger/OpenAPI
// ---------------------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "API Microservicio Infraestructura", Version = "v1" });

    // JWT Authorization
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Ingresa 'Bearer {token}' para autenticar"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ---------------------
// 6. Construir app
// ---------------------
var app = builder.Build();

// ---------------------
// 7. Middlewares
// ---------------------
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseMiddleware<ResponseFormattingMiddleware>();

app.UseCors("PermitirFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.UseHttpsRedirection();

// Configuración de archivos estáticos
app.UseStaticFiles(); // Archivos wwwroot

// ---------------------
// 8. Swagger UI
// ---------------------
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "API Microservicio Infraestructura v1");
        c.RoutePrefix = "swagger";
    });
}

// ---------------------
// 9. Mapear controladores
// ---------------------
app.MapControllers();
app.Run();
