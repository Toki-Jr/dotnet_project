using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.DTOs;
using MyApp.Models;

namespace MyApp.Services
{
    public interface ILocalService
    {
        Task<List<LocalResponseDto>> GetAllAsync();
        Task<LocalDetailDto?> GetByIdAsync(int id);
        Task<LocalResponseDto> CreateAsync(CreateLocalDto dto);
        Task<bool> UpdateAsync(int id, UpdateLocalDto dto);
        Task<bool> DeleteAsync(int id);

        Task<List<LocalResponseDto>> GetLocauxAutorisesAsync(int utilisateurId);
        Task<LocalPublicDto?> GetInfoBasiqueSiAutoriseAsync(int localId, int utilisateurId);
        Task VerifierAutorisationAsync(int localId, int utilisateurId);
        Task<ContenuLocalDto> AccorderAccesAsync(int localId, int utilisateurId);
        Task<ValidationAccesResultDto> DemarrerValidationAsync(int localId, int utilisateurId);
        Task<ContenuLocalDto> ValiderOtpAsync(int localId, int utilisateurId, string code);
        Task JournaliserEchecAsync(int localId, int utilisateurId, string motif);

        Task<string> DefinirPhotoAsync(int localId, IFormFile fichier);
        // Autorisations
        Task<AutorisationDto> AjouterAutorisationAsync(int localId, int adminId, CreateAutorisationDto dto);
        Task<bool> SupprimerAutorisationAsync(int autorisationId);
        Task<SortieResultDto> EnregistrerSortieAsync(int localId, string numeroBadge);
        
    }

    public class LocalService : ILocalService
    {
        private readonly AppDbContext _context;
        private readonly IFileStorageService _fileStorage;
        private readonly IEmailService _emailService;
        private const int NiveauSeuil2FA = 3;

        public LocalService(AppDbContext context, IFileStorageService fileStorage, IEmailService emailService)
        {
            _context = context;
            _fileStorage = fileStorage;
            _emailService = emailService;
        }

        // ── Récupérer tous les locaux ──
        public async Task<List<LocalResponseDto>> GetAllAsync()
        {
            return await _context.Locaux
                .Where(l => l.Actif)
                .Select(l => new LocalResponseDto
                {
                    Id               = l.Id,
                    Nom              = l.Nom,
                    Batiment         = l.Batiment,
                    Etage            = l.Etage,
                    NiveauSecurite   = l.NiveauSecurite,
                    Type             = l.Type.ToString(),
                    Actif            = l.Actif,
                    NombreAutorisations = l.Autorisations.Count,
                })
                .ToListAsync();
        }

        public async Task<string> DefinirPhotoAsync(int localId, IFormFile fichier)
        {
            var local = await _context.Locaux.FindAsync(localId);
            if (local == null)
                throw new InvalidOperationException("Local introuvable.");

            var ancienneUrl = local.PhotoUrl;

            var nouvelleUrl = await _fileStorage.SavePhotoLocalAsync(fichier);
            local.PhotoUrl = nouvelleUrl;

            await _context.SaveChangesAsync();

            _fileStorage.SupprimerPhoto(ancienneUrl);

            return nouvelleUrl;
        }

        // ── Récupérer un local avec ses autorisations ──
        public async Task<LocalDetailDto?> GetByIdAsync(int id)
        {
            var local = await _context.Locaux
                .Include(l => l.Autorisations)
                    .ThenInclude(a => a.Utilisateur)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (local == null) return null;

            return new LocalDetailDto
            {
                Id               = local.Id,
                Nom              = local.Nom,
                Batiment         = local.Batiment,
                Etage            = local.Etage,
                NiveauSecurite   = local.NiveauSecurite,
                Type             = local.Type.ToString(),
                Actif            = local.Actif,
                PhotoUrl         = local.PhotoUrl,
                Description      = local.Description,
                NombreAutorisations = local.Autorisations.Count,
                Autorisations    = local.Autorisations.Select(a => new AutorisationDto
                {
                    Id             = a.Id,
                    UtilisateurId  = a.UtilisateurId,
                    NomUtilisateur = $"{a.Utilisateur.Prenom} {a.Utilisateur.Nom}",
                    PlageHoraire   = a.PlageHoraire,
                    DateDebut      = a.DateDebut,
                    DateFin        = a.DateFin,
                }).ToList(),
            };
        }

