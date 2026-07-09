using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.DTOs;
using MyApp.Models;

namespace MyApp.Services
{
    public interface IUtilisateurService
    {
        Task<List<UtilisateurResponseDto>> GetAllAsync();
        Task<UtilisateurResponseDto?> GetByIdAsync(int id);
        Task<UtilisateurResponseDto> CreateAsync(CreateUtilisateurDto dto);
        Task<bool> UpdateAsync(int id, UpdateUtilisateurDto dto);
        Task<bool> DeleteAsync(int id);
    }

    public class UtilisateurService : IUtilisateurService
    {
        private readonly AppDbContext _context;

        public UtilisateurService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<UtilisateurResponseDto>> GetAllAsync()
        {
            return await _context.Utilisateurs
                .Select(u => ToDto(u))
                .ToListAsync();
        }

        public async Task<UtilisateurResponseDto?> GetByIdAsync(int id)
        {
            var u = await _context.Utilisateurs.FindAsync(id);
            return u == null ? null : ToDto(u);
        }

        public async Task<UtilisateurResponseDto> CreateAsync(CreateUtilisateurDto dto)
        {
            // Vérifie que l'email n'existe pas déjà
            bool emailExiste = await _context.Utilisateurs.AnyAsync(u => u.Email == dto.Email);
            if (emailExiste)
                throw new InvalidOperationException("Cet email est déjà utilisé.");

            if (!Enum.TryParse<RoleUtilisateur>(dto.Role, true, out var role))
                throw new InvalidOperationException("Rôle invalide. Utilisez Admin, Agent ou Visiteur.");

            var utilisateur = new Utilisateur
            {
                Nom = dto.Nom,
                Prenom = dto.Prenom,
                Email = dto.Email,
                // BCrypt hash le mot de passe, jamais stocké en clair
                MotDePasseHash = BCrypt.Net.BCrypt.HashPassword(dto.MotDePasse),
                Role = role,
                Statut = StatutUtilisateur.Actif,
                DateCreation = DateTime.UtcNow
            };

            _context.Utilisateurs.Add(utilisateur);
            await _context.SaveChangesAsync();

            return ToDto(utilisateur);
        }

        public async Task<bool> UpdateAsync(int id, UpdateUtilisateurDto dto)
        {
            var u = await _context.Utilisateurs.FindAsync(id);
            if (u == null) return false;

            if (dto.Nom != null) u.Nom = dto.Nom;
            if (dto.Prenom != null) u.Prenom = dto.Prenom;
            if (dto.Email != null) u.Email = dto.Email;
            if (dto.Statut != null && Enum.TryParse<StatutUtilisateur>(dto.Statut, true, out var statut))
                u.Statut = statut;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var u = await _context.Utilisateurs.FindAsync(id);
            if (u == null) return false;

            _context.Utilisateurs.Remove(u);
            await _context.SaveChangesAsync();
            return true;
        }

        private static UtilisateurResponseDto ToDto(Utilisateur u) => new()
        {
            Id = u.Id,
            Nom = u.Nom,
            Prenom = u.Prenom,
            Email = u.Email,
            Role = u.Role.ToString(),
            Statut = u.Statut.ToString(),
            DateCreation = u.DateCreation
        };
    }
}