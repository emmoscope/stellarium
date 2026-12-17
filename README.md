# Carte céleste

Prototype de visualisation de constellations pilotée depuis un téléphone.

## Démarrage

```bash
cd /home/emmahaouascontact/stellarium
python3 server.py
```

Ouvrir `http://localhost:3000/screen` sur l'écran principal et
`http://localhost:3000/phone` sur le téléphone. Pour accéder depuis plusieurs
appareils sur le même réseau, remplacer `localhost` par l'adresse réseau de
l'ordinateur exécutant le serveur.

Le téléphone peut utiliser les capteurs d'orientation (après autorisation,
généralement sur HTTPS ou localhost) ou les boutons directionnels.
