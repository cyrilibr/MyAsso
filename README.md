# MyAsso

Projet étudiant ESILV : une plateforme de recrutement associatif. Le frontend React utilise une API Express, qui enregistre les données avec Mongoose dans MongoDB.

## Lancer le projet

Installer Node.js 22 (22.12 ou plus récent) et Docker Desktop. Ouvrir Docker, puis ouvrir le dossier MyAsso dans VS Code.

Première installation :
```bash
npm run setup
```

Démarrage normal :
```bash
npm start
```

Ouvrir http://localhost:3000. Le script de setup installe les dépendances, crée le fichier .env local, démarre MongoDB, ajoute des données fictives et compile React. Il ne supprime pas les données existantes.

Comptes de démonstration (mot de passe DEMO_PASSWORD dans votre .env local) :
- Étudiant : demo.student@edu.devinci.fr
- Association : demo.robotique@example.invalid

Ne jamais publier le fichier .env. Pour développer et voir les modifications React immédiatement, utiliser npm run dev:all et ouvrir http://localhost:5173.

## Organisation du code

- client/src : pages React, formulaires, navigation et appels API
- src/controllers : routes HTTP et validation des demandes
- src/services : règles métier (candidatures, préférences, entretiens)
- src/models : les six modèles Mongoose
- test : tests Vitest et Supertest
- postman : collection de requêtes REST
- docs : conception et livrables académiques

## MongoDB Atlas (Lab 7)

Le projet utilise la même base de code avec Atlas ou MongoDB local. Atlas est facultatif pour la démonstration locale, mais demandé au Lab 7. Pour utiliser Atlas, choisir une base nommée myasso_demo dans MONGO_URI, puis relancer npm run setup. Les données de démonstration sont fictives et le script ne supprime aucune base. Voir docs/deployment.md.

## Vérification

```bash
npm run lint
npm run lint:client
npm test -- --coverage
npm run test:client
npm run build
```

Les tests d'intégration utilisent une base locale isolée, pas Atlas. GitHub Actions configure cette base automatiquement. Voir [testing](docs/testing.md) et [l'audit](docs/final-audit.md).

Le [CI du commit 37bbf24](https://github.com/cyrilibr/MyAsso/actions/runs/46660771550) a réussi : 38 tests backend, 3 tests frontend, lint et compilation. Couverture backend : lignes 95,95 %, instructions 93,35 %, fonctions 91,24 %, branches 90,03 %. Les essais Atlas et navigateur restent à faire.

## Documentation

[Architecture](docs/architecture.md) · [API](docs/api.md) · [Base de données](docs/database.md) · [Sécurité](docs/security.md) · [Démonstration](docs/demo-guide.md) · [Jira](docs/jira-backlog.md) · [Exigences](docs/requirements-traceability.md)

Aucun hébergement payant, microservice ou service externe supplémentaire n'est nécessaire.

## Catalogue réel (démonstration non officielle)

Les 12 associations sont issues de l'annuaire public du Pôle Léonard de Vinci : https://www.devinci.fr/vie-etudiante/associations-etudiantes/. Les descriptions sont reformulées. Les comptes, formulaires, décisions, dates et entretiens sont des simulations, sans lien avec les recrutements réels. Les logos restent la propriété de leurs ayants droit. Le setup télécharge les images publiques dans client/public/logos avant la compilation ; si une image n'est pas disponible, ses initiales sont affichées.

Pour mettre à jour une ancienne installation : arrêter le serveur, exécuter git pull puis npm run setup et npm start. Le script met à jour les fiches fictives d'origine dans la base de démonstration existante (locale ou Atlas), sans supprimer les comptes, candidatures ou entretiens. Les identifiants des associations et les identifiants de connexion restent inchangés. Les modifications apportées aux fiches déjà renommées ne sont pas écrasées.
