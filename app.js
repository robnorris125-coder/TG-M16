import {route,listen,rememberRoute} from "./router.js";
import {shell,authShell} from "./components.js";
import {subscribe,getState} from "./store.js";
import {welcome,signInScreen,home,onboarding,choose,solve,opportunities,review,numbers,profile,expertList,expertCase,notifications,plan,progress,assessmentHistory} from "./journeys.js";

let scheduled=false;
function render(){
  if(scheduled) return;
  scheduled=true;
  requestAnimationFrame(()=>{
    scheduled=false;
    let r=route();
    const state=getState();

    // Account/onboarding guard. The public build cannot enter the operating
    // system until there is a signed-in account and onboarding is complete.
    if(!state.account?.signedIn && !["welcome","signin","onboarding"].includes(r.name)){
      location.hash="#/welcome";return;
    }
    if(state.account?.signedIn && !state.onboardingComplete && !["onboarding"].includes(r.name)){
      location.hash="#/onboarding";return;
    }
    if(state.account?.signedIn && state.onboardingComplete && ["welcome","signin","onboarding"].includes(r.name)){
      location.hash="#/home";return;
    }

    rememberRoute();
    let content;
    if(r.name==="welcome") content=welcome();
    else if(r.name==="signin") content=signInScreen();
    else if(r.name==="home") content=home();
    else if(r.name==="onboarding") content=onboarding();
    else if(r.name==="choose") content=choose();
    else if(r.name==="solve") content=solve();
    else if(r.name==="opportunities") content=opportunities();
    else if(r.name==="review") content=review();
    else if(r.name==="numbers") content=numbers();
    else if(r.name==="profile") content=profile();
    else if(r.name==="expert") content=expertList();
    else if(r.name==="expert-case") content=expertCase(decodeURIComponent(r.param));
    else if(r.name==="notifications") content=notifications();
    else if(r.name==="plan") content=plan(decodeURIComponent(r.param||""));
    else if(r.name==="progress") content=progress();
    else if(r.name==="history") content=assessmentHistory(decodeURIComponent(r.param||""));
    document.getElementById("app").replaceChildren(["welcome","signin","onboarding"].includes(r.name)?authShell(content):shell(r.name,content));
  });
}
listen(render);subscribe(render);
if(!location.hash) location.hash=getState().account?.signedIn?(getState().onboardingComplete?"#/home":"#/onboarding"):"#/welcome";
render();
