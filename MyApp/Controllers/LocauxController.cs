using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApp.DTOs;
using MyApp.Services;
using Microsoft.AspNetCore.Http;

namespace MyApp.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LocauxController : ControllerBase
    {
        private readonly ILocalService _service;
        private readonly IBadgeService _badgeService; // AJOUT : nécessaire pour valider le badge

        public LocauxController(ILocalService service, IBadgeService badgeService)
        {
            _service = service;
            _badgeService = badgeService; // AJOUT
        }

        // GET api/locaux — Admin et Agent consultent la liste complète (inchangé)
        [HttpGet]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetAll()
        {
            var liste = await _service.GetAllAsync();
            return Ok(liste);
        }

        // ──────────────────────────────────────────────
        // AJOUT : GET api/locaux/mes-locaux
        // Agent/Visiteur : uniquement les locaux qui LEUR sont autorisés
        // ──────────────────────────────────────────────
        [HttpGet("mes-locaux")]
        [Authorize(Roles = "Agent,Visiteur")]
        public async Task<IActionResult> GetMesLocaux()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            var locaux = await _service.GetLocauxAutorisesAsync(userId);
            return Ok(locaux);
        }

        // GET api/locaux/5 — Admin et Agent voient le détail avec autorisations (inchangé)
        // MODIFIÉ : {id:int} au lieu de {id} — évite tout conflit avec /mes-locaux
        [HttpGet("{id:int}")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetById(int id)
        {
            var local = await _service.GetByIdAsync(id);
            if (local == null) return NotFound(new { message = "Local introuvable." });
            return Ok(local);
        }

        // ──────────────────────────────────────────────
        // AJOUT : GET api/locaux/5/public
        // Version accessible à Agent/Visiteur pour lire nom/niveauSecurite
        // AVANT de saisir le badge (nécessaire pour afficher l'écran de saisie)
        // ──────────────────────────────────────────────
        [HttpGet("{id:int}/public")]
        [Authorize(Roles = "Agent,Visiteur")]
        public async Task<IActionResult> GetByIdPublic(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            try
            {
                var local = await _service.GetInfoBasiqueSiAutoriseAsync(id, userId);
                if (local == null) return NotFound(new { message = "Local introuvable." });
                return Ok(local);
            }
            catch (UnauthorizedAccessException)
            {
                return Forbid();
            }
        }

        // POST api/locaux — Admin uniquement (inchangé)
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateLocalDto dto)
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

        // ──────────────────────────────────────────────
        // AJOUT : POST api/locaux/5/photo
        // Upload de la photo/schéma du local (Admin uniquement)
        // ──────────────────────────────────────────────
        [HttpPost("{id}/photo")]
        [Authorize(Roles = "Admin")]
        [RequestSizeLimit(5 * 1024 * 1024)] // 5 Mo, cohérent avec FileStorageService
        public async Task<IActionResult> UploadPhoto(int id, IFormFile fichier)
        {
            try
            {
                var url = await _service.DefinirPhotoAsync(id, fichier);
                return Ok(new { photoUrl = url });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT api/locaux/5 — Admin uniquement (inchangé)
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateLocalDto dto)
        {
            try
            {
                bool succes = await _service.UpdateAsync(id, dto);
                if (!succes) return NotFound(new { message = "Local introuvable." });
                return NoContent();
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // DELETE api/locaux/5 — Admin uniquement (soft delete) (inchangé)
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            bool succes = await _service.DeleteAsync(id);
            if (!succes) return NotFound(new { message = "Local introuvable." });
            return NoContent();
        }

        // POST api/locaux/5/autorisations — Admin ajoute une autorisation (inchangé)
        [HttpPost("{localId}/autorisations")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AjouterAutorisation(int localId, [FromBody] CreateAutorisationDto dto)
        {
            try
            {
                var adminIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (!int.TryParse(adminIdClaim, out int adminId))
                    return Unauthorized();

                var autorisation = await _service.AjouterAutorisationAsync(localId, adminId, dto);
                return Ok(autorisation);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // DELETE api/locaux/autorisations/12 — Admin supprime une autorisation (inchangé)
        [HttpDelete("autorisations/{autorisationId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SupprimerAutorisation(int autorisationId)
        {
            bool succes = await _service.SupprimerAutorisationAsync(autorisationId);
            if (!succes) return NotFound(new { message = "Autorisation introuvable." });
            return NoContent();
        }

        // ──────────────────────────────────────────────
        // AJOUT : POST api/locaux/5/valider-badge
        // Le cœur du flux agent/visiteur : autorisation + badge + journalisation
        // ──────────────────────────────────────────────
        [HttpPost("{id}/valider-badge")]
        [Authorize(Roles = "Agent,Visiteur")]
        public async Task<IActionResult> ValiderBadge(int id, [FromBody] ValiderBadgeDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            if (string.IsNullOrWhiteSpace(dto.NumeroBadge))
                return BadRequest(new { message = "Numéro de badge requis." });

            try
            {
                await _service.VerifierAutorisationAsync(id, userId);
                await _badgeService.ValiderPourAccesAsync(dto.NumeroBadge, userId);

                // MODIFIÉ : ne fait plus l'accès directement, décide si OTP requis
                var resultat = await _service.DemarrerValidationAsync(id, userId);

                if (resultat.OtpRequis)
                    return Ok(new { otpRequis = true, message = resultat.Message });

                return Ok(resultat.Contenu);
            }
            catch (UnauthorizedAccessException ex)
            {
                await _service.JournaliserEchecAsync(id, userId, ex.Message);
                return StatusCode(403, new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                await _service.JournaliserEchecAsync(id, userId, ex.Message);
                return BadRequest(new { message = ex.Message });
            }
        }

        // ──────────────────────────────────────────────
        // AJOUT : POST api/locaux/5/valider-otp
        // Deuxième étape pour les locaux niveau >= 3
        // ──────────────────────────────────────────────
        [HttpPost("{id}/valider-otp")]
        [Authorize(Roles = "Agent,Visiteur")]
        public async Task<IActionResult> ValiderOtp(int id, [FromBody] ValiderOtpDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdClaim, out int userId)) return Unauthorized();

            if (string.IsNullOrWhiteSpace(dto.Code))
                return BadRequest(new { message = "Code requis." });

            try
            {
                var contenu = await _service.ValiderOtpAsync(id, userId, dto.Code);
                return Ok(contenu);
            }
            catch (UnauthorizedAccessException ex)
            {
                await _service.JournaliserEchecAsync(id, userId, ex.Message);
                return StatusCode(403, new { message = ex.Message });
            }
        }

        [HttpPost("{id}/sortie")]
        public async Task<IActionResult> Sortie(int id, [FromBody] ValiderBadgeDto dto)
        {
            try
            {
                var result = await _service.EnregistrerSortieAsync(id, dto.NumeroBadge);
                return Ok(result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}