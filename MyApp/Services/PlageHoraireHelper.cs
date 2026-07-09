using System.Globalization;

namespace MyApp.Services
{
    public static class PlageHoraireHelper
    {
        private static readonly string[] Jours = { "dim", "lun", "mar", "mer", "jeu", "ven", "sam" };

        public static bool EstDansLaPlage(string? plage, DateTime moment)
        {
            if (string.IsNullOrWhiteSpace(plage))
                return true;

            try
            {
                var parts = plage.Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
                string? partJours = null;
                string? partHeures = null;

                foreach (var p in parts)
                {
                    if (p.Contains('h', StringComparison.OrdinalIgnoreCase))
                        partHeures = p;
                    else
                        partJours = p;
                }

                var jourActuel = Jours[(int)moment.DayOfWeek];

                if (partJours != null && !JourDansPlage(partJours, jourActuel))
                    return false;

                if (partHeures != null && !HeureDansPlage(partHeures, moment.TimeOfDay))
                    return false;

                return true;
            }
            catch
            {
                return true; // format non reconnu : on ne bloque pas, mais à logguer en prod
            }
        }

        private static bool JourDansPlage(string partJours, string jourActuel)
        {
            var bornes = partJours.Split('-');
            if (bornes.Length != 2) return true;

            int debut = Array.IndexOf(Jours, bornes[0].ToLower());
            int fin = Array.IndexOf(Jours, bornes[1].ToLower());
            int actuel = Array.IndexOf(Jours, jourActuel);

            if (debut == -1 || fin == -1) return true;

            return debut <= fin
                ? actuel >= debut && actuel <= fin
                : actuel >= debut || actuel <= fin; // plage traversant dimanche
        }

        private static bool HeureDansPlage(string partHeures, TimeSpan heureActuelle)
        {
            var bornes = partHeures.Split('-');
            if (bornes.Length != 2) return true;

            var debut = ParseHeure(bornes[0]);
            var fin = ParseHeure(bornes[1]);
            if (debut == null || fin == null) return true;

            return heureActuelle >= debut && heureActuelle <= fin;
        }

        private static TimeSpan? ParseHeure(string texte)
        {
            texte = texte.Trim().Replace("h", ":").TrimEnd(':');
            if (!texte.Contains(':')) texte += ":00";
            return TimeSpan.TryParse(texte, CultureInfo.InvariantCulture, out var t) ? t : null;
        }
    }
}