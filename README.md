# Fridge — PWA

Client mobile (React + Vite + TypeScript) de l'API [back-end-fridge](../back-end-fridge) : connexion, liste des produits, « bientôt périmés », ajout / édition / consommé / suppression. Installable sur iPhone et Android, dernier état lisible hors-ligne.

## Démarrage

```sh
# 1. back-end (dans ../back-end-fridge) : mise run db && mise run migrate && mise run dev
# 2. front
npm install
npm run dev          # http://localhost:5173, /api proxifié vers http://localhost:8000
```

Autres commandes : `npm test`, `npm run lint`, `npm run build` (+ `npm run preview` pour tester le service worker), `npm run icons` (régénère les icônes depuis `public/favicon.svg`).

## Production

- Servir `dist/` en **HTTPS** (obligatoire pour le service worker et l'installation).
- `VITE_API_URL` = URL complète de l'API (voir `.env.example`) au moment du build, et ajouter l'origine de la PWA dans `CORS_ORIGINS` côté back-end. Ou servir PWA et API sous le même domaine via un reverse proxy (`/api` → API) et ne rien configurer.
- Installation : Android/Chrome → « Installer l'application » ; iPhone/Safari → Partager → « Sur l'écran d'accueil ».

## Application Android (Google Play — test interne)

L'app Android est la PWA embarquée avec [Capacitor](https://capacitorjs.com) (`android/`, id `com.mobewb.fridge`). Le contenu de `dist/` est servi depuis `https://localhost` dans la WebView.

- `VITE_API_URL` doit être une URL **absolue en HTTPS** au moment du build, et `https://localhost` doit être ajouté à `CORS_ORIGINS` côté back-end.
- Prérequis : JDK 21 (celui d'Android Studio convient : `export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"`) et le SDK Android.
- `npm run android:sync` : build web + copie dans `android/`. `npm run android:open` : ouvre Android Studio (lancer sur un téléphone ou un émulateur).
- `npm run android:bundle` : produit `android/app/build/outputs/bundle/release/app-release.aab`.
- Icônes et splash : sources dans `assets/`, régénérées avec `npx @capacitor/assets generate --android`.

### Signature

1. Créer la clé d'upload (une seule fois, à conserver hors du dépôt) :
   `keytool -genkeypair -v -keystore android/upload-keystore.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. Copier `android/keystore.properties.example` en `android/keystore.properties` et le remplir. Les deux fichiers sont ignorés par git.
3. Activer la signature d'apps par Google Play lors du premier upload (Google garde la clé de signature, la nôtre ne sert qu'à l'upload).

### Publication en test interne

1. Play Console → Créer une application, puis Tester et publier → Tests → Test interne : ajouter la liste des testeurs (adresses e-mail).
2. Premier upload **à la main** : créer une release et y déposer `app-release.aab` (Play Console refuse les uploads par API tant qu'aucun build n'a été envoyé).
3. Ensuite, le workflow GitHub **Android (Play internal testing)** (lancement manuel) build, signe et envoie l'AAB. Le `versionCode` est le numéro de run, et doit dépasser celui du build déposé à la main. Configuration du dépôt :
   - variable `VITE_API_URL` ;
   - secrets `ANDROID_KEYSTORE_BASE64` (`base64 -i android/upload-keystore.jks`), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` ;
   - secret `PLAY_SERVICE_ACCOUNT_JSON` : clé JSON d'un compte de service Google Cloud invité dans Play Console (Utilisateurs et autorisations) avec le droit de publier en test.

## Notes

- Le JWT (60 min, sans refresh) est stocké en `localStorage` ; un 401 déconnecte l'utilisateur.
- Les réponses GET sont persistées (`fridge.cache`) pour la lecture hors-ligne ; les écritures nécessitent une connexion.
