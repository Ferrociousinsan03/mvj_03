import dotenv from 'dotenv';
dotenv.config();
import { supabaseAdmin } from './src/lib/supabase';

const DEMO_PASSWORD = 'Password123!';

async function fix() {
  const { data: users } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  const existing = users.users.find(u => u.email === 'admin@examguard.test');
  if (existing) {
    await supabaseAdmin.auth.admin.deleteUser(existing.id);
    console.log('Deleted existing admin');
    await new Promise(r => setTimeout(r, 5000));
  }
  const { data: newUser, error } = await supabaseAdmin.auth.admin.createUser({
    email: 'admin@examguard.test',
    password: DEMO_PASSWORD,
    email_confirm: true,
  });
  if (error) console.error('Failed:', error.message);
  else console.log('Created admin:', newUser.user?.id);
}

fix().catch(console.error);
