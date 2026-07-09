using MyApp.Models;

namespace MyApp.Services.Interfaces
{
    public interface IBiometricMatcherService
    {
        double Match(byte[] gabaritStocke, byte[] gabaritCapture, TypeBiometrie type);
    }
}