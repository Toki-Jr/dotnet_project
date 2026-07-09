using MyApp.Data;
using MyApp.Models;
using Microsoft.EntityFrameworkCore;
using QRCoder;
using System.Security.Cryptography;

namespace MyApp.Services
{
    public interface IQrLoginService
    {
        Task<(string qrCodeBase64, string rawToken)> GenerateQrLoginAsync(int utilisateurId);
        Task<(byte[] qrCodeBytes, string rawToken)> GenerateQrLoginRawAsync(int utilisateurId);
        Task<Utilisateur?> ValidateAndConsumeTokenAsync(string rawToken);
    }

    public class QrLoginService : IQrLoginService
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;

        public QrLoginService(AppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        public async Task<(string, string)> GenerateQrLoginAsync(int utilisateurId)
        {
            // Génère un token aléatoire cryptographiquement sûr
            var rawToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
                .Replace("+", "-").Replace("/", "_").Replace("=", "");

            var tokenHash = BCrypt.Net.BCrypt.HashPassword(rawToken);

            var qrLoginToken = new QrLoginToken
            {
                UtilisateurId = utilisateurId,
                TokenHash = tokenHash,
                ExpiresAt = DateTime.UtcNow.AddMinutes(15) // à ajuster selon ton besoin
            };

            _context.QrLoginTokens.Add(qrLoginToken);
            await _context.SaveChangesAsync();

            // L'URL que le frontend va router vers une page de "consommation" du QR
            var frontendBaseUrl = _config["Frontend:BaseUrl"];
            var qrContent = $"{frontendBaseUrl}/qr-login?token={rawToken}&uid={utilisateurId}";

            using var qrGenerator = new QRCodeGenerator();
            using var qrData = qrGenerator.CreateQrCode(qrContent, QRCodeGenerator.ECCLevel.Q);
            using var qrCode = new PngByteQRCode(qrData);
            var qrBytes = qrCode.GetGraphic(20);

            return (Convert.ToBase64String(qrBytes), rawToken);
        }

        public async Task<(byte[], string)> GenerateQrLoginRawAsync(int utilisateurId)
        {
            var rawToken = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))
                .Replace("+", "-").Replace("/", "_").Replace("=", "");
            var tokenHash = BCrypt.Net.BCrypt.HashPassword(rawToken);

            var qrLoginToken = new QrLoginToken
            {
                UtilisateurId = utilisateurId,
                TokenHash = tokenHash,
                ExpiresAt = DateTime.UtcNow.AddMinutes(15)
            };
            _context.QrLoginTokens.Add(qrLoginToken);
            await _context.SaveChangesAsync();

            var frontendBaseUrl = _config["Frontend:BaseUrl"];
            var qrContent = $"{frontendBaseUrl}/qr-login?token={rawToken}&uid={utilisateurId}";

            using var qrGenerator = new QRCodeGenerator();
            using var qrData = qrGenerator.CreateQrCode(qrContent, QRCodeGenerator.ECCLevel.Q);
            using var qrCode = new PngByteQRCode(qrData);
            var qrBytes = qrCode.GetGraphic(20);

            return (qrBytes, rawToken);
        }

        public async Task<Utilisateur?> ValidateAndConsumeTokenAsync(string rawToken)
        {
            // On ne peut pas chercher par hash directement (BCrypt est salé),
            // donc on récupère les tokens valides non expirés/non utilisés
            // et on vérifie un par un. Si tu veux optimiser, ajoute un identifiant
            // (uid) dans l'URL pour filtrer d'abord par utilisateur.
            var candidats = await _context.QrLoginTokens
                .Include(t => t.Utilisateur)
                .Where(t => !t.EstUtilise && t.ExpiresAt > DateTime.UtcNow)
                .ToListAsync();

            var match = candidats.FirstOrDefault(t => BCrypt.Net.BCrypt.Verify(rawToken, t.TokenHash));

            if (match == null)
                return null;

            match.EstUtilise = true;
            match.UtiliseLe = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return match.Utilisateur;
        }
    }
}