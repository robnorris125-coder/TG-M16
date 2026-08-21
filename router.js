const routes = new Set([
  "welcome","signin","home","onboarding","choose","solve","opportunities","review","numbers","profile",
  "notifications","expert","expert-case","plan","progress","history"
]);

export function route(){
  const raw = location.hash.replace(/^#\/?/,"") || "home";
  const parts = raw.split("/");
  const name = routes.has(parts[0]) ? parts[0] : "home";
  return {name, param: parts[1] || "", param2: parts[2] || ""};
}

export function go(name,param="",param2=""){
  location.hash = "#/" + name + (param ? "/" + encodeURIComponent(param) : "") + (param2 ? "/" + encodeURIComponent(param2) : "");
}

export function listen(fn){ addEventListener("hashchange",fn); }

const TG_NAV_KEY="tg2_nav_history";

export function rememberRoute(){
  try{
    const current=location.hash||"#/home";
    const history=JSON.parse(sessionStorage.getItem(TG_NAV_KEY)||"[]");
    if(history[history.length-1]!==current){
      history.push(current);
      if(history.length>40) history.shift();
      sessionStorage.setItem(TG_NAV_KEY,JSON.stringify(history));
    }
  }catch{}
}

export function goBack(fallback="home"){
  try{
    const current=location.hash||"#/home";
    const history=JSON.parse(sessionStorage.getItem(TG_NAV_KEY)||"[]");
    while(history.length&&history[history.length-1]===current) history.pop();
    const previous=history.pop();
    sessionStorage.setItem(TG_NAV_KEY,JSON.stringify(history));
    if(previous){ location.hash=previous; return; }
  }catch{}
  go(fallback);
}
