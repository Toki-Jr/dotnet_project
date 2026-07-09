using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.DTOs;
using MyApp.Models;

namespace MyApp.Services
{
    public interface IBadgeService
    {
        Task<List<BadgeResponseDto>> GetAllAsync();
        Task<BadgeResponseDto?> GetByIdAsync(int id);
        Task<BadgeResponseDto> CreateAsync(CreateBadgeDto dto);
        Task<bool> UpdateAsync(int id, UpdateBadgeDto dto);
        Task<bool> RevoquerAsync(int id);
        Task<bool> AssignerAsync(int id, AssignerBadgeDto dto);
        Task<bool> DesassignerAsync(int id);
        Task ValiderPourAccesAsync(string numeroBadge, int utilisateurId);
    }

    public class BadgeService : IBadgeService
    {
        private readonly AppDbContext _context;

        public BadgeService(AppDbContext context)
        {
            _context = context;
        }

        // ── Récupérer tous les badges ──
        public async Task<List<BadgeResponseDto>> GetAllAsync()
        {
            return await _context.Badges
                .Include(b => b.Utilisateur)
                .Select(b => ToDto(b))
                .ToListAsync();
        }

        // ── Récupérer un badge par ID ──
        public async Task<BadgeResponseDto?> GetByIdAsync(int id)
        {
            var badge = await _context.Badges
                .Include(b => b.Utilisateur)
                .FirstOrDefaultAsync(b => b.Id == id);

            return badge == null ? null : ToDto(badge);
        }

        // ── Enregistrer un nouveau badge ──
        public async Task<BadgeResponseDto> CreateAsync(CreateBadgeDto dto)
        {
            bool serieExiste = await _context.Badges.AnyAsync(b => b.NumSerie == dto.NumSerie);
            if (serieExiste)
                throw new InvalidOperationException("Ce numéro de série est déjà enregistré.");

            if (!Enum.TryParse<TypeBadge>(dto.Type, true, out var type))
                throw new InvalidOperationException("Type de badge invalide. Utilisez RFID, NFC ou Smartcard.");

            // Si un utilisateur est spécifié, vérifier qu'il n'a pas déjà un badge actif
            if (dto.UtilisateurId != null)
            {
                bool dejaBadge = await _context.Badges.AnyAsync(b =>
                    b.UtilisateurId == dto.UtilisateurId && b.Actif);
                if (dejaBadge)
                    throw new InvalidOperationException("Cet utilisateur possède déjà un badge actif.");
            }

            var badge = new Badge
            {
                NumSerie       = dto.NumSerie,
                Type           = type,
                DateEmission   = DateTime.UtcNow,
                DateExpiration = dto.DateExpiration,
                Actif          = true,
                UtilisateurId  = dto.UtilisateurId,
            };

            _context.Badges.Add(badge);
            await _context.SaveChangesAsync();

            // Recharger avec l'utilisateur si assigné
            await _context.Entry(badge).Reference(b => b.Utilisateur).LoadAsync();
            return ToDto(badge);
        }

        // ── Modifier un badge (date expiration, actif) ──
        public async Task<bool> UpdateAsync(int id, UpdateBadgeDto dto)
        {
            var badge = await _context.Badges.FindAsync(id);
            if (badge == null) return false;

            if (dto.DateExpiration != null) badge.DateExpiration = dto.DateExpiration;
            if (dto.Actif != null)          badge.Actif          = dto.Actif.Value;

            await _context.SaveChangesAsync();
            return true;
        }

        // ── Révoquer un badge (désactivation) ──
        public async Task<bool> RevoquerAsync(int id)
        {
            var badge = await _context.Badges.FindAsync(id);
            if (badge == null) return false;

            badge.Actif = false;
            await _context.SaveChangesAsync();
            return true;
        }

        // ── Assigner un badge libre à un utilisateur ──
        public async Task<bool> AssignerAsync(int id, AssignerBadgeDto dto)
        {
            var badge = await _context.Badges.FindAsync(id);
            if (badge == null) return false;

            if (badge.UtilisateurId != null)
                throw new InvalidOperationException("Ce badge est déjà assigné à un utilisateur.");

            bool utilisateurExiste = await _context.Utilisateurs.AnyAsync(u => u.Id == dto.UtilisateurId);
            if (!utilisateurExiste)
                throw new InvalidOperationException("Utilisateur introuvable.");

            bool dejaBadge = await _context.Badges.AnyAsync(b =>
                b.UtilisateurId == dto.UtilisateurId && b.Actif && b.Id != id);
            if (dejaBadge)
                throw new InvalidOperationException("Cet utilisateur possède déjà un badge actif.");

            badge.UtilisateurId = dto.UtilisateurId;
            badge.Actif         = true;
            await _context.SaveChangesAsync();
            return true;
        }

        // ── Désassigner un badge (le remettre en stock) ──
        public async Task<bool> DesassignerAsync(int id)
        {
            var badge = await _context.Badges.FindAsync(id);
            if (badge == null) return false;

            badge.UtilisateurId = null;
            await _context.SaveChangesAsync();
            return true;
        }

        // ── Conversion entité → DTO ──
        private static BadgeResponseDto ToDto(Badge b)
        {
            string statut;
            if (!b.Actif)
                statut = "Révoqué";
            else if (b.UtilisateurId == null)
                statut = "NonAssigné";
            else if (b.DateExpiration != null && b.DateExpiration < DateTime.UtcNow)
                statut = "Expiré";
            else
                statut = "Actif";

            return new BadgeResponseDto
            {
                Id             = b.Id,
                NumSerie       = b.NumSerie,
                Type           = b.Type.ToString(),
                DateEmission   = b.DateEmission,
                DateExpiration = b.DateExpiration,
                Actif          = b.Actif,
                UtilisateurId  = b.UtilisateurId,
                NomUtilisateur = b.Utilisateur != null
                    ? $"{b.Utilisateur.Prenom} {b.Utilisateur.Nom}"
                    : null,
                Statut = statut,
            };
        }

        public async Task ValiderPourAccesAsync(string numeroBadge, int utilisateurId)
        {
            var badge = await _context.Badges
                .FirstOrDefaultAsync(b => b.NumSerie == numeroBadge);

            if (badge == null)
                throw new UnauthorizedAccessException("Badge inconnu.");

            if (badge.UtilisateurId != utilisateurId)
                throw new UnauthorizedAccessException("Ce badge ne vous appartient pas.");

            if (!badge.Actif)
                throw new UnauthorizedAccessException("Ce badge est révoqué.");

            if (badge.DateExpiration != null && badge.DateExpiration < DateTime.UtcNow)
                throw new UnauthorizedAccessException("Ce badge a expiré.");
        }
    }
}