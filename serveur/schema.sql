-- Base des comptes (Cloudflare D1). Aucune adresse e-mail en clair : seulement une empreinte faite avec une clé secrète.
CREATE TABLE IF NOT EXISTS comptes (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, sel TEXT NOT NULL, passe TEXT NOT NULL,
  cree INTEGER NOT NULL, vu INTEGER NOT NULL, uuid TEXT, pseudo TEXT, lu INTEGER NOT NULL DEFAULT 0, lu_garden INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS sessions (jeton TEXT PRIMARY KEY, compte TEXT NOT NULL, fin INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_compte ON sessions (compte);
CREATE TABLE IF NOT EXISTS liens (jeton TEXT PRIMARY KEY, email TEXT NOT NULL, fin INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS essais (cle TEXT PRIMARY KEY, nombre INTEGER NOT NULL, fin INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS progression (compte TEXT PRIMARY KEY, version INTEGER NOT NULL, maj INTEGER NOT NULL, corps TEXT NOT NULL);
