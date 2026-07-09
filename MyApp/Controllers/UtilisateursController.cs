using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.DTOs;
using MyApp.Services;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] // Il faut être connecté pour accéder à ce contrôleur (toutes méthodes)
    public class UtilisateursController : ControllerBase
    {
        private readonly IUtilisateurService _service;

        public UtilisateursController(IUtilisateurService service)
        {
            _service = service;
        }

        // GET api/utilisateurs — Admin et Agent peuvent consulter la liste
        [HttpGet]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetAll()
        {
            var liste = await _service.GetAllAsync();
            return Ok(liste);
        }

        // GET api/utilisateurs/5 — Admin et Agent peuvent consulter un profil
        [HttpGet("{id}")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetById(int id)
        {
            var u = await _service.GetByIdAsync(id);
            if (u == null) return NotFound(new { message = "Utilisateur introuvable." });
            return Ok(u);
        }

        // POST api/utilisateurs — SEUL l'Admin peut créer
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateUtilisateurDto dto)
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

        // PUT api/utilisateurs/5 — Admin uniquement peut modifier
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUtilisateurDto dto)
        {
            bool succes = await _service.UpdateAsync(id, dto);
            if (!succes) return NotFound(new { message = "Utilisateur introuvable." });
            return NoContent();
        }

        // DELETE api/utilisateurs/5 — SEUL l'Admin peut supprimer
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            bool succes = await _service.DeleteAsync(id);
            if (!succes) return NotFound(new { message = "Utilisateur introuvable." });
            return NoContent();
        }
    }
}