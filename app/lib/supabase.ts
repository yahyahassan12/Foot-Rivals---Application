import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://armdwfnqqeazbtzvcvml.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFybWR3Zm5xcWVhemJ0enZjdm1sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE5OTQxOTEsImV4cCI6MjA3NzU3MDE5MX0.kv8ZVKlY1mgumEkU4Qk99fuOqb8I2t6dLSMD08T6knM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
}); 