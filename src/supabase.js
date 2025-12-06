import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_KEY;

console.log("SUPABASE_URL =>", supabaseUrl);
console.log("SUPABASE_KEY_PRESENT =>", !!supabaseKey);

export const supabase = createClient(supabaseUrl, supabaseKey);
