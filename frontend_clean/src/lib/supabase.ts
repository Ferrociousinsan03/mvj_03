import { createClient } from '@supabase/supabase-js';

import axios from 'axios';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not configured. Auth features will be limited.');
}

export const supabase = createClient(supabaseUrl || '', supabaseAnonKey || '');

export const api = axios.create({
  baseURL: process.env.API_URL || 'https://examguard-backend-c30d.onrender.com/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});