using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using OfficeOpenXml;
using System.Data;


namespace Microservicio_Inventarios_Bienes.Repository
{
    public class RecepcionBinesRepository : IRecepcionBinesRepository
    {
        private readonly DapperContext _context;


        public RecepcionBinesRepository(DapperContext context)
        {
            _context = context;

        }
        public async Task<IEnumerable<RecepcionBinesDto>> GetAllAsync()
        {
            using var conn = _context.CreateConnection();
            var sql = @"
        SELECT
            b.id_bienes AS Id_Bienes,
            b.nombre,
            b.marca,
            b.codigo,
            b.unidad,
            s.cantidad AS CantidadTotal,
            c.nombre AS CategoriaNombre,
            s.fecha AS Fecha,  
            s.tipo_movimiento AS TipoMovimiento,
            b.descripcion,
            b.imagen
        FROM bienes b
        LEFT JOIN stock s ON b.id_bienes = s.id_bienes
        LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
        GROUP BY 
            b.id_bienes, b.nombre, b.marca, b.codigo, b.unidad, s.cantidad, 
            c.nombre, s.fecha,s.tipo_movimiento, b.descripcion, b.imagen
        ORDER BY b.id_bienes;
    ";

            var lista = await conn.QueryAsync<RecepcionBinesDto>(sql);

            // Aquí llenas ImagenBase64 manualmente
            foreach (var item in lista)
            {
                if (item.Imagen != null)
                    item.ImagenBase64 = Convert.ToBase64String(item.Imagen);
            }

            return lista;
        }


        public async Task<IEnumerable<RecepcionBinesDto>> GetByBienIdAsync(int id)
        {
            using var conn = _context.CreateConnection();
            var sql = @"
    SELECT
        b.id_bienes AS Id_Bienes,
            b.nombre,
            b.marca,
            b.codigo,
            b.unidad,
            s.cantidad AS CantidadTotal,
            c.nombre AS CategoriaNombre,
            s.fecha AS Fecha,  
            s.tipo_movimiento AS TipoMovimiento,
            b.descripcion,
            b.imagen
    FROM bienes b
   LEFT JOIN stock s ON b.id_bienes = s.id_bienes
    LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
    WHERE b.id_bienes = @Id
    ORDER BY s.fecha DESC;";

            return await conn.QueryAsync<RecepcionBinesDto>(sql, new { Id = id });
        }

        public async Task<RecepcionBinesDto?> GetSingleByBienIdAsync(int id)
        {
            using var conn = _context.CreateConnection();
            var sql = @"
    SELECT TOP 1
        b.id_bienes AS Id_Bienes,
            b.nombre,
            b.marca,
            b.codigo,
            b.unidad,
            s.cantidad AS CantidadTotal,
            c.nombre AS CategoriaNombre,
            s.fecha AS Fecha,  
            s.tipo_movimiento AS TipoMovimiento,
            b.descripcion,
            b.imagen
    FROM bienes b
   LEFT JOIN stock s ON b.id_bienes = s.id_bienes
    LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
    WHERE b.id_bienes = @Id
    ORDER BY s.fecha DESC;";

            return await conn.QueryFirstOrDefaultAsync<RecepcionBinesDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario)
        {
            using var conn = _context.CreateConnection();

            if (!string.IsNullOrEmpty(dto.ImagenBase64))
            {
                var base64 = dto.ImagenBase64.Contains(",") ? dto.ImagenBase64.Split(',')[1] : dto.ImagenBase64;
                dto.Imagen = Convert.FromBase64String(base64);
            }

            var idBien = await conn.QuerySingleAsync<int>(
                "sp_CrearRecepcionBien",
                new
                {
                    dto.Nombre,
                    dto.Marca,
                    dto.Codigo,
                    dto.Unidad,
                    IdCategoria = idCategoria,
                    dto.Descripcion,
                    dto.Imagen,
                    IdAlmacen = idAlmacen,
                    Cantidad = dto.CantidadTotal,
                    TipoMovimiento = dto.TipoMovimiento,
                    dto.Fecha,
                    Usuario = usuario // <-- aquí envías el usuario al SP
                },
                commandType: CommandType.StoredProcedure
            );

            return idBien;
        }

