namespace MyApp.DTOs
{
    // Ce que le client reçoit en réponse (jamais le mot de passe)
    public class UtilisateurResponseDto
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string Prenom { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string Statut { get; set; } = string.Empty;
        public DateTime DateCreation { get; set; }
    }

    // Ce que l'admin envoie pour créer un utilisateur
    public class CreateUtilisateurDto
    {
        public string Nom { get; set; } = string.Empty;
        public string Prenom { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string MotDePasse { get; set; } = string.Empty;  // en clair, sera hashé
        public string Role { get; set; } = "Visiteur";
    }

    // Ce que l'admin envoie pour modifier un utilisateur
    public class UpdateUtilisateurDto
    {
        public string? Nom { get; set; }
        public string? Prenom { get; set; }
        public string? Email { get; set; }
        public string? Statut { get; set; }
    }
}