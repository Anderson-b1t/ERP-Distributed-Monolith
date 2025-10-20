using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Newtonsoft.Json;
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
                    s.precio_unitario AS PrecioUnitario,   -- nuevo
                    s.observacion AS Observacion,          -- nuevo
                    c.nombre AS CategoriaNombre,
                    s.fecha AS Fecha,  
                    s.tipo_movimiento AS TipoMovimiento,
                    b.descripcion,
                    b.imagen
                FROM bienes b
                LEFT JOIN stock s ON b.id_bienes = s.id_bienes
                LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
                GROUP BY 
                    b.id_bienes, b.nombre, b.marca, b.codigo, b.unidad, s.cantidad, s.precio_unitario, s.observacion,
                    c.nombre, s.fecha, s.tipo_movimiento, b.descripcion, b.imagen
                ORDER BY b.id_bienes;
                ";

            var lista = await conn.QueryAsync<RecepcionBinesDto>(sql);

            // ⚡ Ya no hace falta convertir a Base64, la columna ya es string
            foreach (var item in lista)
            {
                item.Imagen = item.Imagen; // opcional, puedes omitir este foreach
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
                s.precio_unitario AS PrecioUnitario,   -- nuevo
                s.observacion AS Observacion,          -- nuevo
                c.nombre AS CategoriaNombre,
                s.fecha AS Fecha,  
                s.tipo_movimiento AS TipoMovimiento,
                b.descripcion,
                b.imagen
            FROM bienes b
            LEFT JOIN stock s ON b.id_bienes = s.id_bienes
            LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
            WHERE b.id_bienes = @Id
            ORDER BY s.fecha DESC;
            ";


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
                s.precio_unitario AS PrecioUnitario,   -- nuevo
                s.observacion AS Observacion,          -- nuevo
                c.nombre AS CategoriaNombre,
                s.fecha AS Fecha,  
                s.tipo_movimiento AS TipoMovimiento,
                b.descripcion,
                b.imagen
            FROM bienes b
            LEFT JOIN stock s ON b.id_bienes = s.id_bienes
            LEFT JOIN categorias c ON b.id_categoria = c.id_categoria
            WHERE b.id_bienes = @Id
            ORDER BY s.fecha DESC;
            ";


            return await conn.QueryFirstOrDefaultAsync<RecepcionBinesDto>(sql, new { Id = id });
        }


        public async Task<int> CreateAsync(CreateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario)
        {
            using var conn = _context.CreateConnection();

            var idBien = await conn.QuerySingleAsync<int>(
                "sp_CrearRecepcionBien", // SP actualizado que acepta PrecioUnitario y Observacion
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
                    TipoMovimiento = dto.TipoMovimiento ?? "Ingreso Stock",
                    dto.Fecha,
                    PrecioUnitario = dto.PrecioUnitario,   // nuevo, opcional
                    Observacion = dto.Observacion,         // nuevo, opcional
                    Usuario = usuario
                },
                commandType: CommandType.StoredProcedure
            );

            return idBien;
        }


        public async Task UpdateAsync(int idBien, UpdateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario)
        {
            using var conn = _context.CreateConnection();

            await conn.ExecuteAsync(
                "sp_ActualizarRecepcionBien", // SP actualizado que acepta PrecioUnitario y Observacion
                new
                {
                    IdBien = idBien,
                    dto.Nombre,
                    dto.Marca,
                    dto.Codigo,
                    dto.Unidad,
                    IdCategoria = idCategoria,
                    dto.Descripcion,
                    dto.Imagen,                 // string directamente
                    IdAlmacen = idAlmacen,
                    Cantidad = dto.CantidadTotal,
                    TipoMovimiento = dto.TipoMovimiento ?? "Ingreso Stock",
                    dto.Fecha,
                    PrecioUnitario = dto.PrecioUnitario,   // nuevo, opcional
                    Observacion = dto.Observacion,         // nuevo, opcional
                    Usuario = usuario
                },
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<bool> DeleteBienAsync(int id, string usuario)
        {
            using var conn = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("Ids", id.ToString()); // enviamos un solo ID como string
            parameters.Add("Usuario", usuario);
            parameters.Add("ReturnVal", dbType: DbType.Int32, direction: ParameterDirection.ReturnValue);

            await conn.ExecuteAsync(
                "sp_EliminarBienesConHistorial",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var result = parameters.Get<int>("ReturnVal");
            return result == 1;
        }

        public async Task<bool> DeleteBienesAsync(List<int> ids, string usuario)
        {
            using var conn = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("Ids", string.Join(",", ids)); // enviamos lista como "1,2,3"
            parameters.Add("Usuario", usuario);
            parameters.Add("ReturnVal", dbType: DbType.Int32, direction: ParameterDirection.ReturnValue);

            await conn.ExecuteAsync(
                "sp_EliminarBienesConHistorial",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var result = parameters.Get<int>("ReturnVal");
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
            int page,
            int pageSize,
            string? searchTerm,
            int? stockMinimo,
            DateTime? fechaInicio,
            DateTime? fechaFin,
            int? idAlmacen = null,
            List<int>? listaCategorias = null
        )
        {
            using var conn = _context.CreateConnection();

            var categoriasStr = listaCategorias != null && listaCategorias.Any()
                ? string.Join(",", listaCategorias)
                : null;

            var parameters = new
            {
                Page = page,
                PageSize = pageSize,
                SearchTerm = searchTerm,
                StockMinimo = stockMinimo,
                FechaInicio = fechaInicio,
                FechaFin = fechaFin,
                IdAlmacen = idAlmacen,
                ListaCategorias = categoriasStr
            };

            using var multi = await conn.QueryMultipleAsync(
                "Sp_GetRegistrosPaginados",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            // 1. Total de registros
            var total = multi.ReadFirst<int>();

            // 2. Lista de registros
            var registros = multi.Read<RecepcionBinesDto>().ToList();

            // si quieres que Angular no tenga que calcular el total, puedes inyectar
            registros.ForEach(r => r.TotalRegistros = total);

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
        public async Task<List<RecepcionBinesDto>> GetStockBajoAsync(int? idAlmacen = null)
        {
            using var conn = _context.CreateConnection();

            var parameters = new
            {
                IdAlmacen = idAlmacen
            };

            var registros = await conn.QueryAsync<RecepcionBinesDto>(
                "Sp_GetStockBajo",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return registros.ToList();
        }





        //registro masivo stock // filtrando primero por categoria y selecionando a todos categirias, luego buscar sus cantidades y sumarlas a la nueva que se ingresa

        ////public async Task<List<int>> CrearMovimientosStockMasivoAsync(IEnumerable<StockDto> movimientos)
        ////{
        ////    var idsMovimientos = new List<int>();

        ////    using var conn = _context.CreateConnection();
        ////    using var trx = conn.BeginTransaction();

        ////    try
        ////    {
        ////        foreach (var mov in movimientos)
        ////        {
        ////            // Validar tipo de movimiento
        ////            if (mov.TipoMovimiento != "Ingreso Stock" && mov.TipoMovimiento != "Salida Stock")
        ////                throw new ArgumentException("Tipo de movimiento inválido: " + mov.TipoMovimiento);

        ////            // 1️⃣ Obtener stock existente
        ////            var stockExistente = await conn.QueryFirstOrDefaultAsync<int?>(@"
        ////        SELECT cantidad
        ////        FROM stock
        ////        WHERE id_bienes = @IdBien AND id_almacen = @IdAlmacen",
        ////                new { IdBien = mov.IdBien, IdAlmacen = mov.IdAlmacen }, trx);

        ////            if (stockExistente == null)
        ////            {
        ////                // Si no existe stock, crear registro inicial
        ////                var sqlInsertStock = @"
        ////            INSERT INTO stock (id_bienes, id_almacen, cantidad)
        ////            VALUES (@IdBien, @IdAlmacen, @Cantidad);";

        ////                await conn.ExecuteAsync(sqlInsertStock, new
        ////                {
        ////                    IdBien = mov.IdBien,
        ////                    IdAlmacen = mov.IdAlmacen,
        ////                    Cantidad = mov.TipoMovimiento == "Ingreso Stock" ? mov.Cantidad : 0
        ////                }, trx);

        ////                stockExistente = mov.TipoMovimiento == "Ingreso Stock" ? mov.Cantidad : 0;
        ////            }

        ////            // 2️⃣ Calcular nueva cantidad
        ////            int nuevaCantidad = mov.TipoMovimiento == "Ingreso Stock"
        ////                ? stockExistente.Value + mov.Cantidad
        ////                : stockExistente.Value - mov.Cantidad;

        ////            if (nuevaCantidad < 0)
        ////                throw new InvalidOperationException($"No se puede descontar más stock del disponible para el Bien {mov.IdBien}.");

        ////            // 3️⃣ Actualizar stock
        ////            var sqlUpdateStock = @"
        ////        UPDATE stock
        ////        SET cantidad = @Cantidad
        ////        WHERE id_bienes = @IdBien AND id_almacen = @IdAlmacen;";

        ////            await conn.ExecuteAsync(sqlUpdateStock, new
        ////            {
        ////                Cantidad = nuevaCantidad,
        ////                IdBien = mov.IdBien,
        ////                IdAlmacen = mov.IdAlmacen
        ////            }, trx);

        ////            // 4️⃣ Insertar movimiento en movimientos_stock
        ////            var sqlInsertMov = @"
        ////        INSERT INTO movimientos_stock (id_bienes, id_almacen, cantidadTotal, tipo_movimiento, fecha, observaciones)
        ////        VALUES (@IdBien, @IdAlmacen, @CantidadTotal, @TipoMovimiento, GETDATE(), @Observaciones);
        ////        SELECT CAST(SCOPE_IDENTITY() AS INT);";

        ////            var movimientoId = await conn.QuerySingleAsync<int>(sqlInsertMov, new
        ////            {
        ////                IdBien = mov.IdBien,
        ////                IdAlmacen = mov.IdAlmacen,
        ////                CantidadTotal = mov.Cantidad,
        ////                TipoMovimiento = mov.TipoMovimiento,
        ////                Observaciones = mov.Observaciones
        ////            }, trx);

        ////            idsMovimientos.Add(movimientoId);
        ////        }

        ////        trx.Commit();
        ////        return idsMovimientos;
        ////    }
        ////    catch
        ////    {
        ////        trx.Rollback();
        ////        throw;
        ////    }
        ////}



        //public async Task<bool> UpdateFotoAsync(int id, string imagen)
        //{
        //    var query = "UPDATE bienes SET imagen = @Imagen WHERE id_bienes = @Id";

        //    using var connection = _context.CreateConnection();
        //    var affectedRows = await connection.ExecuteAsync(query, new { Imagen = imagen, Id = id });
        //    return affectedRows > 0;
        //}

        public async Task<bool> UpdateFotoAsync(int id, string? imagen)
        {
            const string query = @"UPDATE bienes SET imagen = @Imagen WHERE id_bienes = @Id";

            using var connection = _context.CreateConnection();
            var filas = await connection.ExecuteAsync(query, new { Imagen = imagen, Id = id });

            return filas > 0;
        }



        // Registrar masivo con Excel y retorno de IdLote + bienes
        public async Task<RecepcionBinesDto> RegistrarMasivoAsync(IFormFile file, string usuario)
        {
            if (file == null) throw new ArgumentNullException(nameof(file));

            var lista = new List<CreateRecepcionBinesDto>();
            var extension = Path.GetExtension(file.FileName).ToLower();

            using var stream = new MemoryStream();
            await file.CopyToAsync(stream);
            stream.Position = 0;

            if (extension == ".xlsx" || extension == ".xls")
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
                    lista.Add(new CreateRecepcionBinesDto
                    {
                        Nombre = headers.ContainsKey("nombre") ? worksheet.Cells[row, headers["nombre"]].Text?.Trim() : null,
                        Marca = headers.ContainsKey("marca") ? worksheet.Cells[row, headers["marca"]].Text?.Trim() : null,
                        Codigo = headers.ContainsKey("codigo") ? worksheet.Cells[row, headers["codigo"]].Text?.Trim() : null,
                        Unidad = headers.ContainsKey("unidad") ? worksheet.Cells[row, headers["unidad"]].Text?.Trim() : null,
                        IdCategoria = headers.ContainsKey("idcategoria") && int.TryParse(worksheet.Cells[row, headers["idcategoria"]].Text, out var cat) ? cat : 0,
                        Descripcion = headers.ContainsKey("descripcion") ? worksheet.Cells[row, headers["descripcion"]].Text?.Trim() : null,
                        Imagen = headers.ContainsKey("imagen") ? worksheet.Cells[row, headers["imagen"]].Text?.Trim() : null,
                        CantidadTotal = headers.ContainsKey("cantidad") && int.TryParse(worksheet.Cells[row, headers["cantidad"]].Text, out var cantidad) ? cantidad : 0,
                        TipoMovimiento = headers.ContainsKey("tipomovimiento") ? worksheet.Cells[row, headers["tipomovimiento"]].Text?.Trim() : "Ingreso Stock",
                        Fecha = headers.ContainsKey("fecha") && DateTime.TryParse(worksheet.Cells[row, headers["fecha"]].Text, out var f) ? f : DateTime.Now
                    });

                }
            }
            else
            {
                throw new NotSupportedException("Solo se soportan archivos Excel (.xls, .xlsx)");
            }

            using var conn = _context.CreateConnection();
            var parameters = new DynamicParameters();
            parameters.Add("@IdAlmacen", 1); //  agregado
            parameters.Add("@Usuario", usuario);
            parameters.Add("@BienesJSON", JsonConvert.SerializeObject(lista)); // 👈 ojo la mayúscula (SP espera BienesJSON)

            using var multi = await conn.QueryMultipleAsync(
                "sp_RegistrarMasivoBienes",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var result = new RecepcionBinesDto
            {
                IdLote = multi.ReadFirst<Guid>(),
                Bienes = multi.Read<RecepcionBinesDto>().ToList()
            };

            return result;
        }


        // Revertir lote
        // Revertir lote
        public async Task RevertirLoteAsync(Guid idLote, string usuario)
        {
            using var conn = _context.CreateConnection();
            await conn.ExecuteAsync(
                "sp_RevertirLote",
                new { IdLote = idLote, Usuario = usuario }, 
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<IEnumerable<Guid>> ObtenerLotesAsync()
        {
            using var conn = _context.CreateConnection();
            var sql = @"
                SELECT DISTINCT IdLote
                FROM HistorialBienes
                WHERE IdLote IS NOT NULL
                ORDER BY IdLote DESC;
            ";
            return await conn.QueryAsync<Guid>(sql);
        }




    }
}
