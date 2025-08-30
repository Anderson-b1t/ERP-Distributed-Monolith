using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.IRepository;
using Microservicio_Inventarios_Bienes.IServices;
using Microservicio_Inventarios_Bienes.Middleware;
using Microservicio_Inventarios_Bienes.Repository;
using Microservicio_Inventarios_Bienes.Services;
using Microservicio_RecursosHumanos.Repository;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Repository.Repository;
using Microservicio_RecursosHumanos.Service;
using Microservicio_RecursosHumanos.Service.IService;
using Microservicio_RecursosHumanos.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 🔹 Registrar DapperContext
builder.Services.AddSingleton<DapperContext>();

// 🔹 Repositorios RRHH
builder.Services.AddScoped<IEmpleadoAreaRepository, EmpleadoAreaRepository>();
builder.Services.AddScoped<IEmpleadoSedeRepository, EmpleadoSedeRepository>();
builder.Services.AddScoped<IEmpleadosRepository, EmpleadosRepository>();
builder.Services.AddScoped<IEmpresaRepository, EmpresaRepository>();
builder.Services.AddScoped<IPlanillaRepository, PlanillaRepository>();
builder.Services.AddScoped<ISeguroRepository, SeguroRepository>();
builder.Services.AddScoped<ITipoSeguroRepository, TipoSeguroRepository>();
builder.Services.AddScoped<IAsistenciasRepository, AsistenciasRepository>();
builder.Services.AddScoped<IUsuariosRepository, UsuariosRepository>();
builder.Services.AddScoped<IHorariosRepository, HorarioRepository>();
builder.Services.AddScoped<IPermisosRepository, PermisosRepository>();
builder.Services.AddScoped<IContratoRepository, ContratoRepository>();
builder.Services.AddScoped<IPasswordResetsRepository, PasswordResetsRepository>();

// 🔹 Servicios RRHH
builder.Services.AddScoped<IEmpleadoAreaService, EmpleadoAreaService>();
builder.Services.AddScoped<IEmpleadoSedeService, EmpleadoSedeService>();
builder.Services.AddScoped<IEmpleadosService, EmpleadosService>();
builder.Services.AddScoped<IEmpresaService, EmpresaService>();
builder.Services.AddScoped<IPlanillaService, PlanillaService>();
builder.Services.AddScoped<ISeguroService, SeguroService>();
builder.Services.AddScoped<ITipoSeguroService, TipoSeguroService>();
builder.Services.AddScoped<IAsistenciasService, AsistenciasService>();
builder.Services.AddScoped<IUsuariosService, UsuariosService>();
builder.Services.AddScoped<IHorariosService, HorariosService>();
builder.Services.AddScoped<IPermisosService, PermisosService>();
builder.Services.AddScoped<IContratoService, ContratoService>();
builder.Services.AddScoped<IPasswordResetsService, PasswordResetsService>();

// 🔹 JWT Authentication
var secretKey = Encoding.ASCII.GetBytes("EstaEsUnaClaveSuperSecretaConMasDe32Chars!"); 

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
        IssuerSigningKey = new SymmetricSecurityKey(secretKey),
        ValidateIssuer = false,
        ValidateAudience = false,
        ClockSkew = TimeSpan.Zero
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
