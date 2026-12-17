require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

let supabaseUrl = process.env.SUPABASE_URL || '';
let supabaseKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  '';
let supabase = isConfigured() ? createClient(supabaseUrl, supabaseKey) : null;

function isConfigured() {
  return Boolean(
    supabaseUrl &&
    supabaseKey &&
    /^https:\/\/[^.\s]+\.supabase\.co\/?$/i.test(supabaseUrl)
  );
}

async function testConnection(table = 'customers') {
  if (!isConfigured()) {
    return { connected: false, message: 'Supabase URL and API key are not configured.' };
  }

  try {
    const { error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      return { connected: false, message: `${table} table unavailable: ${error.message}` };
    }
    return { connected: true, message: 'Supabase connection is working.' };
  } catch (error) {
    return { connected: false, message: error.message };
  }
}

function configure(projectUrl, apiKey) {
  const normalizedUrl = String(projectUrl || '').trim().replace(/\/+$/, '');
  if (!/^https:\/\/[^.\s]+\.supabase\.co$/i.test(normalizedUrl)) {
    throw new Error('Enter a valid Supabase project URL such as https://your-project.supabase.co.');
  }
  if (!String(apiKey || '').trim()) {
    throw new Error('Enter a Supabase API key.');
  }
  supabaseUrl = normalizedUrl;
  supabaseKey = String(apiKey).trim();
  process.env.SUPABASE_URL = supabaseUrl;
  process.env.SUPABASE_SECRET_KEY = supabaseKey;
  const envPath = path.resolve(__dirname, '..', '..', '.env');
  let envText = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';
  const setEnv = (text, key, value) => {
    const line = `${key}=`;
    if (text.split(/\r?\n/).some((entry) => entry.startsWith(line))) {
      return text.split(/\r?\n/).map((entry) => entry.startsWith(line) ? `${key}=${value}` : entry).join('\n');
    }
    return `${text}${text && !text.endsWith('\n') ? '\n' : ''}${key}=${value}\n`;
  };
  envText = setEnv(envText, 'SUPABASE_URL', supabaseUrl);
  envText = setEnv(envText, 'SUPABASE_SECRET_KEY', supabaseKey);
  fs.writeFileSync(envPath, envText, 'utf8');
  supabase = createClient(supabaseUrl, supabaseKey);
  return supabase;
}

module.exports = { get supabase() { return supabase; }, isConfigured, testConnection, configure };
