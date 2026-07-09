namespace MyApp.DTOs
{
    // Réponse retournée au client
    public class LocalResponseDto
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string? Batiment { get; set; }
        public int? Etage { get; set; }
        public int NiveauSecurite { get; set; }
        public string Type { get; set; } = string.Empty;
        public bool Actif { get; set; }
        public int NombreAutorisations { get; set; }
    }

    // Réponse détaillée avec la liste des autorisations
    public class LocalDetailDto : LocalResponseDto
    {
        public string? PhotoUrl { get; set; }
        public string? Description { get; set; }
        public List<AutorisationDto> Autorisations { get; set; } = new();
    }

    // Pour créer un local (Admin uniquement)
    public class CreateLocalDto
    {
        public string Nom { get; set; } = string.Empty;
        public string? Batiment { get; set; }
        public int? Etage { get; set; }
        public int NiveauSecurite { get; set; } = 1;
        public string Type { get; set; } = "Bureau";
        public string? PhotoUrl { get; set; }  
        public string? Description { get; set; }  
    }

    // Pour modifier un local (Admin uniquement)
    public class UpdateLocalDto
    {
        public string? Nom { get; set; }
        public string? Batiment { get; set; }
        public int? Etage { get; set; }
        public int? NiveauSecurite { get; set; }
        public string? Type { get; set; }
        public bool? Actif { get; set; }
        public string? PhotoUrl { get; set; }     
        public string? Description { get; set; }  
    }

    // Autorisation affichée dans le détail d'un local
    public class AutorisationDto
    {
        public int Id { get; set; }
        public int UtilisateurId { get; set; }
        public string NomUtilisateur { get; set; } = string.Empty;
        public int LocalId { get; set; }
        public string NomLocal { get; set; } = string.Empty;
        public string? PlageHoraire { get; set; }
        public DateTime DateDebut { get; set; }
        public DateTime? DateFin { get; set; }
        public int AccordeParId { get; set; }
        public string NomAccordePar { get; set; } = string.Empty;
        public bool EstActive { get; set; }
    }
    
    public class UpdateAutorisationDto
    {
        public string? PlageHoraire { get; set; }
        public DateTime? DateDebut { get; set; }
        public DateTime? DateFin { get; set; }
    }

    public class ValiderOtpDto
    {
        public string Code { get; set; } = string.Empty;
    }

    public class ValidationAccesResultDto
    {
        public bool OtpRequis { get; set; }
        public string? Message { get; set; }
        public ContenuLocalDto? Contenu { get; set; }
    }

    // Pour ajouter une autorisation sur un local
    public class CreateAutorisationDto
    {
        public int UtilisateurId { get; set; }
        public string? PlageHoraire { get; set; }
        public DateTime DateDebut { get; set; } = DateTime.UtcNow;
        public DateTime? DateFin { get; set; }
    }

    // Infos basiques d'un local (pour Agent/Visiteur avant saisie badge)
    public class LocalPublicDto
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string? Batiment { get; set; }
        public int NiveauSecurite { get; set; }
        public string Type { get; set; } = string.Empty;
    }

    // Contenu du local après accès accordé
    public class ContenuLocalDto
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string? SchemaUrl { get; set; }       // image/plan uploadé par l'admin
        public string? Description { get; set; }
        public DateTime AccesAccordeA { get; set; }
    }

    // Corps du POST valider-badge
    public class ValiderBadgeDto
    {
        public string NumeroBadge { get; set; } = string.Empty;
    }

    // Résultat retourné après l'enregistrement d'une sortie
    public class SortieResultDto
    {
        public string Message { get; set; } = string.Empty;
        public DateTime DateHeure { get; set; }
    }
}