        public async Task UpdateAsync(int idBien, UpdateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario)
        {
            using var conn = _context.CreateConnection();

            // Conversión de base64 a byte[]
            if (!string.IsNullOrEmpty(dto.ImagenBase64))
            {
                var base64 = dto.ImagenBase64.Contains(",")
                    ? dto.ImagenBase64.Split(',')[1]
                    : dto.ImagenBase64;

                dto.Imagen = Convert.FromBase64String(base64);
            }

            await conn.ExecuteAsync(
                "sp_ActualizarRecepcionBien",
                new
                {
                    IdBien = idBien,
                    dto.Nombre,
                    dto.Marca,
                    dto.Codigo,
                    dto.Unidad,
                    IdCategoria = idCategoria,
                    dto.Descripcion,
                    dto.Imagen, // puede ser null si no se actualiza
                    IdAlmacen = idAlmacen,
                    Cantidad = dto.CantidadTotal,
                    TipoMovimiento = dto.TipoMovimiento,
                    dto.Fecha,
                    Usuario = usuario
                },
                commandType: CommandType.StoredProcedure
            );
        }



        public async Task<bool> DeleteBienAsync(int id, string usuario)
        {
            using var conn = _context.CreateConnection();

            // Llamada al procedimiento almacenado y obtención del resultado
            var result = await conn.ExecuteScalarAsync<int>(
                "sp_EliminarRecepcionBien",
                new { IdBien = id, Usuario = usuario },
                commandType: CommandType.StoredProcedure
            );

            // Si el resultado es 1, significa que la eliminación fue exitosa
            return result == 1;
        }


        //busqueda 
        public async Task<IEnumerable<RecepcionBinesDto>> BuscarBienSPAsync(string filtro)
        {
            using var conn = _context.CreateConnection();
            return await conn.QueryAsync<RecepcionBinesDto>(
                "BuscarBien",
                new { Filtro = filtro },
                commandType: CommandType.StoredProcedure
            );
        }


        // Paginado para la tabla bienes con stock y último movimiento

        public async Task<(List<RecepcionBinesDto> registros, int total)> GetRegistrosPaginadosAsync(
    int page, int pageSize, string? searchTerm = "", bool filtrarStockBajo = false,
    DateTime? fechaInicio = null, DateTime? fechaFin = null)
        {
            using var conn = _context.CreateConnection();

            // 🔹 Validar parámetros
            page = page < 1 ? 1 : page;
            pageSize = pageSize < 1 ? 10 : pageSize;

            var offset = (page - 1) * pageSize;
            var searchFilter = string.IsNullOrWhiteSpace(searchTerm) ? null : $"%{searchTerm}%";

            // 1️⃣ Total registros
            var totalSql = @"
        SELECT COUNT(*)
        FROM bienes b
        LEFT JOIN stock s ON b.id_bienes = s.id_bienes
        LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
        OUTER APPLY (
            SELECT TOP 1 s2.fecha
            FROM stock s2
            WHERE s2.id_bienes = b.id_bienes
            ORDER BY s2.fecha DESC
        ) ms
        WHERE (@SearchTerm IS NULL OR b.nombre LIKE @SearchTerm OR b.codigo LIKE @SearchTerm)";

            if (filtrarStockBajo)
                totalSql += " AND s.cantidad < 5";

            if (fechaInicio.HasValue)
                totalSql += " AND ms.fecha >= @FechaInicio";

            if (fechaFin.HasValue)
                totalSql += " AND ms.fecha <= @FechaFin";

            var total = await conn.ExecuteScalarAsync<int>(totalSql, new
            {
                SearchTerm = searchFilter,
                FechaInicio = fechaInicio,
                FechaFin = fechaFin
            });

            // 2️⃣ Registros paginados
            var dataSql = @"
        SELECT 
            b.id_bienes AS Id_Bienes,
            b.nombre,
            b.marca,
            b.codigo,
            s.cantidad AS CantidadTotal,
            b.unidad,
            COALESCE(ms.fecha, GETDATE()) AS Fecha,
            COALESCE(ms.tipo_movimiento, 'Ingreso Stock') AS TipoMovimiento,
            c.nombre AS CategoriaNombre,
            b.descripcion,
            b.imagen
        FROM bienes b
        LEFT JOIN stock s ON b.id_bienes = s.id_bienes
        OUTER APPLY (
            SELECT TOP 1 s2.fecha, s2.tipo_movimiento
            FROM stock s2
            WHERE s2.id_bienes = b.id_bienes
            ORDER BY s2.fecha DESC
        ) ms
        LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
        WHERE (@SearchTerm IS NULL OR b.nombre LIKE @SearchTerm OR b.codigo LIKE @SearchTerm)";

            if (filtrarStockBajo)
                dataSql += " AND s.cantidad < 5";

            if (fechaInicio.HasValue)
                dataSql += " AND ms.fecha >= @FechaInicio";

            if (fechaFin.HasValue)
                dataSql += " AND ms.fecha <= @FechaFin";

            dataSql += @"
        ORDER BY b.id_bienes
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY;";

            var registros = (await conn.QueryAsync<RecepcionBinesDto>(
                dataSql,
                new { SearchTerm = searchFilter, Offset = offset, PageSize = pageSize, FechaInicio = fechaInicio, FechaFin = fechaFin }
            )).ToList();

            return (registros, total);
        }


