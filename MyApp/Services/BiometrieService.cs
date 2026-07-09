using MyApp.DTOs.Biometrie;       
using MyApp.Models;                 
using MyApp.Services.Interfaces;   
using MyApp.Data;                  
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace MyApp.Services
{
    public class BiometrieService : IBiometrieService
    {
        private readonly AppDbContext _context;
        private readonly IBiometricEncryptionService _encryptionService;
        private readonly IBiometricMatcherService _matcherService;
        private readonly BiometricSecuritySettings _settings;
        private readonly ILogger<BiometrieService> _logger;

        public BiometrieService(
            AppDbContext context,
            IBiometricEncryptionService encryptionService,
            IBiometricMatcherService matcherService,
            IOptions<BiometricSecuritySettings> settings,
            ILogger<BiometrieService> logger)
        {
            _context = context;
            _encryptionService = encryptionService;
            _matcherService = matcherService;
            _settings = settings.Value;
            _logger = logger;
        }

        public async Task<BiometrieInfoDto> EnrolerAsync(EnrolerBiometrieDto dto)
        {
            var utilisateur = await _context.Utilisateurs.FindAsync(dto.UtilisateurId)
                ?? throw new KeyNotFoundException("Utilisateur introuvable");

            var gabaritBrut = Convert.FromBase64String(dto.GabaritBrutBase64);
            var gabaritChiffre = _encryptionService.Encrypt(gabaritBrut);

            var biometrie = new Models.Biometrie
            {
                UtilisateurId = dto.UtilisateurId,
                Type = dto.Type,
                GabaritChiffre = gabaritChiffre,
                AlgorithmeVersion = dto.AlgorithmeVersion,
                DateEnrolement = DateTime.UtcNow,
                Actif = true
            };

            _context.Biometries.Add(biometrie);
            await _context.SaveChangesAsync();

            // Audit sans donnée sensible
            _logger.LogInformation("Enrôlement biométrique {Type} pour utilisateur {UserId}",
                dto.Type, dto.UtilisateurId);

            return new BiometrieInfoDto
            {
                Id = biometrie.Id,
                UtilisateurId = biometrie.UtilisateurId,
                NomUtilisateur = $"{utilisateur.Prenom} {utilisateur.Nom}",
                Type = biometrie.Type,
                DateEnrolement = biometrie.DateEnrolement,
                Actif = biometrie.Actif
            };
        }

        public async Task<BiometrieResultDto> VerifierAsync(VerifierBiometrieDto dto)
        {
            var enrolements = await _context.Biometries
                .Where(b => b.UtilisateurId == dto.UtilisateurId
                         && b.Type == dto.Type
                         && b.Actif)
                .ToListAsync();

            if (!enrolements.Any())
            {
                return new BiometrieResultDto
                {
                    Succes = false,
                    Message = "Aucun gabarit biométrique enrôlé pour cet utilisateur"
                };
            }

            var gabaritCapture = Convert.FromBase64String(dto.GabaritCaptureBase64);
            var seuil = dto.Type == TypeBiometrie.Empreinte
                ? _settings.SeuilConfianceEmpreinte
                : _settings.SeuilConfianceVisage;

            double meilleurScore = 0;

            foreach (var enrolement in enrolements)
            {
                var gabaritStocke = _encryptionService.Decrypt(enrolement.GabaritChiffre);
                var score = _matcherService.Match(gabaritStocke, gabaritCapture, dto.Type);
                if (score > meilleurScore) meilleurScore = score;
            }

            bool succes = meilleurScore >= seuil;

            // Ne jamais logger le gabarit lui-même, seulement le résultat
            _logger.LogInformation(
                "Vérification biométrique utilisateur {UserId} au point {PointAccesId} : {Resultat} (score={Score})",
                dto.UtilisateurId, dto.PointAccesId, succes ? "OK" : "ECHEC", meilleurScore);

            return new BiometrieResultDto
            {
                Succes = succes,
                ScoreConfiance = meilleurScore,
                Message = succes ? "Authentification réussie" : "Authentification échouée"
            };
        }

        public async Task<List<BiometrieInfoDto>> GetByUtilisateurAsync(int utilisateurId)
        {
            return await _context.Biometries
                .Where(b => b.UtilisateurId == utilisateurId)
                .Include(b => b.Utilisateur)
                .Select(b => new BiometrieInfoDto
                {
                    Id = b.Id,
                    UtilisateurId = b.UtilisateurId,
                    NomUtilisateur = $"{b.Utilisateur.Prenom} {b.Utilisateur.Nom}",
                    Type = b.Type,
                    DateEnrolement = b.DateEnrolement,
                    Actif = b.Actif
                })
                .ToListAsync();
        }

        public async Task DesactiverAsync(int biometrieId)
        {
            var biometrie = await _context.Biometries.FindAsync(biometrieId)
                ?? throw new KeyNotFoundException("Enrôlement introuvable");
            biometrie.Actif = false;
            await _context.SaveChangesAsync();
        }

        public async Task SupprimerAsync(int biometrieId)
        {
            var biometrie = await _context.Biometries.FindAsync(biometrieId)
                ?? throw new KeyNotFoundException("Enrôlement introuvable");
            _context.Biometries.Remove(biometrie); // suppression définitive — droit à l'effacement RGPD
            await _context.SaveChangesAsync();
        }
    }
}