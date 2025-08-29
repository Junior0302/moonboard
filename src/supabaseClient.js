import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://omejjsdzqtibdkegbrbb.supabase.co"; // ton URL Supabase
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9tZWpqc2R6cXRpYmRrZWdicmJiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NjQyODc3NSwiZXhwIjoyMDcyMDA0Nzc1fQ.QRnQ250VF7gHGTBZ9E3VVVrrbfclP4VUNzirmGCiNOM"; // clé anonyme publique
export const supabase = createClient(supabaseUrl, supabaseKey);
