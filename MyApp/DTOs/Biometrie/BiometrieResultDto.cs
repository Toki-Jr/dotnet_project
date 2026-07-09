namespace MyApp.DTOs.Biometrie
{
    public class BiometrieResultDto
    {
        public bool Succes { get; set; }
        public double? ScoreConfiance { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}