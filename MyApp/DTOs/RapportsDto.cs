namespace MyApp.DTOs
{
    public class AccesParJourDto
    {
        public string Jour { get; set; }   // "Lun", "Mar", ...
        public int Total { get; set; }
    }

    public class RepartitionDto
    {
        public string Label { get; set; }
        public double Pct { get; set; }
    }

    public class TopLocalDto
    {
        public string Local { get; set; }
        public int Refus { get; set; }
    }

    public class RapportsResumeDto
    {
        public List<AccesParJourDto> AccesParJour { get; set; }
        public List<RepartitionDto> Repartition { get; set; }
        public List<TopLocalDto> TopLocaux { get; set; }
        public int TotalEvenements { get; set; }
    }
}