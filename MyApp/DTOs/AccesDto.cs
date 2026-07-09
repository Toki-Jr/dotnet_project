namespace MyApp.DTOs
{
    public class ScanBadgeDto
    {
        public string NumSerieBadge { get; set; } = string.Empty;
        public int LocalId { get; set; }
        public string Sens { get; set; } = "Entree";
    }

    public class AccesResultDto
    {
        public bool Autorise { get; set; }
        public string? Motif { get; set; }
        public DateTime DateHeure { get; set; }
    }

    public class AccesResponseDto
    {
        public long Id { get; set; }
        public int UtilisateurId { get; set; }
        public string NomUtilisateur { get; set; } = string.Empty;
        public int LocalId { get; set; }
        public string NomLocal { get; set; } = string.Empty;
        public string? NumSerieBadge { get; set; }
        public DateTime DateHeure { get; set; }
        public string Sens { get; set; } = string.Empty;
        public string Resultat { get; set; } = string.Empty;
        public string MoyenAuth { get; set; } = string.Empty;
    }

    public class JournalAccesDto
    {
        public int Total { get; set; }
        public int Page { get; set; }
        public int Taille { get; set; }
        public List<AccesResponseDto> Items { get; set; } = new();
    }
}