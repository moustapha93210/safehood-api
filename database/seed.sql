-- database/seed.sql
-- Prérequis : la structure doit exister au préalable (lancer database/schema.sql d'abord).
-- Usage (depuis la racine du projet; conteneur Docker "safehood-mariadb") :
--   docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -e "DROP TABLE IF EXISTS intervention_reports, alerts, users, alert_types, neighborhoods;"
--   docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/schema.sql
--   docker exec -i safehood-mariadb mariadb -u "$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < database/seed.sql


-- Nettoyage (en ordre inverse pour respecter les FK)
DELETE FROM intervention_reports;
DELETE FROM alerts;
DELETE FROM users;
DELETE FROM alert_types;
DELETE FROM neighborhoods;


-- Remise à zéro des compteurs AUTO_INCREMENT (pour repartir des id 1, 2, 3...)
ALTER TABLE intervention_reports AUTO_INCREMENT = 1;
ALTER TABLE alerts AUTO_INCREMENT = 1;
ALTER TABLE users AUTO_INCREMENT = 1;
ALTER TABLE alert_types AUTO_INCREMENT = 1;
ALTER TABLE neighborhoods AUTO_INCREMENT = 1;


-- Quartiers (7 au total ; les super volontaires ne couvrent que 1, 2 et 3 pour l'instant)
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
-- id 1-8 : jeu de données d'origine, NE PAS RÉORDONNER (référencé par userId/assignedVolunteerId plus bas)
INSERT INTO users (email, password, username, role, neighborhoodId) VALUES
                                                                        ('moustapha@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Moustapha', 'moderateur', 1),
                                                                        ('sandrine@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Sandrine', 'moderateur', 4),
                                                                        ('mohamed@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Mohamed-Salah', 'moderateur', 5),
                                                                        ('alice@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Alice Martin', 'habitant', 6),
                                                                        ('karim@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Karim Benali', 'habitant', 2),
                                                                        ('lucie@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Lucie Durand', 'habitant', 3),
                                                                        ('thomas@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Thomas Petit', 'habitant', 7),
                                                                        ('ahmed9@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Ahmed Toure', 'super_volontaire', 1),
                                                                        ('jibril@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Jirbil Laoufi', 'volontaire', 1);

-- id 9-11 : volontaires supplémentaires (quartiers 2, 3, 4)
INSERT INTO users (email, password, username, role, neighborhoodId) VALUES
                                                                        ('nadia@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Nadia Bouzid', 'volontaire', 2),
                                                                        ('julien@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Julien Roche', 'volontaire', 3),
                                                                        ('fatou@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Fatou Diallo', 'volontaire', 4);

-- id 12-14 : 3 super volontaires, un par quartier (1, 2, 3), prénoms distincts des modérateurs
INSERT INTO users (email, password, username, role, neighborhoodId) VALUES
                                                                        ('camille.rousseau@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Camille Rousseau', 'super_volontaire', 1),
                                                                        ('youssef.amrani@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Youssef Amrani', 'super_volontaire', 2),
                                                                        ('elena.castillo@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Elena Castillo', 'super_volontaire', 3);

-- id 15-21 : habitants supplémentaires, tous dans le quartier 1
-- (avec Moustapha, Yasmine et Camille déjà en quartier 1, ça fait 10 personnes au total dans ce quartier)
INSERT INTO users (email, password, username, role, neighborhoodId) VALUES
                                                                        ('lea.fontaine@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Léa Fontaine', 'habitant', 1),
                                                                        ('nicolas.blanc@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Nicolas Blanc', 'habitant', 1),
                                                                        ('sofia.martinez@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Sofia Martinez', 'habitant', 1),
                                                                        ('adama.diop@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Adama Diop', 'habitant', 1),
                                                                        ('chloe.girard@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Chloé Girard', 'habitant', 1),
                                                                        ('hugo.lefevre@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Hugo Lefèvre', 'habitant', 1),
                                                                        ('amelie.rousset@safehood.fr', '$argon2id$v=19$m=65536,t=3,p=4$852wzVqLHty9ye8atGjbMg$dBbs3vrYNbIckaeFoNutRM/pOpvLzHthN8PixlW9+c0', 'Amélie Rousset', 'habitant', 1);


-- Rattachement des super volontaires à leur quartier géré
UPDATE neighborhoods SET superVolunteerId = (SELECT id FROM users WHERE email = 'camille.rousseau@safehood.fr') WHERE id = 1;
UPDATE neighborhoods SET superVolunteerId = (SELECT id FROM users WHERE email = 'youssef.amrani@safehood.fr')  WHERE id = 2;
UPDATE neighborhoods SET superVolunteerId = (SELECT id FROM users WHERE email = 'elena.castillo@safehood.fr')  WHERE id = 3;


-- Alertes (id 1-8 : jeu d'origine, inchangé)
INSERT INTO alerts (description, status, createdAt, userId, alertTypeId, neighborhoodId) VALUES
                                                                                             ('Vol de vélo devant la gare de La Plaine', 'nouvelle', NOW() - INTERVAL 2 HOUR, 4, 1, 1),
                                                                                             ('Cambriolage signalé rue de la Montjoie, porte forcée', 'en_cours', NOW() - INTERVAL 1 DAY, 5, 2, 2),
                                                                                             ('Bagarre violente devant le bar, plusieurs blessés', 'en_cours', NOW() - INTERVAL 5 HOUR, 6, 3, 3),
                                                                                             ('Tapage nocturne, musique forte jusqu''à 3h du matin', 'cloturee', NOW() - INTERVAL 6 DAY, 4, 4, 1),
                                                                                             ('Créature non identifiée aperçue dans le parc à la tombée de la nuit', 'nouvelle', NOW() - INTERVAL 30 MINUTE, 7, 7, 7),
                                                                                             ('Apparition étrange signalée près du château, lueurs inexpliquées', 'rejetee', NOW() - INTERVAL 10 DAY, 5, 8, 6),
                                                                                             ('Graffiti sur le mur de l''école primaire', 'cloturee', NOW() - INTERVAL 15 DAY, 6, 13, 3),
                                                                                             ('Dépôt sauvage d''ordures au coin de la rue', 'nouvelle', NOW() - INTERVAL 3 DAY, 4, 14, 1);

-- Alertes supplémentaires dans le quartier 1, pour couvrir tous les statuts du flux volontaire
-- (utile pour tester le filtre par statut sur JavaFX)
INSERT INTO alerts (description, status, createdAt, userId, alertTypeId, neighborhoodId, assignedVolunteerId) VALUES
                                                                                                                  ('Rôdeur suspect signalé près des halls d''immeuble', 'assignee', NOW() - INTERVAL 4 HOUR, 15, 9, 1, 8),
                                                                                                                  ('Fuite de gaz suspectée dans une cave', 'terminee', NOW() - INTERVAL 8 HOUR, 16, 6, 1, 8);

-- Rapport d'intervention correspondant à l'alerte "terminee" ci-dessus (id 10)
INSERT INTO intervention_reports (alertId, volunteerId, content, createdAt) VALUES
    (10, 8, 'Intervention sur place : aucune fuite de gaz confirmée, odeur provenait d''un chauffe-eau défectueux signalé au syndic.', NOW() - INTERVAL 6 HOUR);