        // ── Créer un local ──
        public async Task<LocalResponseDto> CreateAsync(CreateLocalDto dto)
        {
            if (!Enum.TryParse<TypeLocal>(dto.Type, true, out var type))
                throw new InvalidOperationException("Type de local invalide.");

            if (dto.NiveauSecurite < 1 || dto.NiveauSecurite > 5)
                throw new InvalidOperationException("Le niveau de sécurité doit être entre 1 et 5.");

            var local = new Local
            {
                Nom            = dto.Nom,
                Batiment       = dto.Batiment,
                Etage          = dto.Etage,
                NiveauSecurite = dto.NiveauSecurite,
                Type           = type,
                PhotoUrl       = dto.PhotoUrl,
                Description    = dto.Description,
                Actif          = true,
            };

            _context.Locaux.Add(local);
            await _context.SaveChangesAsync();

            return new LocalResponseDto
            {
                Id             = local.Id,
                Nom            = local.Nom,
                Batiment       = local.Batiment,
                Etage          = local.Etage,
                NiveauSecurite = local.NiveauSecurite,
                Type           = local.Type.ToString(),
                Actif          = local.Actif,
                NombreAutorisations = 0,
            };
        }

        // ── Modifier un local ──
        public async Task<bool> UpdateAsync(int id, UpdateLocalDto dto)
        {
            var local = await _context.Locaux.FindAsync(id);
            if (local == null) return false;

            if (dto.Nom != null)      local.Nom      = dto.Nom;
            if (dto.Batiment != null) local.Batiment = dto.Batiment;
            if (dto.Etage != null)    local.Etage    = dto.Etage;
            if (dto.Actif != null)    local.Actif    = dto.Actif.Value;
            if (dto.PhotoUrl != null)    local.PhotoUrl    = dto.PhotoUrl;
            if (dto.Description != null) local.Description = dto.Description;

            if (dto.NiveauSecurite != null)
            {
                if (dto.NiveauSecurite < 1 || dto.NiveauSecurite > 5)
                    throw new InvalidOperationException("Le niveau de sécurité doit être entre 1 et 5.");
                local.NiveauSecurite = dto.NiveauSecurite.Value;
            }

            if (dto.Type != null)
            {
                if (!Enum.TryParse<TypeLocal>(dto.Type, true, out var type))
                    throw new InvalidOperationException("Type de local invalide.");
                local.Type = type;
            }

            await _context.SaveChangesAsync();
            return true;
        }

        // ── Supprimer un local (désactivation douce) ──
        public async Task<bool> DeleteAsync(int id)
        {
            var local = await _context.Locaux.FindAsync(id);
            if (local == null) return false;

            local.Actif = false;
            await _context.SaveChangesAsync();
            return true;
        }

        // ── Ajouter une autorisation sur un local ──
        public async Task<AutorisationDto> AjouterAutorisationAsync(int localId, int adminId, CreateAutorisationDto dto)
        {
            var localExiste = await _context.Locaux.AnyAsync(l => l.Id == localId);
            if (!localExiste)
                throw new InvalidOperationException("Local introuvable.");

            var utilisateurExiste = await _context.Utilisateurs.AnyAsync(u => u.Id == dto.UtilisateurId);
            if (!utilisateurExiste)
                throw new InvalidOperationException("Utilisateur introuvable.");

            bool dejaAutorise = await _context.Autorisations.AnyAsync(a =>
                a.LocalId == localId &&
                a.UtilisateurId == dto.UtilisateurId &&
                (a.DateFin == null || a.DateFin > DateTime.UtcNow));

            if (dejaAutorise)
                throw new InvalidOperationException("Cet utilisateur a déjà une autorisation active sur ce local.");

            var autorisation = new Autorisation
            {
                LocalId        = localId,
                UtilisateurId  = dto.UtilisateurId,
                PlageHoraire   = dto.PlageHoraire,
                DateDebut      = DateTime.SpecifyKind(dto.DateDebut, DateTimeKind.Utc),
                DateFin        = dto.DateFin.HasValue
                                    ? DateTime.SpecifyKind(dto.DateFin.Value, DateTimeKind.Utc)
                                    : null,
                AccordeParId   = adminId,
            };

            _context.Autorisations.Add(autorisation);
            await _context.SaveChangesAsync();

            var utilisateur = await _context.Utilisateurs.FindAsync(dto.UtilisateurId);

            return new AutorisationDto
            {
                Id             = autorisation.Id,
                UtilisateurId  = autorisation.UtilisateurId,
                NomUtilisateur = $"{utilisateur!.Prenom} {utilisateur.Nom}",
                PlageHoraire   = autorisation.PlageHoraire,
                DateDebut      = autorisation.DateDebut,
                DateFin        = autorisation.DateFin,
            };
        }

        // ── Supprimer une autorisation ──
        public async Task<bool> SupprimerAutorisationAsync(int autorisationId)
        {
            var autorisation = await _context.Autorisations.FindAsync(autorisationId);
            if (autorisation == null) return false;

            _context.Autorisations.Remove(autorisation);
            await _context.SaveChangesAsync();
            return true;
        }

