#!/usr/bin/env bash

set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE USER creathor;
    CREATE DATABASE creathor_db ENCODING UTF8;
    GRANT ALL PRIVILEGES ON DATABASE creathor_db TO creathor;
    ALTER USER creathor WITH PASSWORD 'creathor';
    ALTER USER creathor WITH SUPERUSER;
EOSQL