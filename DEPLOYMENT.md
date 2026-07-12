# Déploiement de l'API SafeHood

Ce document décrit le déploiement de l'API SafeHood en production sur un serveur VPS.

L'API est accessible en ligne à l'adresse : `https://safehood.chaib-dev.fr`

## Architecture

Le serveur est organisé en plusieurs couches :

- **Ubuntu 24.04** : système d'exploitation du serveur (VPS IONOS).
- **Docker** : exécute la base de données MariaDB dans un conteneur isolé.
- **Node.js 24 + pnpm** : exécutent l'API.
- **pm2** : maintient l'API en fonctionnement en permanence et la relance automatiquement (au démarrage du serveur ou en cas d'arrêt inattendu).
- **Nginx** : reverse proxy qui reçoit les requêtes venant d'Internet et les transmet à l'API. Il gère aussi le HTTPS.
- **Let's Encrypt** : fournit le certificat HTTPS (renouvellement automatique).
- **UFW** : pare-feu qui n'autorise que les ports strictement nécessaires.

Le flux d'une requête est le suivant :

`Client -> Internet -> Nginx (HTTPS, port 443) -> API (localhost:3000) -> MariaDB (localhost:3307)`

## Prérequis

- Un VPS sous Ubuntu 24.04 avec un accès SSH.
- Un nom de domaine pointant vers l'adresse IP du serveur (enregistrement DNS de type A).

## 1. Première connexion et sécurisation SSH

### Connexion initiale

```bash
ssh root@ADRESSE_IP_DU_SERVEUR
```

### Mise à jour du système

```bash
apt update && apt upgrade -y
```

### Ajout des clés SSH de l'équipe

Chaque membre de l'équipe génère une paire de clés sur son poste :

```bash
ssh-keygen -t ed25519 -C "email@exemple.com"
```

Puis récupère sa clé publique :

```bash
cat ~/.ssh/id_ed25519.pub
```

Les clés publiques sont ajoutées sur le serveur dans le fichier des clés autorisées :

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
echo "CLE_PUBLIQUE" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

### Désactivation de la connexion par mot de passe

Une fois toutes les clés en place et testées, la connexion par mot de passe est désactivée pour renforcer la sécurité.

Dans le fichier `/etc/ssh/sshd_config` et dans les fichiers de `/etc/ssh/sshd_config.d/`, la directive suivante doit être positionnée :

```
PasswordAuthentication no
```

Vérifier la configuration effective puis redémarrer le service :

```bash
sshd -T | grep -i passwordauthentication
sshd -t
systemctl restart ssh
```

## 2. Installation des outils

### Docker

Installation depuis le dépôt officiel Docker (voir la documentation officielle pour les commandes à jour). Vérification :

```bash
docker --version
docker compose version
```

### Node.js 24 et pnpm

Node.js 24 est installé depuis le dépôt officiel NodeSource. pnpm est activé via corepack :

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

Vérification :

```bash
node --version
pnpm --version
```

## 3. Récupération du code

Le code est récupéré depuis GitHub via une clé de déploiement (deploy key) SSH.

```bash
cd ~
git clone git@github.com:SafeHood-Team/safehood-api.git
cd safehood-api
```

Installation des dépendances :

```bash
pnpm install
```

## 4. Configuration des secrets (.env)

Le fichier `.env` n'est pas versionné : il doit être créé manuellement sur le serveur avec de vrais secrets de production.

```bash
nano .env
```

Contenu (les mots de passe et le secret JWT doivent être générés de façon aléatoire) :

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=3307
DB_USER=safehood_user
DB_PASSWORD=SECRET_FORT
DB_NAME=safehood
DB_ROOT_PASSWORD=SECRET_FORT
JWT_SECRET=SECRET_FORT
JWT_EXPIRES_IN=24h
```

Pour générer un secret fort :

```bash
openssl rand -base64 32
```

## 5. Base de données (MariaDB)

Le fichier `docker-compose.yml` expose le port de MariaDB uniquement en local (`127.0.0.1`), afin que la base ne soit jamais accessible depuis Internet.

Lancer la base :

```bash
docker compose up -d
```

Charger les variables d'environnement, puis importer la structure et les données :

```bash
set -a
source .env
set +a

docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/schema.sql
docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/seed.sql
```

## 6. Lancement de l'API avec pm2

Installation de pm2 :

```bash
pnpm add -g pm2
```

Démarrage de l'API :

```bash
pm2 start "node src/server.ts" --name safehood-api
```

Configuration du démarrage automatique au reboot du serveur :

```bash
pm2 startup
pm2 save
```

Vérifier que l'API tourne :

```bash
pm2 list
```

## 7. Reverse proxy Nginx

Installation :

```bash
apt install -y nginx
```

Configuration du site dans `/etc/nginx/sites-available/safehood` :

```nginx
server {
    listen 80;
    server_name safehood.chaib-dev.fr;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Activation du site et rechargement :

```bash
ln -s /etc/nginx/sites-available/safehood /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
```

## 8. HTTPS avec Let's Encrypt

Installation de Certbot et obtention du certificat :

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d safehood.chaib-dev.fr
```

Certbot configure automatiquement Nginx pour le HTTPS et met en place le renouvellement automatique du certificat. Vérification du renouvellement :

```bash
certbot renew --dry-run
```

## 9. Pare-feu (UFW)

Autoriser uniquement les ports nécessaires (SSH, HTTP, HTTPS), puis activer le pare-feu :

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

Vérification :

```bash
ufw status verbose
```

Le port de la base de données (3307) n'est pas ouvert : la base reste inaccessible depuis l'extérieur.

## Mise à jour de l'application

Pour déployer une nouvelle version du code :

```bash
cd ~/safehood-api
git pull
pnpm install
pm2 restart safehood-api
```

## Vérification finale

```bash
curl -i https://safehood.chaib-dev.fr/ping
curl -i https://safehood.chaib-dev.fr/neighborhoods
```
