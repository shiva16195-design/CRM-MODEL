const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const dataDirectory = path.resolve(__dirname, '..', '..', 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

const databasePath = path.join(dataDirectory, 'voicecrm.sqlite');
const db = new DatabaseSync(databasePath);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS companies (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    industry TEXT NOT NULL DEFAULT '',
    plan TEXT NOT NULL DEFAULT 'Starter',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    company_id TEXT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Admin',
    created_at TEXT NOT NULL,
    FOREIGN KEY (company_id) REFERENCES companies(id)
  );
`);

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function findUserByEmail(email) {
  const row = db.prepare(`
    SELECT id, full_name, company_id, email, password_hash, role
    FROM users
    WHERE email = ? COLLATE NOCASE
  `).get(normalizeEmail(email));

  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    companyId: row.company_id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

function findUserById(id) {
  const row = db.prepare(`
    SELECT id, full_name, company_id, email, password_hash, role
    FROM users
    WHERE id = ?
  `).get(id);

  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    companyId: row.company_id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

function createCompany(company) {
  db.prepare(`
    INSERT INTO companies (id, name, industry, plan, timezone, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(company.id, company.name, company.industry || '', company.plan || 'Starter', company.timezone || 'Asia/Kolkata', new Date().toISOString());
}

function createUser(user) {
  db.prepare(`
    INSERT INTO users (id, full_name, company_id, email, password_hash, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    user.id,
    user.fullName,
    user.companyId || null,
    normalizeEmail(user.email),
    user.passwordHash,
    user.role || 'Admin',
    new Date().toISOString()
  );
}

function listUsers() {
  return db.prepare(`
    SELECT id, full_name, company_id, email, password_hash, role
    FROM users
    ORDER BY created_at ASC
  `).all().map((row) => ({
    id: row.id,
    fullName: row.full_name,
    companyId: row.company_id,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
  }));
}

module.exports = {
  normalizeEmail,
  findUserByEmail,
  findUserById,
  createCompany,
  createUser,
  listUsers,
  databasePath,
};
