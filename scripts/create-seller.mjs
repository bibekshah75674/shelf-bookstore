// Creates (or confirms) a seller account using the Supabase service role.
// Usage: SELLER_EMAIL=you@example.com SELLER_PASSWORD=secret node scripts/create-seller.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.SELLER_EMAIL;
const password = process.env.SELLER_PASSWORD;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}
if (!email || !password) {
  console.error("Missing SELLER_EMAIL or SELLER_PASSWORD");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

const { data, error } = await supabase.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
});

if (error) {
  if (String(error.message).toLowerCase().includes("already")) {
    console.log(`Seller ${email} already exists — nothing to do.`);
    process.exit(0);
  }
  console.error("Failed to create seller:", error.message);
  process.exit(1);
}

console.log(`Created confirmed seller: ${data.user?.email}`);
