namespace MyApp.Models
{
    public enum TypeBadge { RFID, NFC, Smartcard }

    public class Badge
    {
        public int Id { get; set; }
        public int? UtilisateurId { get; set; }       // nullable : badge non assigné
        public Utilisateur? Utilisateur { get; set; }

        public string NumSerie { get; set; } = string.Empty;
        public TypeBadge Type { get; set; }
        public DateTime DateEmission { get; set; } = DateTime.UtcNow;
        public DateTime? DateExpiration { get; set; }
        public bool Actif { get; set; } = true;

        public ICollection<Acces> Acces { get; set; } = new List<Acces>();
    }
}