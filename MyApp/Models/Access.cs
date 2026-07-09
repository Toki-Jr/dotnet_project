namespace MyApp.Models
{
    public enum SensAcces { Entree, Sortie }

    public enum ResultatAcces
    {
        Accorde,
        RefuseBadgeInvalide,
        RefuseHorsHoraire,
        RefuseAutre
    }

    public enum MoyenAuth { Badge, Empreinte, Visage, Pin }

    public class Acces
    {
        public long Id { get; set; }

        public int UtilisateurId { get; set; }
        public Utilisateur Utilisateur { get; set; } = null!;

        public int LocalId { get; set; }
        public Local Local { get; set; } = null!;

        public int? BadgeId { get; set; }           // nullable si auth bio seule
        public Badge? Badge { get; set; }

        public DateTime DateHeure { get; set; } = DateTime.UtcNow;
        public SensAcces Sens { get; set; }
        public ResultatAcces Resultat { get; set; }
        public MoyenAuth MoyenAuth { get; set; }
    }
}