        //Busqueda global
        public async Task<List<RecepcionBinesDto>> BuscarBienGlobalAsync(string searchTerm, bool filtrarStockBajo)
        {
            using var conn = _context.CreateConnection();
            var sql = @"
        SELECT 
            b.id_bienes AS Id_Bienes,
            b.nombre,
            b.marca,
            b.codigo,
            ms.cantidad AS CantidadTotal,
            b.unidad,
            ms.fecha,
            ms.tipo_movimiento AS TipoMovimiento,
            c.nombre AS CategoriaNombre,
            b.descripcion,
            b.imagen
        FROM bienes b
        LEFT JOIN movimientos_stock ms ON b.id_bienes = ms.id_bienes
        LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
        WHERE (@SearchTerm IS NULL OR b.nombre LIKE @SearchTerm OR b.codigo LIKE @SearchTerm)";

            if (filtrarStockBajo)
                sql += " AND ms.cantidad <= 5";

            sql += " ORDER BY b.id_bienes;";

            var result = (await conn.QueryAsync<RecepcionBinesDto>(
                sql,
                new { SearchTerm = string.IsNullOrWhiteSpace(searchTerm) ? null : $"%{searchTerm}%" }
            )).ToList();

            return result;
        }


        //stock bajo 
        public async Task<List<RecepcionBinesDto>> GetStockBajoAsync()
        {
            using var conn = _context.CreateConnection();

            var sql = @"
        SELECT 
            b.id_bienes AS Id_Bienes,
            b.nombre,
            b.marca,
            b.codigo,
            ms.cantidad AS CantidadTotal,
            b.unidad,
            ms.fecha,
            ms.tipo_movimiento AS TipoMovimiento,
            c.nombre AS CategoriaNombre,
            b.descripcion,
            b.imagen
        FROM bienes b
        LEFT JOIN stock ms ON b.id_bienes = ms.id_bienes
        LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
        WHERE ms.cantidad < 5
        ORDER BY b.id_bienes;";

            var registros = (await conn.QueryAsync<RecepcionBinesDto>(sql)).ToList();
            return registros;
        }


        //Registro Masivo
        public async Task<List<RecepcionBinesDto>> RegistrarMasivoAsync(IFormFile file, int idTipoBienPorDefecto = 1)
        {
            var lista = new List<RecepcionBinesDto>();
            var extension = Path.GetExtension(file.FileName).ToLower();

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);
            stream.Position = 0;

