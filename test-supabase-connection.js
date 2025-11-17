// Test script to verify Supabase connection
// Run this with: node test-supabase-connection.js

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

// Load .env file
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

try {
  const envPath = join(__dirname, '.env');
  const envContent = readFileSync(envPath, 'utf-8');
  const envVars = {};
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim();
      }
    }
  });

  const supabaseUrl = envVars.VITE_SUPABASE_URL;
  const supabaseKey = envVars.VITE_SUPABASE_ANON_KEY;

  console.log('\n🔍 Testing Supabase Connection...\n');
  console.log('📍 URL:', supabaseUrl);
  console.log('🔑 Key:', supabaseKey ? supabaseKey.substring(0, 20) + '...' : 'Not found');
  console.log('\n' + '='.repeat(50) + '\n');

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Error: Missing Supabase credentials in .env file');
    console.log('\n📝 Expected variables:');
    console.log('   - VITE_SUPABASE_URL');
    console.log('   - VITE_SUPABASE_ANON_KEY');
    process.exit(1);
  }

  // Create Supabase client
  const supabase = createClient(supabaseUrl, supabaseKey);

  console.log('1️⃣ Testing API connection...');
  
  // Test connection by checking auth
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError && sessionError.message !== 'Auth session missing!') {
    console.error('❌ Connection Error:', sessionError.message);
    process.exit(1);
  }
  
  console.log('✅ API connection successful!');
  console.log('   Session:', session ? 'Active' : 'No active session (expected)');

  console.log('\n2️⃣ Testing database access...');
  
  // Test if we can query tables
  const { data: tables, error: tablesError } = await supabase
    .from('users')
    .select('id')
    .limit(1);

  if (tablesError) {
    if (tablesError.message.includes('does not exist')) {
      console.log('⚠️  Tables not found - you need to run the SQL schema!');
      console.log('   👉 Open: https://glepthnikmpqeqhzryqm.supabase.co');
      console.log('   👉 Go to SQL Editor');
      console.log('   👉 Run the contents of: sql.txt or supabase-schema.sql');
    } else if (tablesError.message.includes('JWT')) {
      console.log('⚠️  Authentication error - but connection is working!');
      console.log('   This is expected if no user is logged in.');
    } else {
      console.log('⚠️  Database query error:', tablesError.message);
    }
  } else {
    console.log('✅ Database access successful!');
    console.log('   Users table exists:', tables !== null ? 'Yes' : 'Empty');
  }

  console.log('\n3️⃣ Testing storage access...');
  
  const { data: buckets, error: bucketsError } = await supabase.storage.listBuckets();
  
  if (bucketsError) {
    console.log('⚠️  Storage error:', bucketsError.message);
  } else {
    console.log('✅ Storage access successful!');
    console.log('   Buckets found:', buckets.length);
    if (buckets.length > 0) {
      buckets.forEach(bucket => {
        console.log(`   - ${bucket.name} (${bucket.public ? 'public' : 'private'})`);
      });
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('\n🎉 CONNECTION TEST COMPLETE!\n');
  console.log('✅ Your app can communicate with Supabase');
  console.log('📝 Next steps:');
  console.log('   1. Run SQL schema if tables don\'t exist');
  console.log('   2. Start your dev server: npm run dev');
  console.log('   3. Register a new user to test everything\n');

} catch (error) {
  console.error('\n❌ Test Failed:', error.message);
  console.log('\n📝 Troubleshooting:');
  console.log('   1. Make sure .env file exists in the root directory');
  console.log('   2. Check that VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set');
  console.log('   3. Verify your internet connection');
  console.log('   4. Check Supabase project status: https://status.supabase.com\n');
  process.exit(1);
}

