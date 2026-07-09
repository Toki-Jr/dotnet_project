using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.DTOs;
using MyApp.Models;
using System.Globalization;
using System.Text;

namespace MyApp.Services
{
    public class RapportService : IRapportService
    {
        private readonly AppDbContext _context;
        private static readonly string[] JoursSemaine = { "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim" };

        public RapportService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<RapportsResumeDto> GetResumeAsync(int nbJours)
        {
            var dateDebut = DateTime.UtcNow.Date.AddDays(-nbJours);

            var accesPeriode = await _context.Acces
                .Where(a => a.DateHeure >= dateDebut)
                .Include(a => a.Local)
                .ToListAsync();

            // --- Accès par jour (semaine en cours, Lundi à Dimanche) ---
            var lundiCourant = DateTime.UtcNow.Date.AddDays(-(int)(DateTime.UtcNow.DayOfWeek == DayOfWeek.Sunday ? 6 : (int)DateTime.UtcNow.DayOfWeek - 1));
            var accesSemaine = await _context.Acces
                .Where(a => a.DateHeure >= lundiCourant && a.DateHeure < lundiCourant.AddDays(7))
                .ToListAsync();

            var accesParJour = new List<AccesParJourDto>();
            for (int i = 0; i < 7; i++)
            {
                var jourDate = lundiCourant.AddDays(i);
                var count = accesSemaine.Count(a => a.DateHeure.Date == jourDate.Date);
                accesParJour.Add(new AccesParJourDto { Jour = JoursSemaine[i], Total = count });
            }

            // --- Répartition ---
            var total = accesPeriode.Count;
            var accordes = accesPeriode.Count(a => a.Resultat == ResultatAcces.Accorde);
            var refusBadge = accesPeriode.Count(a => a.Resultat == ResultatAcces.RefuseBadgeInvalide);
            var refusHoraire = accesPeriode.Count(a => a.Resultat == ResultatAcces.RefuseHorsHoraire);
            var refusAutre = accesPeriode.Count(a => a.Resultat == ResultatAcces.RefuseAutre);

            double Pct(int n) => total == 0 ? 0 : Math.Round((double)n / total * 100, 1);

            var repartition = new List<RepartitionDto>
            {
                new() { Label = "Accordés", Pct = Pct(accordes) },
                new() { Label = "Refusés (badge invalide)", Pct = Pct(refusBadge) },
                new() { Label = "Refusés (hors horaire)", Pct = Pct(refusHoraire) },
                new() { Label = "Refusés (autre)", Pct = Pct(refusAutre) },
            };

            // --- Top locaux avec le plus de refus ---
            var topLocaux = accesPeriode
                .Where(a => a.Resultat != ResultatAcces.Accorde)
                .GroupBy(a => a.Local.Nom)
                .Select(g => new TopLocalDto { Local = g.Key, Refus = g.Count() })
                .OrderByDescending(t => t.Refus)
                .Take(3)
                .ToList();

            return new RapportsResumeDto
            {
                AccesParJour = accesParJour,
                Repartition = repartition,
                TopLocaux = topLocaux,
                TotalEvenements = total
            };
        }

        public async Task<byte[]> ExporterCsvAsync(int nbJours)
        {
            var dateDebut = DateTime.UtcNow.Date.AddDays(-nbJours);

            var acces = await _context.Acces
                .Where(a => a.DateHeure >= dateDebut)
                .Include(a => a.Local)
                .OrderByDescending(a => a.DateHeure)
                .ToListAsync();

            var sb = new StringBuilder();
            sb.AppendLine("Date;Heure;Local;Résultat");

            foreach (var a in acces)
            {
                sb.AppendLine(string.Join(";",
                    a.DateHeure.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture),
                    a.DateHeure.ToString("HH:mm:ss"),
                    a.Local?.Nom ?? "N/A",
                    a.Resultat.ToString()
                ));
            }

            return Encoding.UTF8.GetBytes(sb.ToString());
        }
    }
}