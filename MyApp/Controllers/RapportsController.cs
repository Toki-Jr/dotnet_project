using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.Services;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Admin + Agent, adapte si besoin avec Roles = "Admin,Agent"
    public class RapportsController : ControllerBase
    {
        private readonly IRapportService _rapportService;

        public RapportsController(IRapportService rapportService)
        {
            _rapportService = rapportService;
        }

        // periode: "7" | "30" | "90" (jours)
        [HttpGet("resume")]
        public async Task<IActionResult> GetResume([FromQuery] int periode = 30)
        {
            var resume = await _rapportService.GetResumeAsync(periode);
            return Ok(resume);
        }

        [HttpGet("export")]
        public async Task<IActionResult> Exporter([FromQuery] int periode = 30)
        {
            var csvBytes = await _rapportService.ExporterCsvAsync(periode);
            return File(csvBytes, "text/csv", $"rapport_acces_{DateTime.UtcNow:yyyyMMdd}.csv");
        }
    }
}