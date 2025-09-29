using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Middleware;
using Microservicio_Inventarios_Bienes.Repositories;
using Microservicio_Inventarios_Bienes.Repository;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microservicio_Inventarios_Bienes.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.FileProviders;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using OfficeOpenXml;
using Swashbuckle.AspNetCore.SwaggerGen;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// ---------------------
// 1. Configuración de JWT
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
// 2. Servicios (Repositorios y Servicios)
// ---------------------
builder.Services.AddSingleton<DapperContext>();

builder.Services.AddScoped<ICategoriaRepository, CategoriaRepository>();
builder.Services.AddScoped<IBienesRepository, BienesRepository>();
builder.Services.AddScoped<IStockRepository, StockRepository>();
builder.Services.AddScoped<ITipoBienRepository, TipoBienRepository>();
builder.Services.AddScoped<IAsignarBienRepository, AsignarBienRepository>();
builder.Services.AddScoped<IHistorialBienesRepository, HistorialBienesRepository>();
builder.Services.AddScoped<IRecepcionBinesRepository, RecepcionBinesRepository>();
builder.Services.AddScoped<IBienesSedeAlmacenRepository, BienesSedeAlmacenRepository>();
builder.Services.AddScoped<IRecepcionBienesCampamentoRepository, RecepcionBienesCampamentoRepository>();
builder.Services.AddScoped<IBienesCampamentosRepository, BienesCampamentosRepository>();
builder.Services.AddScoped<IStockCampamentoRepository, StockCampamentoRepository>();
builder.Services.AddScoped<IPedidosBienesRepository, PedidosBienesRepository>();
builder.Services.AddScoped<IControlStockCategoriaRepository, ControlStockCategoriaRepository>();
builder.Services.AddScoped<IStockHistorialRepository, StockHistorialRepository>();
builder.Services.AddScoped<IMermaCampamentoRepository, MermaCampamentoRepository>();


builder.Services.AddScoped<ICategoriaService, CategoriaService>();
builder.Services.AddScoped<IBienesService, BienesService>();
builder.Services.AddScoped<IStockService, StockService>();
builder.Services.AddScoped<ITipoBienService, TipoBienService>();
builder.Services.AddScoped<IAsignarBienService, AsignarBienService>();
builder.Services.AddScoped<IHistorialBienesService, HistorialBienesService>();
builder.Services.AddScoped<IRecepcionBinesService, RecepcionBinesService>();
builder.Services.AddScoped<IBienesSedeAlmacenService, BienesSedeAlmacenService>();
builder.Services.AddScoped<IRecepcionBienesCampamentoService, RecepcionBienesCampamentoService>();
builder.Services.AddScoped<IBienesCampamentosService, BienesCampamentosService>();
builder.Services.AddScoped<IStockCampamentoService, StockCampamentoService>();
builder.Services.AddScoped<IPedidosBienesService, PedidosBienesService>();
builder.Services.AddScoped<IControlStockCategoriaService, ControlStockCategoriaService>();
builder.Services.AddScoped<IStockHistorialService, StockHistorialService>();
builder.Services.AddScoped<IMermaCampamentoService, MermaCampamentoService>();

builder.Services.AddHttpClient();

// Configuración de controladores y JSON
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNameCaseInsensitive = true;
    });





// ---------------------
// 2. CORS - Permitir origen Angular
// ---------------------
var origenesPermitidos = builder.Configuration["OrigenesPermitidos"];
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
    {
        policy.WithOrigins(origenesPermitidos!.Split(',')) // separa por coma si hay varios
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ---------------------
// 3. Configuración de Swagger con OpenAPI 3.x
// ---------------------
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "API Microservicio Inventarios",
        Version = "v1",
        Description = "Documentación Swagger para Microservicio de Inventarios"
    });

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

    // Soporte para IFormFile
    c.OperationFilter<SwaggerFileOperationFilter>();
});

// ---------------------
// 4. Configuración EPPlus 8 (uso NO COMERCIAL)
// ---------------------
ExcelPackage.License.SetNonCommercialPersonal("Proyecto ERP Richard Dominick");

// ---------------------
// 5. Construir la aplicación
// ---------------------
var app = builder.Build();

// ---------------------
// 6. Middlewares
// ---------------------
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseMiddleware<ResponseFormattingMiddleware>();

app.UseAuthentication();
app.UseAuthorization();

app.UseHttpsRedirection();

// Configuración de archivos estáticos
app.UseStaticFiles(); // Archivos wwwroot
// ---------------------
// 7. Swagger UI
// ---------------------
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "API Microservicio Inventarios v1");
        c.RoutePrefix = "swagger"; // Acceso: /swagger/index.html
    });
}

// ---------------------
// 8. Mapear controladores y ejecutar
// ---------------------
app.MapControllers();
app.Run();

// ---------------------
// 9. OperationFilter para IFormFile en Swagger
// ---------------------
public class SwaggerFileOperationFilter : IOperationFilter
{
    public void Apply(OpenApiOperation operation, OperationFilterContext context)
    {
        if (context.MethodInfo == null) return;

        var fileParams = context.MethodInfo.GetParameters()
            .Where(p => p.ParameterType == typeof(IFormFile) || p.ParameterType == typeof(IFormFile[]))
            .Where(p => !string.IsNullOrEmpty(p.Name))
            .ToList();

        if (!fileParams.Any()) return;

        operation.RequestBody = new OpenApiRequestBody
        {
            Content = new Dictionary<string, OpenApiMediaType>
            {
                ["multipart/form-data"] = new OpenApiMediaType
                {
                    Schema = new OpenApiSchema
                    {
                        Type = "object",
                        Properties = new Dictionary<string, OpenApiSchema>()
                    }
                }
            }
        };

        foreach (var param in fileParams)
        {
            operation.RequestBody.Content["multipart/form-data"].Schema.Properties[param.Name!] =
                new OpenApiSchema
                {
                    Type = "string",
                    Format = "binary"
                };
        }
    }
}
