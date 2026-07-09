namespace MyApp.Models
{
    public enum TypeLocal { Bureau, Laboratoire, SalleInformatique, SalleServeurs, CentreDeDonnees }

    public class Local
    {
        public int Id { get; set; }
        public string Nom { get; set; } = string.Empty;
        public string? Batiment { get; set; }
        public int? Etage { get; set; }
        public int NiveauSecurite { get; set; }   // 1 à 5
        public TypeLocal Type { get; set; }
        public bool Actif { get; set; } = true;
        public string? PhotoUrl { get; set; }
        public string? Description { get; set; }
        
        public ICollection<Autorisation> Autorisations { get; set; } = new List<Autorisation>();
        public ICollection<Acces> Acces { get; set; } = new List<Acces>();
    }
}