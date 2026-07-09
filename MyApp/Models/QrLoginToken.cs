namespace MyApp.Models
{
    public class QrLoginToken
    {
        public int Id { get; set; }
        public int UtilisateurId { get; set; }
        public Utilisateur Utilisateur { get; set; }

        public string TokenHash { get; set; } // on stocke le hash, jamais le token brut
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime ExpiresAt { get; set; }
        public bool EstUtilise { get; set; } = false;
        public DateTime? UtiliseLe { get; set; }
    }
}