            if (extension == ".xls" || extension == ".xlsx")
            {
                using var package = new ExcelPackage(stream);
                var worksheet = package.Workbook.Worksheets[0];
                var rowCount = worksheet.Dimension.Rows;
                var colCount = worksheet.Dimension.Columns;

                var headers = new Dictionary<string, int>();
                for (int col = 1; col <= colCount; col++)
                {
                    var header = worksheet.Cells[1, col].Text?.Trim().ToLower();
                    if (!string.IsNullOrEmpty(header))
                        headers[header] = col;
                }

                for (int row = 2; row <= rowCount; row++)
                {
                    var dto = new RecepcionBinesDto
                    {
                        Nombre = headers.ContainsKey("nombre") ? worksheet.Cells[row, headers["nombre"]].Text?.Trim() : null,
                        Marca = headers.ContainsKey("marca") ? worksheet.Cells[row, headers["marca"]].Text?.Trim() : null,
                        Codigo = headers.ContainsKey("codigo") ? worksheet.Cells[row, headers["codigo"]].Text?.Trim() : null,
                        CantidadTotal = headers.ContainsKey("cantidadtotal") && int.TryParse(worksheet.Cells[row, headers["cantidadtotal"]].Text, out var c) ? c : 0,
                        Unidad = headers.ContainsKey("unidad") ? worksheet.Cells[row, headers["unidad"]].Text?.Trim() : null,
                        Fecha = headers.ContainsKey("fecha") && DateTime.TryParse(worksheet.Cells[row, headers["fecha"]].Text, out var f) ? f : DateTime.Now,
                        CategoriaNombre = headers.ContainsKey("nombrecategoria") ? worksheet.Cells[row, headers["nombrecategoria"]].Text?.Trim() : null,
                        Imagen = null,
                        TipoMovimiento = "Ingreso"
                    };
                    lista.Add(dto);
                }
            }

            if (lista.Count == 0) return lista;

            using var conn = _context.CreateConnection();
            using var trx = conn.BeginTransaction();

            try
            {
                foreach (var dto in lista)
                {
                    int? idCategoria = null;

                    if (!string.IsNullOrEmpty(dto.CategoriaNombre))
                    {
                        var sqlCat = @"SELECT TOP 1 id_categoria AS IdCategoria, id_tipo_bien AS IdTipoBien 
                               FROM categorias WHERE nombre = @Nombre";
                        var categoria = await conn.QueryFirstOrDefaultAsync(sqlCat, new { Nombre = dto.CategoriaNombre }, trx);

                        if (categoria != null)
                        {
                            idCategoria = categoria.IdCategoria;
                        }
                        else
                        {
                            var insertCat = @"INSERT INTO categorias (nombre, id_tipo_bien) 
                                      VALUES (@Nombre, @IdTipoBien); SELECT CAST(SCOPE_IDENTITY() AS INT);";
                            idCategoria = await conn.QuerySingleAsync<int>(insertCat, new { Nombre = dto.CategoriaNombre, IdTipoBien = idTipoBienPorDefecto }, trx);
                        }
                    }

                    var insertBien = @"
                INSERT INTO bienes (nombre, marca, codigo, unidad, id_categoria, descripcion, imagen)
                VALUES (@Nombre, @Marca, @Codigo, @Unidad, @IdCategoria, @Descripcion, @Imagen);
                SELECT CAST(SCOPE_IDENTITY() AS INT);";

                    var idBien = await conn.QuerySingleAsync<int>(insertBien, new
                    {
                        dto.Nombre,
                        dto.Marca,
                        dto.Codigo,
                        dto.Unidad,
                        IdCategoria = idCategoria,
                        dto.Descripcion,
                        dto.Imagen
                    }, trx);

                    var insertMov = @"
                INSERT INTO movimientos_stock (id_bienes, id_almacen, cantidad, tipo_movimiento, fecha)
                VALUES (@IdBienes, 1, @CantidadTotal, @TipoMovimiento, @Fecha);";

                    await conn.ExecuteAsync(insertMov, new { IdBienes = idBien, dto.CantidadTotal, dto.TipoMovimiento, dto.Fecha }, trx);

                    dto.Id_Bienes = idBien;
                }

                trx.Commit();
            }
            catch
            {
                trx.Rollback();
                throw;
            }

