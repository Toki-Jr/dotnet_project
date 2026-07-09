using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.DTOs;
using MyApp.Models;

namespace MyApp.Services
{
    public interface IAccesService
    {
        Task<AccesResultDto> ScannerAsync(ScanBadgeDto dto);
        Task<JournalAccesDto> GetJournalAsync(
            int? localId, int? utilisateurId, string? resultat,
            DateTime? dateDebut, DateTime? dateFin, int page, int taille);
    }

    public class AccesService : IAccesService
    {
        private readonly AppDbContext _context;

        public AccesService(AppDbContext context)
        {
            _context = context;
        }

        // ── Scanner un badge sur un local ──
        public async Task<AccesResultDto> ScannerAsync(ScanBadgeDto dto)
        {
            if (!Enum.TryParse<SensAcces>(dto.Sens, true, out var sens))
                throw new InvalidOperationException("Sens invalide (Entree ou Sortie).");

            var local = await _context.Locaux.FindAsync(dto.LocalId);
            if (local == null || !local.Actif)
                throw new InvalidOperationException("Local introuvable ou inactif.");

            var badge = await _context.Badges
                .FirstOrDefaultAsync(b => b.NumSerie == dto.NumSerieBadge);

            // Badge inconnu : refus sans log, pas d'utilisateur à rattacher
            if (badge == null)
            {
                return new AccesResultDto
                {
                    Autorise  = false,
                    Motif     = "Badge inconnu.",
                    DateHeure = DateTime.UtcNow,
                };
            }

            if (!badge.Actif || badge.UtilisateurId == null ||
                (badge.DateExpiration.HasValue && badge.DateExpiration < DateTime.UtcNow))
            {
                if (badge.UtilisateurId != null)
                {
                    await EnregistrerAccesAsync(badge.UtilisateurId.Value, local.Id, badge.Id, sens,
                        MoyenAuth.Badge, ResultatAcces.RefuseBadgeInvalide);
                }

                return new AccesResultDto
                {
                    Autorise  = false,
                    Motif     = "Badge inactif, expiré ou non assigné.",
                    DateHeure = DateTime.UtcNow,
                };
            }

            var (motifRefus, typeRefus) = await VerifierAutorisationAsync(badge.UtilisateurId.Value, local.Id);
            var resultat = motifRefus == null ? ResultatAcces.Accorde : typeRefus!.Value;

            await EnregistrerAccesAsync(badge.UtilisateurId.Value, local.Id, badge.Id, sens,
                MoyenAuth.Badge, resultat);
            return new AccesResultDto
            {
                Autorise  = resultat == ResultatAcces.Accorde,
                Motif     = motifRefus,
                DateHeure = DateTime.UtcNow,
            };
        }

        // ── Journal des entrées/sorties avec filtres + pagination ──
        public async Task<JournalAccesDto> GetJournalAsync(
            int? localId, int? utilisateurId, string? resultat,
            DateTime? dateDebut, DateTime? dateFin, int page, int taille)
        {
            var query = _context.Acces
                .Include(a => a.Utilisateur)
                .Include(a => a.Local)
                .Include(a => a.Badge)
                .AsQueryable();

            if (localId.HasValue)        query = query.Where(a => a.LocalId == localId);
            if (utilisateurId.HasValue)  query = query.Where(a => a.UtilisateurId == utilisateurId);

            if (dateDebut.HasValue)
                query = query.Where(a => a.DateHeure >= DateTime.SpecifyKind(dateDebut.Value, DateTimeKind.Utc));
            if (dateFin.HasValue)
                query = query.Where(a => a.DateHeure <= DateTime.SpecifyKind(dateFin.Value, DateTimeKind.Utc));

            if (!string.IsNullOrEmpty(resultat) && Enum.TryParse<ResultatAcces>(resultat, true, out var r))
                query = query.Where(a => a.Resultat == r);

            var total = await query.CountAsync();

            var items = await query
                .OrderByDescending(a => a.DateHeure)
                .Skip((page - 1) * taille)
                .Take(taille)
                .Select(a => new AccesResponseDto
                {
                    Id             = a.Id,
                    UtilisateurId  = a.UtilisateurId,
                    NomUtilisateur = $"{a.Utilisateur.Prenom} {a.Utilisateur.Nom}",
                    LocalId        = a.LocalId,
                    NomLocal       = a.Local.Nom,
                    NumSerieBadge  = a.Badge != null ? a.Badge.NumSerie : null,
                    DateHeure      = a.DateHeure,
                    Sens           = a.Sens.ToString(),
                    Resultat       = a.Resultat.ToString(),
                    MoyenAuth      = a.MoyenAuth.ToString(),
                })
                .ToListAsync();

            return new JournalAccesDto
            {
                Total  = total,
                Page   = page,
                Taille = taille,
                Items  = items,
            };
        }

        private async Task<(string? Motif, ResultatAcces? Resultat)> VerifierAutorisationAsync(int utilisateurId, int localId)
        {
            var maintenantUtc = DateTime.UtcNow;

            var autorisation = await _context.Autorisations.FirstOrDefaultAsync(a =>
                a.LocalId == localId &&
                a.UtilisateurId == utilisateurId &&
                a.DateDebut <= maintenantUtc &&
                (a.DateFin == null || a.DateFin > maintenantUtc));

            if (autorisation == null)
                return ("Vous n'êtes pas autorisé à accéder à ce local, ou votre autorisation a expiré.", ResultatAcces.RefuseAutre);

            if (!string.IsNullOrWhiteSpace(autorisation.PlageHoraire))
            {
                if (!EstDansLaPlageHoraire(autorisation.PlageHoraire, maintenantUtc))
                {
                    return ($"Accès refusé : hors de la plage horaire autorisée ({autorisation.PlageHoraire}).", ResultatAcces.RefuseHorsHoraire);
                }
            }

            return (null, null);
        }

        private static bool EstDansLaPlageHoraire(string plageHoraire, DateTime maintenantUtc)
        {
            var parts = plageHoraire.Split('-', StringSplitOptions.TrimEntries);
            if (parts.Length != 2) return true; // format non reconnu -> ne bloque pas

            if (!TimeSpan.TryParse(parts[0], out var heureDebut) ||
                !TimeSpan.TryParse(parts[1], out var heureFin))
                return true; // format invalide -> ne bloque pas

            // ⚠️ Même remarque que pour LocalService : adapte le fuseau si le serveur
            // ne tourne pas dans le même fuseau que tes utilisateurs
            var heureActuelle = maintenantUtc.ToLocalTime().TimeOfDay;

            if (heureDebut <= heureFin)
            {
                // Cas normal, ex: 08:00-10:00
                return heureActuelle >= heureDebut && heureActuelle <= heureFin;
            }
            else
            {
                // Cas plage à cheval sur minuit, ex: 22:00-06:00
                return heureActuelle >= heureDebut || heureActuelle <= heureFin;
            }
        }

        private async Task EnregistrerAccesAsync(
            int utilisateurId, int localId, int? badgeId, SensAcces sens,
            MoyenAuth moyen, ResultatAcces resultat)
        {
            _context.Acces.Add(new Acces
            {
                UtilisateurId = utilisateurId,
                LocalId       = localId,
                BadgeId       = badgeId,
                DateHeure     = DateTime.UtcNow,
                Sens          = sens,
                Resultat      = resultat,
                MoyenAuth     = moyen,
            });
            await _context.SaveChangesAsync();
        }
    }
}