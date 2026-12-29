CREATE DATABASE IF NOT EXISTS historix_vizsga
    CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci;

USE historix_vizsga;

CREATE TABLE IF NOT EXISTS felhasznalok (
    id INT AUTO_INCREMENT PRIMARY KEY,
    felhasznalonev VARCHAR(30) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE,
    jelszo_hash VARCHAR(255) NOT NULL,
    regisztracio TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS korszakok (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nev VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tananyagok (
    id INT AUTO_INCREMENT PRIMARY KEY,
    korszak_id INT NOT NULL,
    cim VARCHAR(120) NOT NULL,
    idoszak VARCHAR(60) NOT NULL,
    pdf_fajl VARCHAR(100) NOT NULL UNIQUE,
    boritokep VARCHAR(100) NOT NULL,
    FOREIGN KEY (korszak_id) REFERENCES korszakok(id)
);

CREATE TABLE IF NOT EXISTS mentesek (
    felhasznalo_id INT NOT NULL,
    tananyag_id INT NOT NULL,
    mentes_ideje TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (felhasznalo_id, tananyag_id),
    FOREIGN KEY (felhasznalo_id) REFERENCES felhasznalok(id) ON DELETE CASCADE,
    FOREIGN KEY (tananyag_id) REFERENCES tananyagok(id) ON DELETE CASCADE
);

INSERT IGNORE INTO korszakok (id, nev) VALUES
    (1, 'Ókor'),
    (2, 'Középkor'),
    (3, 'Kora újkor'),
    (4, 'Újkor'),
    (5, '20. század');

INSERT IGNORE INTO tananyagok (id, korszak_id, cim, idoszak, pdf_fajl, boritokep) VALUES
    (1, 1, 'Az ókori Egyiptom', 'Kr. e. 3000 körül – Kr. e. 30', 'egyiptom.pdf', 'egyiptom.webp'),
    (2, 1, 'Az ókori Róma', 'Kr. e. 753 – Kr. u. 476', 'roma.pdf', 'roma.webp'),
    (3, 2, 'Lovagok és várak', '11–15. század', 'varak.pdf', 'varak.webp'),
    (4, 3, 'A reneszánsz', '14–16. század', 'reneszansz.pdf', 'reneszansz.webp'),
    (5, 3, 'A nagy földrajzi felfedezések', '15–16. század', 'felfedezesek.pdf', 'felfedezesek.webp'),
    (6, 4, 'Az ipari forradalom', '18–19. század', 'ipar.pdf', 'ipar.webp'),
    (7, 4, 'A francia forradalom', '1789–1799', 'francia.pdf', 'francia.webp'),
    (8, 4, 'Az 1848–49-es szabadságharc', '1848–1849', '1848.pdf', '1848.webp'),
    (9, 5, 'Az első világháború', '1914–1918', 'vilaghaboru.pdf', 'vilaghaboru.webp');
