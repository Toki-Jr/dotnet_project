namespace MyApp.Models
{
    public class Autorisation
    {
        public int Id { get; set; }

        public int UtilisateurId { get; set; }
        public Utilisateur Utilisateur { get; set; } = null!;

        public int LocalId { get; set; }
        public Local Local { get; set; } = null!;

        public string? PlageHoraire { get; set; }   // ex: "lun-ven 8h-18h"
        public DateTime DateDebut { get; set; } = DateTime.UtcNow;
        public DateTime? DateFin { get; set; }

        public int AccordeParId { get; set; }       // FK vers Utilisateur (admin)
        public Utilisateur AccordePar { get; set; } = null!;
    }
}