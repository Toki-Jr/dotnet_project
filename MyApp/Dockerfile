# Image SDK complète (nécessaire pour dotnet watch)
FROM mcr.microsoft.com/dotnet/sdk:8.0
WORKDIR /app

# Copie uniquement le .csproj pour restaurer les packages au build
COPY MyApp.csproj ./
RUN dotnet restore

# dotnet watch : relance automatiquement l'app à chaque modification de .cs
# Le code source est monté via le volume dans docker-compose, pas copié ici
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENV DOTNET_USE_POLLING_FILE_WATCHER=1

CMD ["dotnet", "watch", "run", "--no-launch-profile"]