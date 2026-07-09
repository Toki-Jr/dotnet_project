using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyApp.Data;
using MyApp.DTOs;
using MyApp.Models;
using MyApp.Services;
using Microsoft.AspNetCore.Authorization;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IJwtService _jwtService;
        private readonly IQrLoginService _qrLoginService;
        private readonly IEmailService _emailService;

        public AuthController(
            AppDbContext context,
            IJwtService jwtService,
            IQrLoginService qrLoginService,
            IEmailService emailService)
        {
            _context = context;
            _jwtService = jwtService;
            _qrLoginService = qrLoginService;
            _emailService = emailService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var utilisateur = await _context.Utilisateurs
                .FirstOrDefaultAsync(u => u.Email == dto.Email);

            if (utilisateur == null || !BCrypt.Net.BCrypt.Verify(dto.MotDePasse, utilisateur.MotDePasseHash))
                return Unauthorized(new { message = "Email ou mot de passe incorrect." });

            if (utilisateur.Statut == Models.StatutUtilisateur.Suspendu)
                return Unauthorized(new { message = "Ce compte est suspendu. Contactez un administrateur." });

            var token = _jwtService.GenerateToken(utilisateur, out var expiresAt);

            // ✅ AJOUT — trace le début de session
            await OuvrirSessionAsync(utilisateur.Id, MoyenConnexion.Login);

            return Ok(new LoginResponseDto
            {
                Token = token,
                Nom = utilisateur.Nom,
                Prenom = utilisateur.Prenom,
                Role = utilisateur.Role.ToString(),
                ExpiresAt = expiresAt
            });
        }

        [HttpGet("hash-test")]
        public IActionResult HashTest([FromQuery] string motDePasse)
        {
            var hash = BCrypt.Net.BCrypt.HashPassword(motDePasse);
            return Ok(new { motDePasse, hash });
        }

        [HttpPost("generate-qrcode/{utilisateurId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GenerateQrCode(int utilisateurId)
        {
            var utilisateur = await _context.Utilisateurs.FindAsync(utilisateurId);
            if (utilisateur == null)
                return NotFound(new { message = "Utilisateur introuvable." });

            var (qrCodeBase64, _) = await _qrLoginService.GenerateQrLoginAsync(utilisateurId);

            return Ok(new { qrCodeImage = $"data:image/png;base64,{qrCodeBase64}" });
        }

        [HttpPost("qrlogin")]
        public async Task<IActionResult> QrLogin([FromBody] QrLoginDto dto)
        {
            var utilisateur = await _qrLoginService.ValidateAndConsumeTokenAsync(dto.Token);

            if (utilisateur == null)
                return Unauthorized(new { message = "QR code invalide, expiré ou déjà utilisé." });

            if (utilisateur.Statut == Models.StatutUtilisateur.Suspendu)
                return Unauthorized(new { message = "Ce compte est suspendu. Contactez un administrateur." });

            var token = _jwtService.GenerateToken(utilisateur, out var expiresAt);

            // ✅ AJOUT — trace le début de session via QR code
            await OuvrirSessionAsync(utilisateur.Id, MoyenConnexion.QrCode);

            return Ok(new LoginResponseDto
            {
                Token = token,
                Nom = utilisateur.Nom,
                Prenom = utilisateur.Prenom,
                Role = utilisateur.Role.ToString(),
                ExpiresAt = expiresAt
            });
        }

        [HttpPost("send-qrcode/{utilisateurId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SendQrCodeByEmail(int utilisateurId)
        {
            var utilisateur = await _context.Utilisateurs.FindAsync(utilisateurId);
            if (utilisateur == null)
                return NotFound(new { message = "Utilisateur introuvable." });

            var (qrCodeBytes, _) = await _qrLoginService.GenerateQrLoginRawAsync(utilisateurId);

            await _emailService.SendQrCodeEmailAsync(utilisateur.Email, utilisateur.Prenom, qrCodeBytes);

            return Ok(new { message = $"QR code envoyé à {utilisateur.Email}." });
        }

        // ✅ NOUVEAU — déconnexion explicite, ferme la session active
        [HttpPost("logout")]
        [Authorize]
        public async Task<IActionResult> Logout()
        {
            var utilisateurId = GetUtilisateurIdConnecte();
            if (utilisateurId == null)
                return Unauthorized();

            var session = await _context.SessionsConnexion
                .Where(s => s.UtilisateurId == utilisateurId.Value && s.DeconnecteLe == null)
                .OrderByDescending(s => s.ConnecteLe)
                .FirstOrDefaultAsync();

            if (session != null)
            {
                session.DeconnecteLe = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }

            return Ok(new { message = "Déconnexion enregistrée." });
        }

        // ✅ NOUVEAU — journal des connexions, Admin uniquement (ajuste si Agent doit voir aussi)
        [HttpGet("sessions")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetSessions(
            [FromQuery] int? utilisateurId,
            [FromQuery] DateTime? dateDebut,
            [FromQuery] DateTime? dateFin,
            [FromQuery] int page = 1,
            [FromQuery] int taille = 25)
        {
            var query = _context.SessionsConnexion
                .Include(s => s.Utilisateur)
                .AsQueryable();

            if (utilisateurId.HasValue)
                query = query.Where(s => s.UtilisateurId == utilisateurId.Value);

            if (dateDebut.HasValue)
                query = query.Where(s => s.ConnecteLe >= DateTime.SpecifyKind(dateDebut.Value, DateTimeKind.Utc));

            if (dateFin.HasValue)
                query = query.Where(s => s.ConnecteLe <= DateTime.SpecifyKind(dateFin.Value, DateTimeKind.Utc));

            var total = await query.CountAsync();

            var items = await query
                .OrderByDescending(s => s.ConnecteLe)
                .Skip((page - 1) * taille)
                .Take(taille)
                .Select(s => new SessionConnexionDto
                {
                    Id = s.Id,
                    UtilisateurId = s.UtilisateurId,
                    NomUtilisateur = $"{s.Utilisateur.Prenom} {s.Utilisateur.Nom}",
                    ConnecteLe = s.ConnecteLe,
                    DeconnecteLe = s.DeconnecteLe,
                    MoyenConnexion = s.MoyenConnexion.ToString(),
                })
                .ToListAsync();

            return Ok(new JournalSessionsDto
            {
                Total = total,
                Page = page,
                Taille = taille,
                Items = items,
            });
        }

        // ── Helpers privés ──

        private async Task OuvrirSessionAsync(int utilisateurId, MoyenConnexion moyen)
        {
            var session = new SessionConnexion
            {
                UtilisateurId = utilisateurId,
                MoyenConnexion = moyen,
                ConnecteLe = DateTime.UtcNow,
                AdresseIp = HttpContext.Connection.RemoteIpAddress?.ToString(),
            };
            _context.SessionsConnexion.Add(session);
            await _context.SaveChangesAsync();
        }

        private int? GetUtilisateurIdConnecte()
        {
            // ⚠️ À vérifier : adapte "ClaimTypes.NameIdentifier" si ton JwtService
            // utilise un autre type de claim pour stocker l'ID utilisateur
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(claim, out var id) ? id : null;
        }
    }
}