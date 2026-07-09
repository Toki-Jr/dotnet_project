using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.DTOs.Biometrie;
using MyApp.Services.Interfaces;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/biometrie")]
    [Authorize]
    public class BiometrieController : ControllerBase
    {
        private readonly IBiometrieService _biometrieService;

        public BiometrieController(IBiometrieService biometrieService)
        {
            _biometrieService = biometrieService;
        }

        // Enrôlement — réservé aux admins/agents habilités
        [HttpPost("enroler")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<ActionResult<BiometrieInfoDto>> Enroler([FromBody] EnrolerBiometrieDto dto)
        {
            var result = await _biometrieService.EnrolerAsync(dto);
            return CreatedAtAction(nameof(GetByUtilisateur), new { utilisateurId = result.UtilisateurId }, result);
        }

        // Vérification — appelé par le point d'accès physique lors d'un contrôle
        [HttpPost("verifier")]
        [AllowAnonymous] // authentifié différemment : via clé API du terminal, pas un compte utilisateur
        public async Task<ActionResult<BiometrieResultDto>> Verifier([FromBody] VerifierBiometrieDto dto)
        {
            var result = await _biometrieService.VerifierAsync(dto);
            return Ok(result); // toujours 200, le champ "Succes" indique le résultat
        }

        [HttpGet("utilisateur/{utilisateurId}")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<ActionResult<List<BiometrieInfoDto>>> GetByUtilisateur(int utilisateurId)
        {
            var result = await _biometrieService.GetByUtilisateurAsync(utilisateurId);
            return Ok(result);
        }

        [HttpPatch("{id}/desactiver")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Desactiver(int id)
        {
            await _biometrieService.DesactiverAsync(id);
            return NoContent();
        }

        // Droit à l'effacement RGPD
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Supprimer(int id)
        {
            await _biometrieService.SupprimerAsync(id);
            return NoContent();
        }
    }
}