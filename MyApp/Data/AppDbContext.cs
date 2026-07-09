using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using MyApp.Models;

namespace MyApp.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Utilisateur> Utilisateurs { get; set; }
        public DbSet<Badge> Badges { get; set; }
        public DbSet<Biometrie> Biometries { get; set; }
        public DbSet<Local> Locaux { get; set; }
        public DbSet<Autorisation> Autorisations { get; set; }
        public DbSet<Acces> Acces { get; set; }
        public DbSet<OtpCode> OtpCodes { get; set; }
        public DbSet<QrLoginToken> QrLoginTokens { get; set; }
        public DbSet<SessionConnexion> SessionsConnexion { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Email unique
            modelBuilder.Entity<Utilisateur>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // NumSerie de badge unique
            modelBuilder.Entity<Badge>()
                .HasIndex(b => b.NumSerie)
                .IsUnique();

            // Autorisation a DEUX relations vers Utilisateur (UtilisateurId et AccordeParId)
            // Il faut préciser explicitement chaque relation pour éviter une ambiguïté EF Core
            modelBuilder.Entity<Autorisation>()
                .HasOne(a => a.Utilisateur)
                .WithMany(u => u.Autorisations)
                .HasForeignKey(a => a.UtilisateurId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Autorisation>()
                .HasOne(a => a.AccordePar)
                .WithMany()
                .HasForeignKey(a => a.AccordeParId)
                .OnDelete(DeleteBehavior.Restrict);

            // Acces : éviter les suppressions en cascade multiples (PostgreSQL refuse les cascades ambiguës)
            modelBuilder.Entity<Acces>()
                .HasOne(a => a.Utilisateur)
                .WithMany(u => u.Acces)
                .HasForeignKey(a => a.UtilisateurId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Acces>()
                .HasOne(a => a.Local)
                .WithMany(l => l.Acces)
                .HasForeignKey(a => a.LocalId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Acces>()
                .HasOne(a => a.Badge)
                .WithMany(b => b.Acces)
                .HasForeignKey(a => a.BadgeId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<SessionConnexion>()
                .HasOne(s => s.Utilisateur)
                .WithMany()
                .HasForeignKey(s => s.UtilisateurId)
                .OnDelete(DeleteBehavior.Cascade);

            // ── Forcer toutes les DateTime en UTC (obligatoire pour Npgsql / timestamptz) ──
            var utcConverter = new ValueConverter<DateTime, DateTime>(
                v => v.Kind == DateTimeKind.Utc ? v : DateTime.SpecifyKind(v, DateTimeKind.Utc),
                v => DateTime.SpecifyKind(v, DateTimeKind.Utc)
            );

            var nullableUtcConverter = new ValueConverter<DateTime?, DateTime?>(
                v => v.HasValue
                    ? (v.Value.Kind == DateTimeKind.Utc ? v.Value : DateTime.SpecifyKind(v.Value, DateTimeKind.Utc))
                    : v,
                v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : v
            );

            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                foreach (var property in entityType.GetProperties())
                {
                    if (property.ClrType == typeof(DateTime))
                        property.SetValueConverter(utcConverter);
                    else if (property.ClrType == typeof(DateTime?))
                        property.SetValueConverter(nullableUtcConverter);
                }
            }
        }
    }
}