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

Le projet utilise la même base de code avec Atlas ou MongoDB local. Pour Atlas, créer une base de développement, configurer MONGO_URI dans .env sans partager le mot de passe, et lancer npm start. La démonstration locale peut fonctionner sans Atlas. Voir docs/deployment.md.

## Vérification

```bash
npm run lint
npm run lint:client
npm test -- --coverage
npm run test:client
npm run build
```

Les tests d'intégration utilisent une base locale isolée, pas Atlas. GitHub Actions configure cette base automatiquement. Voir [testing](docs/testing.md) et [l'audit](docs/final-audit.md).

Le premier CI a installé les dépendances, démarré MongoDB, validé 3 tests frontend et compilé React. Les corrections de formatage et le vrai package-lock.json généré par CI sont désormais intégrés. Les tests backend et la couverture doivent encore être exécutés.

## Documentation

[Architecture](docs/architecture.md) · [API](docs/api.md) · [Base de données](docs/database.md) · [Sécurité](docs/security.md) · [Démonstration](docs/demo-guide.md) · [Jira](docs/jira-backlog.md) · [Exigences](docs/requirements-traceability.md)

Aucun hébergement payant, microservice ou service externe supplémentaire n'est nécessaire.
