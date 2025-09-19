using MicroservicioAuth.Data;
using MicroservicioAuth.Middleware;
using MicroservicioAuth.Repository;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service;
using MicroservicioAuth.Service.IService;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 🔹 Registrar DapperContext
builder.Services.AddSingleton<DapperContext>();

// 🔹 Repositorios
builder.Services.AddScoped<IAuthRepository, AuthRepository>();
builder.Services.AddScoped<ILoginLogsRepository, LoginLogsRepository>();
builder.Services.AddScoped<IPasswordResetsRepository, PasswordResetsRepository>();

// 🔹 Servicios
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ILoginLogsService, LoginLogsService>();
builder.Services.AddScoped<IPasswordResetsService, PasswordResetsService>();

// 🔹 Registrar HttpClient para comunicarse con el microservicio de Recursos Humanos
builder.Services.AddHttpClient("RHService", client =>
{
    client.BaseAddress = new Uri("https://localhost:7264/"); // URL base del microservicio RH
    client.DefaultRequestHeaders.Add("Accept", "application/json");
});

// 🔹 JWT Authentication
var secretKey = builder.Configuration["Jwt:Key"]; // Obtener la clave desde la configuración
var issuer = builder.Configuration["Jwt:Issuer"]; // Obtener el Issuer desde la configuración
var audience = builder.Configuration["Jwt:Audience"]; // Obtener el Audience desde la configuración

if (string.IsNullOrEmpty(secretKey) || string.IsNullOrEmpty(issuer) || string.IsNullOrEmpty(audience))
{
    throw new ArgumentNullException("La configuración JWT no puede estar vacía");
}

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // solo desarrollo
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)), // Clave secreta
        ValidateIssuer = true, // Verificar que el emisor sea el correcto
        ValidIssuer = issuer, // El emisor configurado
        ValidateAudience = true, // Verificar que la audiencia sea la correcta
        ValidAudience = audience, // La audiencia configurada
        ClockSkew = TimeSpan.Zero // Sin margen de expiración adicional
    };
});

// 🔹 Controllers y Swagger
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

// 🔹 Middlewares
app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseMiddleware<ResponseFormattingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// 🔹 Autenticación y autorización
app.UseAuthentication(); // 🔹 debe ir antes de UseAuthorization
app.UseAuthorization();

// 🔹 Mapear controllers
app.MapControllers();

app.Run();