            return lista;
        }



        //registro masivo stock // filtrando primero por categoria y selecionando a todos categirias, luego buscar sus cantidades y sumarlas a la nueva que se ingresa

        public async Task<List<int>> CrearMovimientosStockMasivoAsync(IEnumerable<MovimientoStockDto> movimientos)
        {
            var idsMovimientos = new List<int>();

            using var conn = _context.CreateConnection();
            using var trx = conn.BeginTransaction();

            try
            {
                foreach (var mov in movimientos)
                {
                    // Validar tipo de movimiento
                    if (mov.TipoMovimiento != "Ingreso Stock" && mov.TipoMovimiento != "Salida Stock")
                        throw new ArgumentException("Tipo de movimiento inválido: " + mov.TipoMovimiento);

                    // 1️⃣ Obtener stock existente
                    var stockExistente = await conn.QueryFirstOrDefaultAsync<int?>(@"
                SELECT cantidad
                FROM stock
                WHERE id_bienes = @IdBien AND id_almacen = @IdAlmacen",
                        new { IdBien = mov.IdBien, IdAlmacen = mov.IdAlmacen }, trx);

                    if (stockExistente == null)
                    {
                        // Si no existe stock, crear registro inicial
                        var sqlInsertStock = @"
                    INSERT INTO stock (id_bienes, id_almacen, cantidad)
                    VALUES (@IdBien, @IdAlmacen, @Cantidad);";

                        await conn.ExecuteAsync(sqlInsertStock, new
                        {
                            IdBien = mov.IdBien,
                            IdAlmacen = mov.IdAlmacen,
                            Cantidad = mov.TipoMovimiento == "Ingreso Stock" ? mov.Cantidad : 0
                        }, trx);

                        stockExistente = mov.TipoMovimiento == "Ingreso Stock" ? mov.Cantidad : 0;
                    }

                    // 2️⃣ Calcular nueva cantidad
                    int nuevaCantidad = mov.TipoMovimiento == "Ingreso Stock"
                        ? stockExistente.Value + mov.Cantidad
                        : stockExistente.Value - mov.Cantidad;

                    if (nuevaCantidad < 0)
                        throw new InvalidOperationException($"No se puede descontar más stock del disponible para el Bien {mov.IdBien}.");

                    // 3️⃣ Actualizar stock
                    var sqlUpdateStock = @"
                UPDATE stock
                SET cantidad = @Cantidad
                WHERE id_bienes = @IdBien AND id_almacen = @IdAlmacen;";

                    await conn.ExecuteAsync(sqlUpdateStock, new
                    {
                        Cantidad = nuevaCantidad,
                        IdBien = mov.IdBien,
                        IdAlmacen = mov.IdAlmacen
                    }, trx);

                    // 4️⃣ Insertar movimiento en movimientos_stock
                    var sqlInsertMov = @"
                INSERT INTO movimientos_stock (id_bienes, id_almacen, cantidadTotal, tipo_movimiento, fecha, observaciones)
                VALUES (@IdBien, @IdAlmacen, @CantidadTotal, @TipoMovimiento, GETDATE(), @Observaciones);
                SELECT CAST(SCOPE_IDENTITY() AS INT);";

                    var movimientoId = await conn.QuerySingleAsync<int>(sqlInsertMov, new
                    {
                        IdBien = mov.IdBien,
                        IdAlmacen = mov.IdAlmacen,
                        CantidadTotal = mov.Cantidad,
                        TipoMovimiento = mov.TipoMovimiento,
                        Observaciones = mov.Observaciones
                    }, trx);

                    idsMovimientos.Add(movimientoId);
                }

                trx.Commit();
                return idsMovimientos;
            }
            catch
            {
                trx.Rollback();
                throw;
            }
        }






    }
}
