namespace MyApp.Models
{
    public enum MoyenConnexion { Login, QrCode }

    public class SessionConnexion
    {
        public long Id { get; set; }

        public int UtilisateurId { get; set; }
        public Utilisateur Utilisateur { get; set; } = null!;

        public DateTime ConnecteLe { get; set; } = DateTime.UtcNow;
        public DateTime? DeconnecteLe { get; set; }  

        public MoyenConnexion MoyenConnexion { get; set; }
        public string? AdresseIp { get; set; }
    }
}