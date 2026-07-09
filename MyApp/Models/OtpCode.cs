namespace MyApp.Models
{
    public class OtpCode
    {
        public int Id { get; set; }
        public int UtilisateurId { get; set; }
        public int LocalId { get; set; }
        public string Code { get; set; } = string.Empty;
        public DateTime ExpirationUtc { get; set; }
        public bool Utilise { get; set; } = false;
        public DateTime DateCreation { get; set; } = DateTime.UtcNow;
    }
}