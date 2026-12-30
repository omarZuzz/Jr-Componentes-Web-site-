FROM php:8.3-fpm-alpine

RUN apk add --no-cache \
      git unzip icu-dev oniguruma-dev libzip-dev \
      libpng-dev libjpeg-turbo-dev libwebp-dev freetype-dev \
      postgresql-dev sqlite-dev \
      mysql-client bash \
    && docker-php-ext-configure gd --with-freetype --with-jpeg --with-webp \
    && docker-php-ext-install -j"$(nproc)" pdo_mysql pdo_pgsql pdo_sqlite mbstring intl zip bcmath gd exif

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html
