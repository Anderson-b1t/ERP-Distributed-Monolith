using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Middleware;
using Microservicio_Inventarios_Bienes.Repositories;
using Microservicio_Inventarios_Bienes.Repository;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microservicio_Inventarios_Bienes.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 1. Configuración de la autenticación JWT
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

builder.Services.AddScoped<ICategoriaRepository, CategoriaRepository>();
builder.Services.AddScoped<IHistorialBienesRepository, HistorialBienesRepository>();
builder.Services.AddScoped<IBienesRepository, BienesRepository>();
builder.Services.AddScoped<IStockRepository, StockRepository>();
builder.Services.AddScoped<IMovimientosStockRepository, MovimientosStockRepository>();
builder.Services.AddScoped<ITipoBienRepository, TipoBienRepository>();
builder.Services.AddScoped<IAsignarBienRepository, AsignarBienRepository>();

builder.Services.AddScoped<ICategoriaService, CategoriaService>();
builder.Services.AddScoped<IBienesService, BienesService>();
builder.Services.AddScoped<IAsignarBienService, AsignarBienService>();
builder.Services.AddScoped<IStockService, StockService>();
builder.Services.AddScoped<ITipoBienService, TipoBienService>();
builder.Services.AddScoped<IMovimientosStockService, MovimientosStockService>();
builder.Services.AddScoped<IHistorialBienesService, HistorialBienesService>();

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
app.UseMiddleware<ErrorHandlingMiddleware>();  // Si tienes un middleware personalizado para manejar errores
app.UseMiddleware<ResponseFormattingMiddleware>();  // Si tienes un middleware para formatear respuestas

// 4. Middleware de autenticación y autorización
app.UseAuthentication(); // 🔹 Asegúrate que esté antes de UseAuthorization
app.UseAuthorization();  // 🔹 Asegúrate que esté antes de MapControllers

// Configuración de Swagger en desarrollo
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.MapControllers();

app.Run();
