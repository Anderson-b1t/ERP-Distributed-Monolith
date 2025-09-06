using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Yarp.ReverseProxy;
using Microsoft.OpenApi.Models;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 🔹 Leer origen permitido desde appsettings.json
var allowedOrigins = builder.Configuration["OrigenesPermitidos"] ?? "http://localhost:4201";

// 🔹 Configuración de CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// 🔹 Configuración de Autorización
builder.Services.AddAuthorization(options =>
{
    // Política anónima para rutas públicas (ej: /uploads)
    options.AddPolicy("Anonymous", policy =>
    {
        policy.RequireAssertion(_ => true);
    });
});

// 🔹 Configuración del Reverse Proxy (YARP)
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

// 🔹 Configuración de autenticación JWT
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        var key = builder.Configuration["Jwt:Key"]
            ?? throw new ArgumentNullException("Jwt:Key", "La clave JWT no puede ser nula");
        var issuer = builder.Configuration["Jwt:Issuer"]
            ?? throw new ArgumentNullException("Jwt:Issuer", "El Issuer no puede ser nulo");
        var audience = builder.Configuration["Jwt:Audience"]
            ?? throw new ArgumentNullException("Jwt:Audience", "El Audience no puede ser nulo");

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = issuer,
            ValidAudience = audience,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
            ClockSkew = TimeSpan.Zero
        };
    });

// 🔹 Swagger
builder.Services.AddControllers();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        In = ParameterLocation.Header,
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        Description = "Ingresa el token JWT en el formato: 'Bearer <tu_token>'"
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

var app = builder.Build();

// 🔹 Middlewares
app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 🔹 Mapear controllers (si tienes alguno en el Gateway)
app.MapControllers();

// 🔹 Redirigir al microservicio
app.MapReverseProxy();

app.Run();
