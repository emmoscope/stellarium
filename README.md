# Carte céleste

Prototype de visualisation de constellations pilotée depuis un téléphone.

## Réseau local

1. Installez Node.js sur l’ordinateur connecté au grand écran.
2. Depuis le dossier du projet :

   ```bash
   npm install
   npm start
   ```

3. Trouvez l’adresse IPv4 locale de cet ordinateur (par exemple
   `192.168.1.20`).
4. Ouvrez `http://ADRESSE-IP:3000/screen` sur le grand écran.
5. Ouvrez l’expérience depuis un téléphone sur le même réseau Wi-Fi.
   Le téléphone peut scanner le QR code affiché par l’écran.

Le serveur écoute sur toutes les interfaces (`0.0.0.0`) et utilise WebSocket sur
`/ws`. Les appareils doivent pouvoir joindre l’ordinateur sur le port `3000`.
Sur macOS/Windows, autorisez Node.js dans le pare-feu si nécessaire.

Le téléphone peut utiliser les capteurs d’orientation (après autorisation,
généralement sur HTTPS ou localhost) ou les boutons directionnels.

## Vercel

Ce mode nécessite un serveur Node WebSocket persistant. Un déploiement statique
Vercel ou une fonction serverless standard ne peut pas maintenir durablement
la même connexion `/ws`. Pour conserver cette architecture, utilisez une
machine/serveur accessible sur le réseau local, ou un hébergeur Node qui supporte
les WebSockets persistants. Si vous déployez sur Vercel, une architecture
serverless de type pub/sub (Firebase, par exemple) est nécessaire et ne peut pas
être remplacée par le serveur `ws` de ce dépôt sans une adaptation d’hébergement.
