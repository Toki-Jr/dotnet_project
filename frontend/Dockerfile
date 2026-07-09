# Image Node pour le serveur de dev Vite
FROM node:20-alpine
WORKDIR /app

# Copie uniquement package.json pour installer les dépendances au build
COPY package*.json ./
RUN npm install

# Le code source est monté via le volume dans docker-compose, pas copié ici
EXPOSE 5173

# Vite dev server : détecte les modifications et recharge le navigateur (HMR)
# --host 0.0.0.0 expose le serveur en dehors du conteneur (accessible depuis votre machine)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]