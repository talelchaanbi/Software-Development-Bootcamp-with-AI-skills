# WeatherMapApp

WeatherMapApp est une petite application React qui permet de rechercher la météo d'une ville, d'afficher les informations principales et de visualiser la position sur une carte OpenStreetMap (Leaflet).

Principales fonctionnalités
- Recherche par nom de ville
- Affichage : nom de la ville, température (°C/°F), description et icône météo
- Carte interactive centrée sur la ville avec un marqueur (react-leaflet + OpenStreetMap)
- Recherches récentes (persistées en `localStorage`)
- Favoris (ajout / suppression, persistés en `localStorage`)
- Toggle unités °C / °F
- Bouton de géolocalisation pour obtenir la météo à partir de la position de l'utilisateur
- Fond d'interface dynamique selon l'état météo (clear, clouds, rain, snow)

Installation et exécution
1. Installer les dépendances :

```bash
npm install
```

2. Configurer la clé API OpenWeather (obligatoire). Créez un fichier `.env.local` à la racine du projet avec :

```
REACT_APP_OPENWEATHER_KEY=VOTRE_CLE_ICI
```

3. Lancer le serveur de développement :

```bash
npm start
```

L'application sera disponible par défaut sur `http://localhost:3000`.

Build pour production

```bash
npm run build
```

Notes et dépannage
- Si l'API renvoie `401 Invalid API key`, vérifiez dans votre tableau de bord OpenWeather que la clé est bien active et correcte.
- Après modification de `.env.local`, redémarrez le serveur de développement pour que la nouvelle variable d'environnement soit prise en compte.

Technologies
- React (Create React App)
- react-leaflet / Leaflet (OpenStreetMap)
- OpenWeather API

Vous voulez que j'ajoute un exemple d'écran ou que je committe ces modifications et pousse vers la branche `main` ?
