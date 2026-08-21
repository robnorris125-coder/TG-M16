/*
  Tennis Growth backend configuration boundary.

  No secrets belong in this file.

  For the current TG2 014 test candidate the app runs in local-test mode.
  When the Supabase project is ready, the deployment can inject:

    window.TG_SUPABASE_CONFIG = {
      url: "https://YOUR_PROJECT.supabase.co",
      publishableKey: "YOUR_PUBLISHABLE_OR_ANON_KEY"
    };

  Never place a Supabase service-role key in browser code.
*/

export function backendConfig(){
  const supplied=globalThis.TG_SUPABASE_CONFIG||{};
  const url=String(supplied.url||"").trim();
  const publishableKey=String(supplied.publishableKey||"").trim();
  return {
    mode:url&&publishableKey?"supabase-ready":"local-test",
    supabase:{url,publishableKey}
  };
}

export function isSupabaseConfigured(){
  return backendConfig().mode==="supabase-ready";
}
