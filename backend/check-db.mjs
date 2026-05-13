import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://oekklkksfxovrhbqbamv.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9la2tsa2tzZnhvdnJoYnFiYW12Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MzU5ODkwMCwiZXhwIjoyMDg5MTc0OTAwfQ.FJb1s_w0-Y1SX4IIHi-8ttiLLHe0mHJUFxDCpcCxAIY";
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDb() {
  console.log("Checking Regions...");
  const { data: regions, error: rError } = await supabase.from("region").select("*");
  if (rError) console.error("Region Error:", rError);
  else console.log("Regions found:", regions.length, regions.map(r => r.name));

  console.log("Checking Currencies...");
  const { data: currencies, error: cError } = await supabase.from("currency").select("*");
  if (cError) console.error("Currency Error:", cError);
  else console.log("Currencies found:", currencies.length);
}

checkDb();
