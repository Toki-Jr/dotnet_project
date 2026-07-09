using MyApp.Models;
using MyApp.Services.Interfaces;

namespace MyApp.Services
{
    // Implémentation temporaire — à remplacer par la vraie logique SourceAFIS
    public class SourceAfisMatcherService : IBiometricMatcherService
    {
        public double Match(byte[] gabaritStocke, byte[] gabaritCapture, TypeBiometrie type)
        {
            // TODO: intégrer réellement SourceAFIS (empreintes) ou DlibDotNet (visage)
            throw new NotImplementedException(
                "Le matching biométrique réel n'est pas encore implémenté.");
        }
    }
}