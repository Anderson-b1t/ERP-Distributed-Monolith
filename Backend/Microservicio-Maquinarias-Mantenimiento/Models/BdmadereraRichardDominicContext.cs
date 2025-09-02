using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class BdmadereraRichardDominicContext : DbContext
{
    public BdmadereraRichardDominicContext()
    {
    }

    public BdmadereraRichardDominicContext(DbContextOptions<BdmadereraRichardDominicContext> options)
        : base(options)
    {
    }

    public virtual DbSet<AsignacionMaquinarium> AsignacionMaquinaria { get; set; }

    public virtual DbSet<ConsumoCombustible> ConsumoCombustibles { get; set; }

    public virtual DbSet<ConsumoRepuesto> ConsumoRepuestos { get; set; }

    public virtual DbSet<Persona> Personas { get; set; }

    public virtual DbSet<UsoMaquinarium> UsoMaquinaria { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
        => optionsBuilder.UseSqlServer("Server=BDMadereraRichardDominic.mssql.somee.com;Database=BDMadereraRichardDominic;User Id=BDERP_SQLLogin_1;Password=xul7nxpl4p;TrustServerCertificate=true;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AsignacionMaquinarium>(entity =>
        {
            entity.HasKey(e => e.IdAsignacion).HasName("PK__Asignaci__C3F7F966006CC279");

            entity.Property(e => e.IdAsignacion).HasColumnName("id_asignacion");
            entity.Property(e => e.FechaAsignacion).HasColumnName("fecha_asignacion");
            entity.Property(e => e.FechaRetorno).HasColumnName("fecha_retorno");
            entity.Property(e => e.IdBienes).HasColumnName("id_bienes");
            entity.Property(e => e.IdSede).HasColumnName("id_sede");
        });

        modelBuilder.Entity<ConsumoCombustible>(entity =>
        {
            entity.HasKey(e => e.IdConConbustible).HasName("PK__ConsumoC__82C22BFDE4F25843");

            entity.ToTable("ConsumoCombustible");

            entity.Property(e => e.IdConConbustible).HasColumnName("id_conConbustible");
            entity.Property(e => e.CantidadAsignada)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("cantidadAsignada");
            entity.Property(e => e.Fecha).HasColumnName("fecha");
            entity.Property(e => e.IdAsignacionBien).HasColumnName("id_asignacion_bien");
            entity.Property(e => e.IdBienes).HasColumnName("id_bienes");
            entity.Property(e => e.Observaciones)
                .HasColumnType("text")
                .HasColumnName("observaciones");
            entity.Property(e => e.Ruta)
                .HasMaxLength(255)
                .IsUnicode(false)
                .HasColumnName("ruta");
        });

        modelBuilder.Entity<ConsumoRepuesto>(entity =>
        {
            entity.HasKey(e => e.IdConRepuestos).HasName("PK__ConsumoR__377A1B6A62AB3418");

            entity.Property(e => e.IdConRepuestos).HasColumnName("id_conRepuestos");
            entity.Property(e => e.Cantidad).HasColumnName("cantidad");
            entity.Property(e => e.Fecha).HasColumnName("fecha");
            entity.Property(e => e.IdAsignacionBien).HasColumnName("id_asignacion_bien");
            entity.Property(e => e.IdBienes).HasColumnName("id_bienes");
            entity.Property(e => e.Observaciones)
                .HasColumnType("text")
                .HasColumnName("observaciones");
        });

        modelBuilder.Entity<Persona>(entity =>
        {
            entity.HasKey(e => e.IdPersona).HasName("PK__Persona__228148B0FD216F30");

            entity.ToTable("Persona");

            entity.Property(e => e.IdPersona).HasColumnName("id_persona");
            entity.Property(e => e.Correo)
                .HasMaxLength(100)
                .HasColumnName("correo");
            entity.Property(e => e.Nombre)
                .HasMaxLength(100)
                .HasColumnName("nombre");
            entity.Property(e => e.Telefono)
                .HasMaxLength(50)
                .HasColumnName("telefono");
        });

        modelBuilder.Entity<UsoMaquinarium>(entity =>
        {
            entity.HasKey(e => e.IdUso).HasName("PK__UsoMaqui__6AE80FBDE872CC6D");

            entity.Property(e => e.IdUso).HasColumnName("id_uso");
            entity.Property(e => e.ConsumoCombustible)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("consumo_combustible");
            entity.Property(e => e.Fecha).HasColumnName("fecha");
            entity.Property(e => e.HorasUso)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("horas_uso");
            entity.Property(e => e.IdBienes).HasColumnName("id_bienes");
            entity.Property(e => e.Kilometraje)
                .HasColumnType("decimal(10, 2)")
                .HasColumnName("kilometraje");
            entity.Property(e => e.Operador)
                .HasMaxLength(100)
                .HasColumnName("operador");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
