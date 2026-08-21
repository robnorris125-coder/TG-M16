import {getState,setState} from "./store.js";
import {backendConfig,isSupabaseConfigured} from "./backend-config.js";

function now(){return new Date().toISOString();}

export function accountMode(){
  return backendConfig().mode;
}

export function currentAccount(){
  return getState().account||{};
}

/*
  TG2 014 intentionally uses a safe local account adapter until the live
  Supabase project details are supplied and tested.

  Passwords are NEVER persisted in local-test mode.
*/
export async function createAccount({name,email,password}){
  const cleanName=String(name||"").trim();
  const cleanEmail=String(email||"").trim().toLowerCase();
  const cleanPassword=String(password||"");
  if(!cleanName) throw new Error("Enter your name.");
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Enter a valid email address.");
  if(cleanPassword.length<8) throw new Error("Use at least 8 characters for your password.");

  if(isSupabaseConfigured()){
    throw new Error("Supabase credentials are detected but live authentication has not been enabled in this test candidate. Keep this build in local test mode until the Supabase connection is explicitly approved and tested.");
  }

  setState({
    account:{
      exists:true,
      signedIn:true,
      name:cleanName,
      email:cleanEmail,
      provider:"local-test",
      createdAt:getState().account?.createdAt||now(),
      lastSignedInAt:now()
    }
  });
  return currentAccount();
}

export async function signIn({email,password}){
  const state=getState(),account=state.account||{};
  const cleanEmail=String(email||"").trim().toLowerCase();
  if(isSupabaseConfigured()){
    throw new Error("Live Supabase authentication is not enabled in TG2 014 test mode.");
  }
  if(!account.exists){
    throw new Error("No test account exists in this browser yet. Choose Create Account first.");
  }
  if(cleanEmail!==String(account.email||"").toLowerCase()){
    throw new Error("That email does not match the test account stored in this browser.");
  }
  if(!String(password||"")) throw new Error("Enter your password.");
  setState({account:{...account,signedIn:true,lastSignedInAt:now()}});
  return currentAccount();
}

export function signOut(){
  const account=getState().account||{};
  setState({account:{...account,signedIn:false}});
}

export function onboardingRequired(){
  const s=getState();
  return Boolean(s.account?.signedIn&&!s.onboardingComplete);
}

export function routeForSession(){
  const s=getState();
  if(!s.account?.signedIn) return "welcome";
  if(!s.onboardingComplete) return "onboarding";
  return "home";
}
