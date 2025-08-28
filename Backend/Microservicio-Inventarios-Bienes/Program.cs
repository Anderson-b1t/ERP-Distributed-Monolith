using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Middleware;
using Microservicio_Inventarios_Bienes.Repositories;
using Microservicio_Inventarios_Bienes.Repository;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microservicio_Inventarios_Bienes.Services;

var builder = WebApplication.CreateBuilder(args);

// Registrar DapperContext
builder.Services.AddSingleton<DapperContext>();

// repository e interfaces
builder.Services.AddScoped<ICategoriaRepository, CategoriaRepository>();
builder.Services.AddScoped<IHistorialBienesRepository, HistorialBienesRepository>();
builder.Services.AddScoped<IBienesRepository, BienesRepository>();
builder.Services.AddScoped<IStockRepository, StockRepository>();
builder.Services.AddScoped<IMovimientosStockRepository, MovimientosStockRepository>();
builder.Services.AddScoped<ITipoBienRepository, TipoBienRepository>();
builder.Services.AddScoped<IAsignarBienRepository, AsignarBienRepository>();

// services y interfaces
builder.Services.AddScoped<ICategoriaService, CategoriaService>();
builder.Services.AddScoped<IBienesService, BienesService>();
builder.Services.AddScoped<IAsignarBienService, AsignarBienService>();
builder.Services.AddScoped<IStockService, StockService>();
builder.Services.AddScoped<ITipoBienService, TipoBienService>();
builder.Services.AddScoped<IMovimientosStockService, MovimientosStockService>();
builder.Services.AddScoped<IHistorialBienesService, HistorialBienesService>();




builder.Services.AddControllers();

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();



app.UseMiddleware<ErrorHandlingMiddleware>();
app.UseMiddleware<ResponseFormattingMiddleware>();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.Run();
