# SafeHood API

API REST du projet SafeHood, une application de signalement citoyen destinée à améliorer la sécurité et la communication au sein des quartiers.

Elle permet aux habitants de créer et consulter des alertes dans leur quartier. Les modérateurs peuvent ensuite prendre en charge ces alertes, modifier leur statut ou les supprimer.

L’API est utilisée par les différents clients du projet : l’application Android, l’application iPad de modération et le client lourd de gestion.

## Stack technique

- **Node.js 24**
- **TypeScript**
- **Express**
- **MariaDB 11.4**
- **Docker et Docker Compose**
- **mysql2**
- **Zod**
- **Argon2**
- **JSON Web Token**
- **pnpm**

## Prérequis

Avant de lancer le projet en local, les outils suivants doivent être installés :

- **Node.js 24** ou supérieur
- **pnpm**
- **Docker**
- **Docker Compose**
- **Git**

Pour vérifier les versions installées :

```bash
node --version
pnpm --version
docker --version
docker compose version
git --version
```

## Installation locale

### 1. Cloner le dépôt

Avec SSH :

​```bash
git clone git@github.com:SafeHood-Team/safehood-api.git
cd safehood-api
​```

Ou avec HTTPS :

```bash
git clone https://github.com/SafeHood-Team/safehood-api.git
cd safehood-api
```

### 2. Installer les dépendances

​```bash
pnpm install
​```

### 3. Configurer les variables d'environnement

Copier le fichier d'exemple et le remplir avec vos valeurs :

​```bash
cp .env.example .env
​```

Le fichier `.env` contient les variables suivantes :

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=3307
DB_USER=safehood_user
DB_PASSWORD=change_me
DB_NAME=safehood
DB_ROOT_PASSWORD=change_me_root
JWT_SECRET=change_me
JWT_EXPIRES_IN=24h
```

Les valeurs DB_PASSWORD, DB_ROOT_PASSWORD et JWT_SECRET doivent être remplacées par des secrets personnels et suffisamment robustes.

Le fichier .env ne doit jamais être ajouté au dépôt Git.

### 4. Lancer la base de données (MariaDB via Docker)

​```bash
docker compose up -d
​```

Vérifier que le conteneur fonctionne :

```bash
docker ps
```
Le conteneur attendu s’appelle :

```bash
safehood-mariadb
```

### 5. Importer la structure et les données

Charger les variables d'environnement du fichier `.env` dans le terminal :

​```bash
set -a
source .env
set +a
```

Importer ensuite la structure des tables :

```bash
docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/schema.sql
```

Le fichier `database/schema.sql` crée une base vide contenant les tables suivantes :

- `neighborhoods`
- `alert_types`
- `users`
- `alerts`

### 6. Importer le jeu de données de démonstration

```bash
docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/seed.sql
​```
Le fichier database/seed.sql ajoute des quartiers, des types d’alertes, des utilisateurs et des alertes de démonstration.

### 7. Vérifier le projet TypeScript

​```bash
pnpm typecheck
​```

### 8. Démarrer l’API

En mode normal :

```bash
pnpm start
```

En mode développement avec redémarrage automatique :

```bash
pnpm watch
```

L’API est alors disponible à l’adresse :

```
http://localhost:3000
```

### 9. Vérifier le fonctionnement de l’API

Dans un second terminal :

```bash
curl -i http://localhost:3000/ping
```

La réponse attendue est :

```JSON
{
  "ok": true
}
```

La liste publique des quartiers peut également être testée avec :

```bash
curl -i http://localhost:3000/neighborhoods
```

