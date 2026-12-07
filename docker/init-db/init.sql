-- AI Hub — Database initialization
-- Runs once on first container start (via docker-entrypoint-initdb.d).
-- Creates the aihub_hangfire database for Hangfire.
--
-- NOTE: PostgreSQL has no `CREATE DATABASE ... IF NOT EXISTS` (that is MySQL
-- syntax and failed the whole init script before). \gexec runs the SELECT's
-- result as a statement, making the CREATE conditional.
SELECT 'CREATE DATABASE aihub_hangfire'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'aihub_hangfire')\gexec
