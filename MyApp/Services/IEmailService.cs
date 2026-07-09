using System.Net;
using System.Net.Mail;

namespace MyApp.Services
{
    public interface IEmailService
    {
        Task EnvoyerOtpAsync(string emailDestinataire, string code, string nomLocal);
        Task SendQrCodeEmailAsync(string toEmail, string prenom, byte[] qrCodePng);
    }

    public class EmailService : IEmailService
    {
        private readonly IConfiguration _config;

        public EmailService(IConfiguration config)
        {
            _config = config;
        }

        public async Task EnvoyerOtpAsync(string emailDestinataire, string code, string nomLocal)
        {
            var host = _config["Gmail:Host"] ?? throw new InvalidOperationException("Gmail:Host manquant dans la config.");
            var port = int.Parse(_config["Gmail:Port"] ?? "587");
            var user = _config["Gmail:User"];
            var password = _config["Gmail:Password"];

            using var client = new SmtpClient(host, port)
            {
                Credentials = new NetworkCredential(user, password),
                EnableSsl = true,
            };

            var message = new MailMessage
            {
                From = new MailAddress(user!, "Contrôle d'accès"),
                Subject = $"Code d'accès — {nomLocal}",
                Body = $"Votre code d'accès à usage unique pour \"{nomLocal}\" est :\n\n{code}\n\nCe code expire dans 5 minutes. Ne le partagez avec personne.",
                IsBodyHtml = false,
            };
            message.To.Add(emailDestinataire);

            await client.SendMailAsync(message);
        }

        public async Task SendQrCodeEmailAsync(string toEmail, string prenom, byte[] qrCodePng)
        {
            var host = _config["Gmail:Host"];
            var port = int.Parse(_config["Gmail:Port"]);
            var user = _config["Gmail:User"];
            var password = _config["Gmail:Password"];

            using var client = new SmtpClient(host, port)
            {
                Credentials = new NetworkCredential(user, password),
                EnableSsl = true
            };

            using var message = new MailMessage(user, toEmail)
            {
                Subject = "Votre accès - Connexion par QR code",
                Body = $"Bonjour {prenom},<br><br>" +
                       "Scannez le QR code ci-joint avec votre téléphone pour accéder à votre compte.<br>" +
                       "<b>Ce lien est valable 15 minutes et à usage unique.</b><br><br>" +
                       "Cordialement.",
                IsBodyHtml = true
            };

            using var stream = new MemoryStream(qrCodePng);
            var attachment = new Attachment(stream, "qrcode.png", "image/png");
            message.Attachments.Add(attachment);

            await client.SendMailAsync(message);
        }
    }
}