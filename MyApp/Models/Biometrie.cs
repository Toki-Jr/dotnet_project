namespace MyApp.Models
{
    public enum TypeBiometrie { Empreinte, Visage, Iris }

    public class Biometrie
    {
        public int Id { get; set; }
        public int UtilisateurId { get; set; }
        public Utilisateur Utilisateur { get; set; } = null!;

        public TypeBiometrie Type { get; set; }
        public byte[] GabaritChiffre { get; set; } = Array.Empty<byte>();
        public string AlgorithmeVersion { get; set; } = string.Empty;
        public DateTime DateEnrolement { get; set; } = DateTime.UtcNow;
        public bool Actif { get; set; } = true;
    }
}