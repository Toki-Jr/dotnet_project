namespace MyApp.Services.Interfaces
{
    public interface IBiometricEncryptionService
    {
        byte[] Encrypt(byte[] gabaritBrut);
        byte[] Decrypt(byte[] gabaritChiffre);
    }
}