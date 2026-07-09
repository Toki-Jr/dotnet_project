using MyApp.DTOs;

namespace MyApp.Services
{
    public interface IRapportService
    {
        Task<RapportsResumeDto> GetResumeAsync(int nbJours);
        Task<byte[]> ExporterCsvAsync(int nbJours);
    }
}