        // Locaux autorisés pour un utilisateur donné
        public async Task<List<LocalResponseDto>> GetLocauxAutorisesAsync(int utilisateurId)
        {
            var maintenant = DateTime.UtcNow;
            return await _context.Autorisations
                .Where(a =>
                    a.UtilisateurId == utilisateurId &&
                    a.DateDebut <= maintenant &&
                    (a.DateFin == null || a.DateFin > maintenant))
                .Select(a => new LocalResponseDto
                {
                    Id               = a.Local.Id,
                    Nom              = a.Local.Nom,
                    Batiment         = a.Local.Batiment,
                    Etage            = a.Local.Etage,
                    NiveauSecurite   = a.Local.NiveauSecurite,
                    Type             = a.Local.Type.ToString(),
                    Actif            = a.Local.Actif,
                    NombreAutorisations = a.Local.Autorisations.Count,
                })
                .Where(l => l.Actif)
                .ToListAsync();
        }

        // ✅ Infos basiques si l'utilisateur est autorisé sur ce local
        // (VerifierAutorisationAsync fait déjà toute la vérification : plus besoin de dupliquer)
        public async Task<LocalPublicDto?> GetInfoBasiqueSiAutoriseAsync(int localId, int utilisateurId)
        {
            await VerifierAutorisationAsync(localId, utilisateurId);

            var local = await _context.Locaux.FindAsync(localId);
            if (local == null) return null;

            return new LocalPublicDto
            {
                Id             = local.Id,
                Nom            = local.Nom,
                Batiment       = local.Batiment,
                NiveauSecurite = local.NiveauSecurite,
                Type           = local.Type.ToString(),
            };
        }

        // ✅ Vérifie autorisation + date + plage horaire — LE point de contrôle central
        public async Task VerifierAutorisationAsync(int localId, int utilisateurId)
        {
            var maintenantUtc = DateTime.UtcNow;

            var autorisation = await _context.Autorisations.FirstOrDefaultAsync(a =>
                a.LocalId == localId &&
                a.UtilisateurId == utilisateurId &&
                a.DateDebut <= maintenantUtc &&
                (a.DateFin == null || a.DateFin > maintenantUtc));

            if (autorisation == null)
                throw new UnauthorizedAccessException("Vous n'êtes pas autorisé à accéder à ce local, ou votre autorisation a expiré.");

            // ✅ Vérification de la plage horaire, format attendu: "HH:mm-HH:mm" (ex: "08:00-10:00")
            if (!string.IsNullOrWhiteSpace(autorisation.PlageHoraire))
            {
                if (!EstDansLaPlageHoraire(autorisation.PlageHoraire, maintenantUtc))
                {
                    throw new UnauthorizedAccessException(
                        $"Accès refusé : hors de la plage horaire autorisée ({autorisation.PlageHoraire}).");
                }
            }
        }

