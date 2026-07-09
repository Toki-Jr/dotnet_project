using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using MyApp.Models;

namespace MyApp.Services
{
    public interface IJwtService
    {
        string GenerateToken(Utilisateur utilisateur, out DateTime expiresAt);
    }

    public class JwtService : IJwtService
    {
        private readonly IConfiguration _config;

        public JwtService(IConfiguration config)
        {
            _config = config;
        }

        public string GenerateToken(Utilisateur utilisateur, out DateTime expiresAt)
        {
            var jwtKey = _config["Jwt:Key"]!;
            var jwtIssuer = _config["Jwt:Issuer"]!;
            var jwtAudience = _config["Jwt:Audience"]!;
            var expireMinutes = int.Parse(_config["Jwt:ExpireMinutes"] ?? "60");

            expiresAt = DateTime.UtcNow.AddMinutes(expireMinutes);

            // Les "claims" sont les informations encodées dans le token
            // C'est ici que le RÔLE est inclus — c'est ce que [Authorize(Roles="Admin")] lira plus tard
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, utilisateur.Id.ToString()),
                new Claim(ClaimTypes.Email, utilisateur.Email),
                new Claim(ClaimTypes.Role, utilisateur.Role.ToString()),
                new Claim(ClaimTypes.GivenName, utilisateur.Prenom)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: expiresAt,
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}