using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.DTOs;
using MyApp.Services;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AccesController : ControllerBase
    {
        private readonly IAccesService _service;

        public AccesController(IAccesService service)
        {
            _service = service;
        }

        // POST api/acces/scanner
        [HttpPost("scanner")]
        public async Task<IActionResult> Scanner([FromBody] ScanBadgeDto dto)
        {
            try
            {
                var resultat = await _service.ScannerAsync(dto);
                return Ok(resultat);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET api/acces — journal, Admin et Agent
        [HttpGet]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetJournal(
            [FromQuery] int? localId,
            [FromQuery] int? utilisateurId,
            [FromQuery] string? resultat,
            [FromQuery] DateTime? dateDebut,
            [FromQuery] DateTime? dateFin,
            [FromQuery] int page = 1,
            [FromQuery] int taille = 25)
        {
            var journal = await _service.GetJournalAsync(
                localId, utilisateurId, resultat, dateDebut, dateFin, page, taille);
            return Ok(journal);
        }
    }
}