namespace MyApp.DTOs
{
    // Réponse retournée au client
    public class BadgeResponseDto
    {
        public int Id { get; set; }
        public string NumSerie { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public DateTime DateEmission { get; set; }
        public DateTime? DateExpiration { get; set; }
        public bool Actif { get; set; }
        public int? UtilisateurId { get; set; }
        public string? NomUtilisateur { get; set; }   // null si badge libre
        public string Statut { get; set; } = string.Empty; // "Actif" | "Expiré" | "NonAssigné"
    }

    // Pour enregistrer un nouveau badge (Admin uniquement)
    public class CreateBadgeDto
    {
        public string NumSerie { get; set; } = string.Empty;
        public string Type { get; set; } = "RFID";
        public DateTime? DateExpiration { get; set; }
        public int? UtilisateurId { get; set; }  // optionnel : badge peut être créé sans propriétaire
    }

    // Pour modifier un badge (Admin uniquement)
    public class UpdateBadgeDto
    {
        public DateTime? DateExpiration { get; set; }
        public bool? Actif { get; set; }
    }

    // Pour assigner un badge libre à un utilisateur (Admin uniquement)
    public class AssignerBadgeDto
    {
        public int UtilisateurId { get; set; }
    }
}