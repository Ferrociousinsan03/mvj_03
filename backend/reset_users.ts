import dotenv from 'dotenv';
dotenv.config();
import { supabaseAdmin } from './src/lib/supabase';

const DEMO_PASSWORD = 'Password123!';
const emails = [
  'admin@examguard.test',
  'institution@examguard.test',
  'setter@examguard.test',
  'trustee1@examguard.test',
  'trustee2@examguard.test',
  'trustee3@examguard.test',
  'trustee4@examguard.test',
  'trustee5@examguard.test',
  'centre@examguard.test',
  'investigator@examguard.test',
];

async function reset() {
  const { data } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  for (const u of data.users) {
    if (emails.includes(u.email)) {
      await supabaseAdmin.auth.admin.deleteUser(u.id);
      console.log(`Deleted: ${u.email}`);
    }
  }
  for (const email of emails) {
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: DEMO_PASSWORD,
      email_confirm: true,
    });
    if (error) console.error(`Failed ${email}:`, error.message);
    else console.log(`Created: ${email}`);
  }
  console.log('Done');
}

reset().catch(console.error);
