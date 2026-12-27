#!/usr/bin/env bash
# Runs on the server, from the app directory. Safe to repeat.
set -euo pipefail

APP=/var/www/kadernictvo.mesiarm.sk
DOMAIN=kadernictvo.mesiarm.sk
cd "$APP"

if [ ! -f .env.local ]; then
    DB_PASS=$(openssl rand -hex 24)
    mysql <<SQL
CREATE DATABASE IF NOT EXISTS hairsalon CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'hairsalon'@'localhost' IDENTIFIED BY '$DB_PASS';
ALTER USER 'hairsalon'@'localhost' IDENTIFIED BY '$DB_PASS';
GRANT ALL PRIVILEGES ON hairsalon.* TO 'hairsalon'@'localhost';
SQL
    SERVER_VERSION=$(mysql -N -e 'SELECT VERSION()' | cut -d- -f1)
    umask 027
    cat > .env.local <<ENV
APP_ENV=prod
APP_DEBUG=0
APP_SECRET=$(openssl rand -hex 16)
DATABASE_URL="mysql://hairsalon:$DB_PASS@127.0.0.1:3306/hairsalon?serverVersion=$SERVER_VERSION-MariaDB&charset=utf8mb4"
ENV
    chgrp www-data .env.local
    umask 022
fi

COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --no-scripts --optimize-autoloader --no-interaction --quiet
chmod -R a+rX bin config migrations public src templates translations vendor
mkdir -p var
chown -R www-data:www-data var
runuser -u www-data -- php bin/console doctrine:migrations:migrate --no-interaction
runuser -u www-data -- php bin/console cache:clear

# opening days and hours, only into empty tables
mysql --default-character-set=utf8mb4 hairsalon <<'SQL'
INSERT INTO day (name)
    SELECT d.name FROM (SELECT 'Pondelok' AS name UNION ALL SELECT 'Utorok' UNION ALL SELECT 'Streda'
        UNION ALL SELECT 'Štvrtok' UNION ALL SELECT 'Piatok') d
    WHERE NOT EXISTS (SELECT 1 FROM day);
INSERT INTO `interval` (from_time, to_time)
    SELECT i.f, i.t FROM (SELECT '08:00' AS f, '09:00' AS t UNION ALL SELECT '09:00', '10:00'
        UNION ALL SELECT '10:00', '11:00' UNION ALL SELECT '11:00', '12:00') i
    WHERE NOT EXISTS (SELECT 1 FROM `interval`);
SQL

if [ ! -f /etc/nginx/sites-available/$DOMAIN ]; then
    cp deploy/nginx.conf /etc/nginx/sites-available/$DOMAIN
    ln -s /etc/nginx/sites-available/$DOMAIN /etc/nginx/sites-enabled/$DOMAIN
    nginx -t
    systemctl reload nginx
    certbot --nginx -d "$DOMAIN" --non-interactive --redirect
fi
systemctl reload php8.5-fpm
