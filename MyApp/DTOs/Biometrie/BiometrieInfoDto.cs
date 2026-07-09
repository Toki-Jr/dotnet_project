using MyApp.Models; 

namespace MyApp.DTOs.Biometrie
{
    public class BiometrieInfoDto
    {
        public int Id { get; set; }
        public int UtilisateurId { get; set; }
        public string NomUtilisateur { get; set; } = string.Empty;
        public TypeBiometrie Type { get; set; }
        public DateTime DateEnrolement { get; set; }
        public bool Actif { get; set; }
    }
}