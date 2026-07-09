namespace MyApp.Services
{
    public interface IFileStorageService
    {
        Task<string> SavePhotoLocalAsync(IFormFile fichier);
        void SupprimerPhoto(string? photoUrl);
    }

    public class FileStorageService : IFileStorageService
    {
        private readonly IWebHostEnvironment _env;
        private static readonly string[] ExtensionsAutorisees = { ".jpg", ".jpeg", ".png", ".webp" };
        private const long TailleMaxOctets = 5 * 1024 * 1024; // 5 Mo

        public FileStorageService(IWebHostEnvironment env)
        {
            _env = env;
        }

        public async Task<string> SavePhotoLocalAsync(IFormFile fichier)
        {
            if (fichier == null || fichier.Length == 0)
                throw new InvalidOperationException("Aucun fichier reçu.");

            if (fichier.Length > TailleMaxOctets)
                throw new InvalidOperationException("Le fichier dépasse la taille maximale de 5 Mo.");

            var extension = Path.GetExtension(fichier.FileName).ToLowerInvariant();
            if (!ExtensionsAutorisees.Contains(extension))
                throw new InvalidOperationException("Format de fichier non autorisé. Utilisez JPG, PNG ou WEBP.");

            var racineWeb = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
            Directory.CreateDirectory(racineWeb); // s'assure que wwwroot existe aussi

            var dossierUploads = Path.Combine(racineWeb, "uploads", "locaux");
            Directory.CreateDirectory(dossierUploads); // no-op si déjà existant

            var nomFichier = $"{Guid.NewGuid()}{extension}";
            var cheminComplet = Path.Combine(dossierUploads, nomFichier);

            using (var stream = new FileStream(cheminComplet, FileMode.Create))
            {
                await fichier.CopyToAsync(stream);
            }

            return $"/uploads/locaux/{nomFichier}";
        }

        public void SupprimerPhoto(string? photoUrl)
        {
            if (string.IsNullOrWhiteSpace(photoUrl)) return;

            // On ne supprime que si le chemin correspond bien à notre dossier d'uploads
            // (sécurité : évite de supprimer un fichier arbitraire si photoUrl a été manipulé)
            var nomFichier = Path.GetFileName(photoUrl);
            var cheminComplet = Path.Combine(_env.WebRootPath, "uploads", "locaux", nomFichier);

            if (photoUrl.StartsWith("/uploads/locaux/") && File.Exists(cheminComplet))
            {
                File.Delete(cheminComplet);
            }
        }
    }
}