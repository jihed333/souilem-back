SELECT name, installed_version FROM pg_available_extensions WHERE name IN ('pg_trgm', 'pgcrypto', 'citext', 'uuid-ossp');
