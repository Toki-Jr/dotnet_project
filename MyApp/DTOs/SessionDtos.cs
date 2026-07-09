namespace MyApp.DTOs
{
    public class SessionConnexionDto
    {
        public long Id { get; set; }
        public int UtilisateurId { get; set; }
        public string NomUtilisateur { get; set; } = string.Empty;
        public DateTime ConnecteLe { get; set; }
        public DateTime? DeconnecteLe { get; set; }
        public string MoyenConnexion { get; set; } = string.Empty;
    }

    public class JournalSessionsDto
    {
        public int Total { get; set; }
        public int Page { get; set; }
        public int Taille { get; set; }
        public List<SessionConnexionDto> Items { get; set; } = new();
    }
}