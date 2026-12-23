using System;
using System.Collections.Generic;
using DepoApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DepoApi.Data;

public partial class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Movement> Movements { get; set; }

    public virtual DbSet<Mvmcode> Mvmcodes { get; set; }

    public virtual DbSet<Partner> Partners { get; set; }

    public virtual DbSet<Prdcategory> Prdcategories { get; set; }

    public virtual DbSet<Product> Products { get; set; }

    public virtual DbSet<User> Users { get; set; }

    public virtual DbSet<Userrole> Userroles { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .UseCollation("utf8mb4_hungarian_ci")
            .HasCharSet("utf8mb4");

        modelBuilder.Entity<Movement>(entity =>
        {
            entity.HasKey(e => e.TrId).HasName("PRIMARY");

            entity.ToTable("movements");

            entity.HasIndex(e => e.CreatedBy, "CreatedBy");

            entity.HasIndex(e => e.ItemNumber, "ItemNumber");

            entity.HasIndex(e => e.MvmCode, "MvmCode");

            entity.HasIndex(e => e.PartnerId, "PartnerID");

            entity.Property(e => e.TrId).HasColumnName("TrID");
            entity.Property(e => e.CreatedAt).HasColumnType("datetime");
            entity.Property(e => e.Description).HasMaxLength(255);
            entity.Property(e => e.PartnerId).HasColumnName("PartnerID");

            entity.HasOne(d => d.CreatedByNavigation).WithMany(p => p.Movements)
                .HasForeignKey(d => d.CreatedBy)
                .HasConstraintName("fk_Movements_CreatedBy");

            entity.HasOne(d => d.ItemNumberNavigation).WithMany(p => p.Movements)
                .HasForeignKey(d => d.ItemNumber)
                .HasConstraintName("fk_Movements_ItemNumber");

            entity.HasOne(d => d.MvmCodeNavigation).WithMany(p => p.Movements)
                .HasForeignKey(d => d.MvmCode)
                .HasConstraintName("fk_Movements_MvmCode");

            entity.HasOne(d => d.Partner).WithMany(p => p.Movements)
                .HasForeignKey(d => d.PartnerId)
                .HasConstraintName("fk_Movements_PartnerID");
        });

        modelBuilder.Entity<Mvmcode>(entity =>
        {
            entity.HasKey(e => e.MovementCode).HasName("PRIMARY");

            entity.ToTable("mvmcodes");

            entity.Property(e => e.MovementCode).ValueGeneratedNever();
            entity.Property(e => e.MovementType).HasMaxLength(20);
        });

        modelBuilder.Entity<Partner>(entity =>
        {
            entity.HasKey(e => e.PartnerId).HasName("PRIMARY");

            entity.ToTable("partners");

            entity.Property(e => e.PartnerId).HasColumnName("PartnerID");
            entity.Property(e => e.CreatedDate).HasColumnType("datetime");
            entity.Property(e => e.IsDealer).HasColumnType("tinyint(1)");
            entity.Property(e => e.ModifiedDate).HasColumnType("datetime");
            entity.Property(e => e.PartnerEmail).HasMaxLength(100);
            entity.Property(e => e.PartnerName).HasMaxLength(150);
            entity.Property(e => e.PartnerStatus).HasColumnType("tinyint(1)");
        });

        modelBuilder.Entity<Prdcategory>(entity =>
        {
            entity.HasKey(e => e.PrdCategoryId).HasName("PRIMARY");

            entity.ToTable("prdcategories");

            entity.Property(e => e.PrdCategoryId).HasColumnName("PrdCategoryID");
            entity.Property(e => e.ProductCategory).HasMaxLength(50);
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(e => e.ItemNumber).HasName("PRIMARY");

            entity.ToTable("products");

            entity.HasIndex(e => e.Category, "Category");

            entity.Property(e => e.ItemNumber).ValueGeneratedNever();
            entity.Property(e => e.ProductName).HasMaxLength(255);
            entity.Property(e => e.ProductStatus).HasColumnType("tinyint(1)");
            entity.Property(e => e.UnitsOfMeasure).HasMaxLength(6);

            entity.HasOne(d => d.CategoryNavigation).WithMany(p => p.Products)
                .HasForeignKey(d => d.Category)
                .HasConstraintName("fk_Products_Category");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.UserId).HasName("PRIMARY");

            entity.ToTable("users");

            entity.HasIndex(e => e.UserRole, "UserRole");

            entity.Property(e => e.UserId).HasColumnName("UserID");
            entity.Property(e => e.CreatedDate)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");
            entity.Property(e => e.FirstName).HasMaxLength(50);
            entity.Property(e => e.LastName).HasMaxLength(50);
            entity.Property(e => e.ModifiedDate).HasColumnType("datetime");
            entity.Property(e => e.Password).HasColumnType("text");
            entity.Property(e => e.Salt).HasColumnType("text");
            entity.Property(e => e.UserEmail).HasMaxLength(100);
            entity.Property(e => e.UserName).HasMaxLength(50);
            entity.Property(e => e.UserRole).HasColumnType("tinyint(1)");
            entity.Property(e => e.UserStatus).HasColumnType("tinyint(1)");

            entity.HasOne(d => d.UserRoleNavigation).WithMany(p => p.Users)
                .HasForeignKey(d => d.UserRole)
                .HasConstraintName("fk_Users_UserRole");
        });

        modelBuilder.Entity<Userrole>(entity =>
        {
            entity.HasKey(e => e.RoleId).HasName("PRIMARY");

            entity.ToTable("userroles");

            entity.Property(e => e.RoleId)
                .ValueGeneratedNever()
                .HasColumnName("RoleID");
            entity.Property(e => e.RoleName).HasMaxLength(20);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
