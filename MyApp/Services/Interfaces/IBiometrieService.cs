using MyApp.DTOs.Biometrie; // ← déjà présent normalement, vérifier qu'il y est bien

namespace MyApp.Services.Interfaces
{
    public interface IBiometrieService
    {
        Task<BiometrieInfoDto> EnrolerAsync(EnrolerBiometrieDto dto);
        Task<BiometrieResultDto> VerifierAsync(VerifierBiometrieDto dto);
        Task<List<BiometrieInfoDto>> GetByUtilisateurAsync(int utilisateurId);
        Task DesactiverAsync(int biometrieId);
        Task SupprimerAsync(int biometrieId);
    }
}