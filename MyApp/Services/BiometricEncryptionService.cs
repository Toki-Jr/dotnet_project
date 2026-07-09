using System;
using System.Linq;
using System.Security.Cryptography;
using Microsoft.Extensions.Options;
using MyApp.Services.Interfaces;

namespace MyApp.Services
{
    public class BiometricEncryptionService : IBiometricEncryptionService
    {
        private readonly byte[] _key;

        public BiometricEncryptionService(IOptions<BiometricSecuritySettings> settings)
        {
            _key = Convert.FromBase64String(settings.Value.MasterKeyBase64);
        }

        public byte[] Encrypt(byte[] gabaritBrut)
        {
            using var aes = Aes.Create();
            aes.Key = _key;
            aes.GenerateIV();

            using var encryptor = aes.CreateEncryptor();
            var cipher = encryptor.TransformFinalBlock(gabaritBrut, 0, gabaritBrut.Length);

            return aes.IV.Concat(cipher).ToArray();
        }

        public byte[] Decrypt(byte[] gabaritChiffre)
        {
            using var aes = Aes.Create();
            aes.Key = _key;
            aes.IV = gabaritChiffre.Take(16).ToArray();

            using var decryptor = aes.CreateDecryptor();
            var cipherSansIv = gabaritChiffre.Skip(16).ToArray();
            return decryptor.TransformFinalBlock(cipherSansIv, 0, cipherSansIv.Length);
        }
    }

    public class BiometricSecuritySettings
    {
        public string MasterKeyBase64 { get; set; } = string.Empty;
        public double SeuilConfianceEmpreinte { get; set; } = 40.0;
        public double SeuilConfianceVisage { get; set; } = 0.85;
    }
}