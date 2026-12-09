# TP3 – Voûte connectée

Coffre-fort connecté : un ESP32 contrôle le coffre (badge NFC, code à 4 chiffres, servo, surveillance de la température et des mouvements), et une application mobile Expo permet de gérer les coffres et les badges, et de consulter le journal des événements. Les deux parties communiquent par **Firebase** (Authentication et Cloud Firestore).

## Membres de l'équipe

- Alex Gosselin — (`Alexgos87`)
- Logan Bluteau — (`LoganBluteau`)

## Dépôt

https://github.com/Alexgos87/TP3-mobile

```
TP3/
├── iot/      Projet PlatformIO (ESP32)
└── mobile/   Application Expo (React Native + TypeScript)
```

## Partie IoT (ESP32)

### Matériel et broches

| Composant | Broche(s) ESP32 |
|---|---|
| Afficheur 4 chiffres TM1637 | CLK 25, DIO 26 |
| Capteur de température DHT22 | DATA 17 |
| Matrice DEL 8x8 (NeoPixel) | 27 |
| Détecteur de mouvement (PIR) | 34 |
| Servomoteur (rotation continue) | 13 |
| Lecteur NFC PN532 (I2C) | SDA 18, SCL 19 |
| Bouton rouge (A) | 23 |
| Bouton blanc (B) | 14 |
| DEL 1 (verte) | 5 |
| DEL 2 (rouge) | 16 |
| DEL 3 (bleue) | 12 |

### Bibliothèques

Déclarées dans `iot/platformio.ini` :

- `adafruit/Adafruit NeoMatrix`
- `smougenot/TM1637`
- `madhephaestus/ESP32Servo`
- `adafruit/Adafruit PN532`
- `adafruit/DHT sensor library`

Incluse dans `iot/lib/` :

- `Firebase-ESP-Client` (Firestore et authentification anonyme)

### Fonctionnement

- Au démarrage, le coffre se connecte au WiFi, synchronise l'heure (NTP), puis lit son document `coffres/{COFFRE_ID}`. Tant que le document n'existe pas, le coffre reste ouvert et affiche `----`.
- Fermé : on passe un badge autorisé, puis on entre le code (A change le chiffre, B confirme).
- Toutes les 60 s : une mesure de température est envoyée dans `mesures`, et le coffre est relu. Hors des limites, la DEL 2 clignote et un événement `TEMP_ALERTE` est créé.
- Un mouvement pendant que le coffre est fermé fait clignoter la DEL 2 et crée un événement `MOUVEMENT`.

## Partie mobile (Expo)

### Bibliothèques principales

- `expo` (SDK 58) et `expo-router`
- `firebase`
- `@react-native-async-storage/async-storage`
- `expo-image-picker`

## Configuration de Firebase

1. Créer un projet Firebase.
2. **Authentication** : activer les fournisseurs **Courriel/Mot de passe** (pour l'app) et **Anonyme** (pour l'ESP32).
3. **Firestore Database** : créer la base, puis publier les règles suivantes :

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /coffres/{id}     { allow read, write: if request.auth != null; }
       match /badges/{id}      { allow read, write: if request.auth != null; }
       match /evenements/{id}  { allow read, create: if request.auth != null; }
       match /mesures/{id}     { allow read, create: if request.auth != null; }
       match /users/{uid}      { allow read, write: if request.auth != null && request.auth.uid == uid; }
     }
   }
   ```

4. Créer les **index composites** demandés par les requêtes de l'app :
   - `evenements` : `coffre` (croissant), `type` (croissant), `horodatage` (décroissant)
   - `mesures` : `coffre` (croissant), `horodatage` (décroissant)

   Si un index manque, l'erreur affichée dans la console d'Expo contient un lien qui le crée directement.

### `iot/include/secrets.h`

Copier `iot/include/secrets.exemple.h` vers `iot/include/secrets.h`, puis remplir :

```cpp
#define WIFI_SSID "nom-du-reseau"
#define WIFI_PASSWORD "mot-de-passe-wifi"
#define API_KEY "cle-api-web-firebase"      // Paramètres du projet > Général
#define PROJECT_ID "id-du-projet-firebase"
#define COFFRE_ID "coffre-tp3"              // id du document dans la collection coffres
```

### `mobile/.env`

Copier `mobile/.env.exemple` vers `mobile/.env`, puis remplir avec la configuration de l'application Web Firebase (Paramètres du projet > Vos applications) :

```
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

`secrets.h` et `.env` sont exclus du dépôt par les `.gitignore`.

## Lancement

### IoT

1. Ouvrir le dossier `iot/` dans VS Code avec l'extension **PlatformIO**.
2. Créer `include/secrets.h` (voir plus haut).
3. Brancher l'ESP32, puis lancer **Upload** et **Monitor**.
4. Dans l'app, créer un coffre avec l'identifiant `COFFRE_ID` : en moins de 60 s, la DEL 3 s'allume.

### Mobile

```bash
cd mobile
npm install
npx expo start
```

Créer le fichier `.env` avant le lancement, puis ouvrir l'app avec **Expo Go** (code QR), ou sur un émulateur (touche `a` pour Android).
