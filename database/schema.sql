-- =====================================================================
-- SafeHood — Schéma de la base de données
-- SGBD : MariaDB 11.4  (moteur InnoDB, encodage utf8mb4 par défaut)
-- Ordre de création : tables "racines" d'abord, puis celles qui les référencent
-- =====================================================================

-- ---------------------------------------------------------------------
-- Table : quartier  (racine, aucune dépendance)
-- ---------------------------------------------------------------------
CREATE TABLE neighborhoods (
                               id      INT AUTO_INCREMENT PRIMARY KEY,
                               name    VARCHAR(100) NOT NULL,
                               city    VARCHAR(100) NOT NULL,
                               zipCode VARCHAR(10)  NOT NULL
);

-- ---------------------------------------------------------------------
-- Table : type_alerte  (racine, aucune dépendance)
-- Catégorie de signalement : vol, bagarre, cambriolage, monstre, ...
-- ---------------------------------------------------------------------
CREATE TABLE alert_types (
                             id              INT AUTO_INCREMENT PRIMARY KEY,
                             label           VARCHAR(50)  NOT NULL UNIQUE,
                             defaultSeverity TINYINT      NOT NULL CHECK (defaultSeverity BETWEEN 1 AND 5),
                             icon            VARCHAR(100) NOT NULL
);

-- ---------------------------------------------------------------------
-- Table : utilisateur  (dépend de quartier)
-- mot_de_passe = hash argon2 (jamais en clair)
-- ---------------------------------------------------------------------
CREATE TABLE users (
                       id             INT AUTO_INCREMENT PRIMARY KEY,
                       email          VARCHAR(255) NOT NULL UNIQUE,
                       password       VARCHAR(255) NOT NULL,
                       username       VARCHAR(50)  NOT NULL,
                       role           ENUM('habitant', 'moderateur', 'volontaire') NOT NULL DEFAULT 'habitant',
                       neighborhoodId INT          NOT NULL,
                       FOREIGN KEY (neighborhoodId) REFERENCES neighborhoods(id) ON DELETE RESTRICT
);

-- ---------------------------------------------------------------------
-- Table : alerte  (dépend de utilisateur, type_alerte, quartier)
-- Table centrale : porte trois clés étrangères
-- ---------------------------------------------------------------------
CREATE TABLE alerts (
                        id                  INT AUTO_INCREMENT PRIMARY KEY,
                        description         TEXT NOT NULL,
                        status              ENUM('nouvelle', 'en_cours', 'assignee', 'terminee', 'cloturee', 'rejetee') NOT NULL DEFAULT 'nouvelle',
                        createdAt           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                        userId              INT NOT NULL,
                        alertTypeId         INT NOT NULL,
                        neighborhoodId      INT NOT NULL,
                        assignedVolunteerId INT NULL,
                        FOREIGN KEY (userId)              REFERENCES users(id)         ON DELETE RESTRICT,
                        FOREIGN KEY (alertTypeId)         REFERENCES alert_types(id)   ON DELETE RESTRICT,
                        FOREIGN KEY (neighborhoodId)      REFERENCES neighborhoods(id) ON DELETE RESTRICT,
                        FOREIGN KEY (assignedVolunteerId) REFERENCES users(id)         ON DELETE SET NULL
);