using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.DTOs;
using MyApp.Services;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BadgesController : ControllerBase
    {
        private readonly IBadgeService _service;

        public BadgesController(IBadgeService service)
        {
            _service = service;
        }

        // GET api/badges — Admin et Agent consultent la liste
        [HttpGet]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetAll()
        {
            var liste = await _service.GetAllAsync();
            return Ok(liste);
        }

        // GET api/badges/5
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetById(int id)
        {
            var badge = await _service.GetByIdAsync(id);
            if (badge == null) return NotFound(new { message = "Badge introuvable." });
            return Ok(badge);
        }

        // POST api/badges — Admin enregistre un nouveau badge
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateBadgeDto dto)
        {
            try
            {
                var nouveau = await _service.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = nouveau.Id }, nouveau);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT api/badges/5 — Admin modifie (date expiration, statut)
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBadgeDto dto)
        {
            bool succes = await _service.UpdateAsync(id, dto);
            if (!succes) return NotFound(new { message = "Badge introuvable." });
            return NoContent();
        }

        // PATCH api/badges/5/revoquer — Admin révoque un badge actif
        [HttpPatch("{id}/revoquer")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Revoquer(int id)
        {
            bool succes = await _service.RevoquerAsync(id);
            if (!succes) return NotFound(new { message = "Badge introuvable." });
            return Ok(new { message = "Badge révoqué avec succès." });
        }

        // PATCH api/badges/5/assigner — Admin assigne un badge libre
        [HttpPatch("{id}/assigner")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Assigner(int id, [FromBody] AssignerBadgeDto dto)
        {
            try
            {
                bool succes = await _service.AssignerAsync(id, dto);
                if (!succes) return NotFound(new { message = "Badge introuvable." });
                return Ok(new { message = "Badge assigné avec succès." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PATCH api/badges/5/desassigner — Admin remet un badge en stock
        [HttpPatch("{id}/desassigner")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Desassigner(int id)
        {
            bool succes = await _service.DesassignerAsync(id);
            if (!succes) return NotFound(new { message = "Badge introuvable." });
            return Ok(new { message = "Badge désassigné, remis en stock." });
        }
    }
}