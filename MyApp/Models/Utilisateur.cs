namespace MyApp.Models
{
    public enum RoleUtilisateur { Admin, Agent, Visiteur }
    public enum StatutUtilisateur { Actif, Suspendu }

    public class Utilisateur
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty; // NOT NULL en SQL
        public string Prenom { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string MotDePasseHash { get; set; } = string.Empty;
        public RoleUtilisateur Role { get; set; }
        public StatutUtilisateur Statut { get; set; } = StatutUtilisateur.Actif;
        public DateTime DateCreation { get; set; } = DateTime.UtcNow;

        // Navigation
        public ICollection<Badge> Badges { get; set; } = new List<Badge>();
        public ICollection<Biometrie> Biometries { get; set; } = new List<Biometrie>();
        public ICollection<Autorisation> Autorisations { get; set; } = new List<Autorisation>();
        public ICollection<Acces> Acces { get; set; } = new List<Acces>();
    }
}