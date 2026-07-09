using MyApp.Models; 

namespace MyApp.DTOs.Biometrie
{
    public class VerifierBiometrieDto
    {
        public int UtilisateurId { get; set; }
        public TypeBiometrie Type { get; set; }
        public string GabaritCaptureBase64 { get; set; } = string.Empty;
        public int PointAccesId { get; set; }
    }
}