        // Parse "08:00-10:00" et compare à l'heure actuelle
        private static bool EstDansLaPlageHoraire(string plageHoraire, DateTime maintenantUtc)
        {
            var parts = plageHoraire.Split('-', StringSplitOptions.TrimEntries);
            if (parts.Length != 2) return true; // format non reconnu -> ne bloque pas

            if (!TimeSpan.TryParse(parts[0], out var heureDebut) ||
                !TimeSpan.TryParse(parts[1], out var heureFin))
                return true; // format invalide -> ne bloque pas

            // ⚠️ Adapte ce fuseau à celui de tes utilisateurs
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

        // Journalise et retourne le contenu du local
        public async Task<ContenuLocalDto> AccorderAccesAsync(int localId, int utilisateurId)
        {
            var local = await _context.Locaux.FindAsync(localId);
            if (local == null) throw new InvalidOperationException("Local introuvable.");

            var badge = await _context.Badges
                .FirstOrDefaultAsync(b => b.UtilisateurId == utilisateurId && b.Actif);

            var acces = new Acces
            {
                UtilisateurId = utilisateurId,
                LocalId       = localId,
                BadgeId       = badge?.Id,
                DateHeure     = DateTime.UtcNow,
                Sens          = SensAcces.Entree,
                Resultat      = ResultatAcces.Accorde,
                MoyenAuth     = MoyenAuth.Badge,
            };
            _context.Acces.Add(acces);
            await _context.SaveChangesAsync();

            return new ContenuLocalDto
            {
                Id            = local.Id,
                Nom           = local.Nom,
                SchemaUrl     = local.PhotoUrl,
                Description   = local.Description,
                AccesAccordeA = DateTime.UtcNow,
            };
        }

        // Journalise un échec d'accès
        public async Task JournaliserEchecAsync(int localId, int utilisateurId, string motif)
        {
            var badge = await _context.Badges
                .FirstOrDefaultAsync(b => b.UtilisateurId == utilisateurId && b.Actif);

            var acces = new Acces
            {
                UtilisateurId = utilisateurId,
                LocalId       = localId,
                BadgeId       = badge?.Id,
                DateHeure     = DateTime.UtcNow,
                Sens          = SensAcces.Entree,
                Resultat      = ResultatAcces.RefuseAutre,
                MoyenAuth     = MoyenAuth.Badge,
            };
            _context.Acces.Add(acces);
            await _context.SaveChangesAsync();
        }

        // ✅ Vérifie l'autorisation AVANT d'accorder l'accès ou d'envoyer l'OTP
        public async Task<ValidationAccesResultDto> DemarrerValidationAsync(int localId, int utilisateurId)
        {
            var local = await _context.Locaux.FindAsync(localId);
            if (local == null) throw new InvalidOperationException("Local introuvable.");

            try
            {
                await VerifierAutorisationAsync(localId, utilisateurId);
            }
            catch (UnauthorizedAccessException ex)
            {
                await JournaliserEchecAsync(localId, utilisateurId, ex.Message);
                throw;
            }

            // Niveau faible : accès direct, après vérification
            if (local.NiveauSecurite < NiveauSeuil2FA)
            {
                var contenuDirect = await AccorderAccesAsync(localId, utilisateurId);
                return new ValidationAccesResultDto { OtpRequis = false, Contenu = contenuDirect };
            }

            // Niveau élevé : génère et envoie un OTP
            var code = Random.Shared.Next(0, 1_000_000).ToString("D6");

            var otp = new OtpCode
            {
                UtilisateurId = utilisateurId,
                LocalId       = localId,
                Code          = code,
                ExpirationUtc = DateTime.UtcNow.AddMinutes(15),
            };
            _context.OtpCodes.Add(otp);
            await _context.SaveChangesAsync();

            var utilisateur = await _context.Utilisateurs.FindAsync(utilisateurId);
            if (utilisateur == null) throw new InvalidOperationException("Utilisateur introuvable.");

            await _emailService.EnvoyerOtpAsync(utilisateur.Email, code, local.Nom);

            return new ValidationAccesResultDto
            {
                OtpRequis = true,
                Message = $"Un code a été envoyé à {MasquerEmail(utilisateur.Email)}.",
            };
        }

        // ✅ Re-vérifie l'autorisation au moment de VALIDER l'OTP,
        // pas seulement au moment de le demander
        public async Task<ContenuLocalDto> ValiderOtpAsync(int localId, int utilisateurId, string code)
        {
            var otp = await _context.OtpCodes
                .Where(o => o.LocalId == localId && o.UtilisateurId == utilisateurId && !o.Utilise)
                .OrderByDescending(o => o.DateCreation)
                .FirstOrDefaultAsync();

            if (otp == null || otp.Code != code.Trim() || otp.ExpirationUtc < DateTime.UtcNow)
                throw new UnauthorizedAccessException("Code invalide ou expiré.");

            try
            {
                await VerifierAutorisationAsync(localId, utilisateurId);
            }
            catch (UnauthorizedAccessException ex)
            {
                await JournaliserEchecAsync(localId, utilisateurId, ex.Message);
                throw;
            }

            otp.Utilise = true;
            await _context.SaveChangesAsync();

            return await AccorderAccesAsync(localId, utilisateurId);
        }

        private static string MasquerEmail(string email)
        {
            var parts = email.Split('@');
            if (parts.Length != 2 || parts[0].Length < 2) return email;
            return $"{parts[0][0]}***@{parts[1]}";
        }

        public async Task<SortieResultDto> EnregistrerSortieAsync(int localId, string numeroBadge)
        {
            var badge = await _context.Badges
                .FirstOrDefaultAsync(b => b.NumSerie == numeroBadge && b.Actif);

            if (badge == null || badge.UtilisateurId == null)
                throw new InvalidOperationException("Badge invalide.");

            var acces = new Acces
            {
                UtilisateurId = badge.UtilisateurId.Value,
                LocalId       = localId,
                BadgeId       = badge.Id,
                DateHeure     = DateTime.UtcNow,
                Sens          = SensAcces.Sortie,
                Resultat      = ResultatAcces.Accorde,
                MoyenAuth     = MoyenAuth.Badge,
            };

            _context.Acces.Add(acces);
            await _context.SaveChangesAsync();

            return new SortieResultDto { Message = "Sortie enregistrée.", DateHeure = acces.DateHeure };
        }
    }
}