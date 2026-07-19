-- database/seed.sql
-- Prérequis : la structure doit exister au préalable (lancer database/schema.sql d'abord).
-- Usage (depuis la racine du projet; conteneur Docker "safehood-mariadb") :
--   docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/schema.sql
--   docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/seed.sql





-- Nettoyage (En ordre inverse pour respecter les FK)
DELETE FROM alerts;
DELETE FROM users;
DELETE FROM alert_types;
DELETE FROM neighborhoods;


-- Remise à zéro des compteurs AUTO_INCREMENT (pour repartir des id 1, 2, 3...)
ALTER TABLE alerts AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE alert_types AUTO_INCREMENT = 1;
ALTER TABLE neighborhoods AUTO_INCREMENT = 1;


-- Quartiers
INSERT INTO neighborhoods (name, city, zipCode) VALUES
                                                    ('120', 'La Plaine Saint-Denis', '93210'),
                                                    ('La Montjoie', 'La Plaine Saint-Denis', '93210'),
                                                    ('Cartier', 'Pantin', '93500'),
                                                    ('ESGI', 'Paris', '75012'),
                                                    ('Opéra', 'Paris', '75009'),
                                                    ('Château de Versailles', 'Versailles', '78000'),
                                                    ('Université', 'Saint-Denis', '93200');


-- Types d'alertes
INSERT INTO alert_types (label, defaultSeverity, icon) VALUES
                                                           ('Vol', 3, 'vol'),
                                                           ('Cambriolage', 4, 'cambriolage'),
                                                           ('Agression', 5, 'agression'),
                                                           ('Tapage nocturne', 1, 'tapage'),
                                                           ('Dégradation', 2, 'degradation'),
                                                           ('Incendie', 5, 'incendie'),
                                                           ('Créature hostile', 5, 'monstre'),
                                                           ('Apparition surnaturelle', 5, 'monstre'),
                                                           ('Pickpocket', 3, 'pickpocket'),
                                                           ('Escroquerie', 3, 'escroquerie'),
                                                           ('Effraction de véhicule', 4, 'effraction_vehicule'),
                                                           ('Trafic suspect', 4, 'trafic'),
                                                           ('Graffiti', 2, 'graffiti'),
                                                           ('Dépôt sauvage', 2, 'depot_sauvage'),
                                                           ('Stationnement gênant', 1, 'stationnement'),
                                                           ('Nuisance animale', 1, 'nuisance_animale');


-- Users (mot de passe commun : motdepasse123)
INSERT INTO users (email, password, username, role, neighborhoodId) VALUES
                                                                        ('moustapha@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Moustapha', 'moderateur', 1),
                                                                        ('sandrine@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Sandrine', 'moderateur', 4),
                                                                        ('mohamed@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Mohamed-Salah', 'moderateur', 5),
                                                                        ('alice@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Alice Martin', 'habitant', 6),
                                                                        ('karim@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Karim Benali', 'habitant', 2),
                                                                        ('lucie@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Lucie Durand', 'habitant', 3),
                                                                        ('thomas@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Thomas Petit', 'habitant', 7),
                                                                        ('yasmine@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Yasmine Cherif', 'volontaire', 1);


-- Alertes
INSERT INTO alerts (description, status, createdAt, userId, alertTypeId, neighborhoodId) VALUES
                                                                                             ('Vol de vélo devant la gare de La Plaine', 'nouvelle', NOW() - INTERVAL 2 HOUR, 4, 1, 1),
                                                                                             ('Cambriolage signalé rue de la Montjoie, porte forcée', 'en_cours', NOW() - INTERVAL 1 DAY, 5, 2, 2),
                                                                                             ('Bagarre violente devant le bar, plusieurs blessés', 'en_cours', NOW() - INTERVAL 5 HOUR, 6, 3, 3),
                                                                                             ('Tapage nocturne, musique forte jusqu''à 3h du matin', 'cloturee', NOW() - INTERVAL 6 DAY, 4, 4, 1),
                                                                                             ('Créature non identifiée aperçue dans le parc à la tombée de la nuit', 'nouvelle', NOW() - INTERVAL 30 MINUTE, 7, 7, 7),
                                                                                             ('Apparition étrange signalée près du château, lueurs inexpliquées', 'rejetee', NOW() - INTERVAL 10 DAY, 5, 8, 6),
                                                                                             ('Graffiti sur le mur de l''école primaire', 'cloturee', NOW() - INTERVAL 15 DAY, 6, 13, 3),
                                                                                             ('Dépôt sauvage d''ordures au coin de la rue', 'nouvelle', NOW() - INTERVAL 3 DAY, 4, 14, 1);










-- =====================================================================
-- VERSION AUTONOME (référence — NE PAS EXÉCUTER, tout est en commentaire)
-- ---------------------------------------------------------------------
-- Ce bloc montre à quoi ressemblerait un seed "tout-en-un" qui crée
-- lui-même les tables avant de les remplir (au lieu de supposer que
-- schema.sql a déjà été lancé). On préfère la version séparée
-- (schema.sql puis seed.sql), mais voici l'alternative pour référence.
-- ---------------------------------------------------------------------
--
-- -- Suppression des tables si elles existent (ordre inverse des FK)
-- DROP TABLE IF EXISTS alerts;
-- DROP TABLE IF EXISTS users;
-- DROP TABLE IF EXISTS alert_types;
-- DROP TABLE IF EXISTS neighborhoods;
--
-- -- Création des tables (ordre des dépendances : racines d'abord)
-- CREATE TABLE neighborhoods (
--   id      INT AUTO_INCREMENT PRIMARY KEY,
--   name    VARCHAR(100) NOT NULL,
--   city    VARCHAR(100) NOT NULL,
--   zipCode VARCHAR(10)  NOT NULL
-- );
--
-- CREATE TABLE alert_types (
--   id              INT AUTO_INCREMENT PRIMARY KEY,
--   label           VARCHAR(50)  NOT NULL UNIQUE,
--   defaultSeverity TINYINT      NOT NULL CHECK (defaultSeverity BETWEEN 1 AND 5),
--   icon            VARCHAR(100) NOT NULL
-- );
--
-- CREATE TABLE users (
--   id             INT AUTO_INCREMENT PRIMARY KEY,
--   email          VARCHAR(255) NOT NULL UNIQUE,
--   password       VARCHAR(255) NOT NULL,
--   username       VARCHAR(50)  NOT NULL,
--   role           ENUM('habitant', 'moderateur') NOT NULL DEFAULT 'habitant',
--   neighborhoodId INT          NOT NULL,
--   FOREIGN KEY (neighborhoodId) REFERENCES neighborhoods(id) ON DELETE RESTRICT
-- );
--
-- CREATE TABLE alerts (
--   id             INT AUTO_INCREMENT PRIMARY KEY,
--   description    TEXT NOT NULL,
--   status         ENUM('nouvelle', 'en_cours', 'cloturee', 'rejetee') NOT NULL DEFAULT 'nouvelle',
--   createdAt      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
--   userId         INT NOT NULL,
--   alertTypeId    INT NOT NULL,
--   neighborhoodId INT NOT NULL,
--   FOREIGN KEY (userId)         REFERENCES users(id)         ON DELETE RESTRICT,
--   FOREIGN KEY (alertTypeId)    REFERENCES alert_types(id)   ON DELETE RESTRICT,
--   FOREIGN KEY (neighborhoodId) REFERENCES neighborhoods(id) ON DELETE RESTRICT
-- );
--
-- -- Puis les mêmes INSERT que dans la version séparée ci-dessus
-- -- (quartiers, types, users, alertes).
-- =====================================================================