-- Payment alerts go to our own inbox, unless the admin panel already has another.
UPDATE platform_settings SET email = 'corewellsystems@gmail.com' WHERE email = 'info@corewellsystems.com';
