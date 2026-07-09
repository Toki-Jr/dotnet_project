using MyApp.Models; 

namespace MyApp.DTOs.Biometrie
{
    public class EnrolerBiometrieDto
    {
        public int UtilisateurId { get; set; }
        public TypeBiometrie Type { get; set; }
        public string GabaritBrutBase64 { get; set; } = string.Empty;
        public string AlgorithmeVersion { get; set; } = string.Empty;
    }
}