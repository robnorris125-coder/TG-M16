import {ROLES,NAV_ITEMS,BUILD} from "./config.js";
import {getState,setState,initialFor} from "./store.js";
import {go} from "./router.js";
import {currentAccount,signOut,accountMode} from "./account-service.js";

export function el(tag, cls="", html=""){
  const node=document.createElement(tag);
  if(cls) node.className=cls;
  if(html) node.innerHTML=html;
  return node;
}

export function button(label, cls="primary-button", fn=()=>{}){
  const b=el("button",cls);
  b.type="button";
  b.textContent=label;
  b.onclick=fn;
  return b;
}

export function back(fn){ return button("← Back","back-button",fn); }

export function iconSvg(name){
  const paths={
    home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
    solve:'<circle cx="12" cy="12" r="9"/><path d="M9.8 9a2.4 2.4 0 0 1 4.6 1c0 2-2.4 2.2-2.4 4"/><path d="M12 17h.01"/>',
    opportunities:'<circle cx="11" cy="11" r="6"/><path d="m16 16 5 5"/><path d="M8 12l2-2 2 1 3-3"/>',
    review:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    numbers:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/><path d="M3 20h18"/>',
    profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    expert:'<path d="M4 20v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/><circle cx="12" cy="7" r="4"/>',
    plan:'<path d="M6 3h12v18H6z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    progress:'<path d="M3 17l5-5 4 3 7-8"/><path d="M15 7h4v4"/>',
    notification:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>'
  };
  return `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.home}</svg>`;
}

export function navigation(active){
  const nav=el("nav","main-nav");
  nav.setAttribute("aria-label","Primary");
  NAV_ITEMS.forEach(([id,label])=>{
    const b=el("button","nav-button"+(active===id?" is-active":""));
    b.type="button";
    b.innerHTML=`${iconSvg(id)}<span>${label}</span>`;
    b.onclick=()=>{
      if(id==="solve") setState({solve:initialFor("solve")});
      if(id==="opportunities") setState({opportunity:initialFor("opportunity")});
      if(id==="review") setState({review:initialFor("review")});
      if(id==="numbers") setState({numbers:initialFor("numbers")});
      go(id);
    };
    nav.appendChild(b);
  });
  return nav;
}

export function roleSelector(){
  const wrap=el("div","role-selector");
  const label=el("label","","Your role");
  const select=el("select","role-select");
  select.setAttribute("aria-label","Choose your Tennis Growth role");
  Object.values(ROLES).forEach(r=>{
    const o=document.createElement("option");
    o.value=r.id;o.textContent=r.label;o.selected=getState().role===r.id;
    select.appendChild(o);
  });
  select.onchange=e=>{
    const next=e.target.value,current=getState();
    if(next===current.role) return;
    setState({
      role:next,
      help:initialFor("help"),
      solve:initialFor("solve"),
      opportunity:initialFor("opportunity"),
      review:initialFor("review"),
      numbers:initialFor("numbers")
    });
  };
  wrap.append(label,select);
  return wrap;
}

export function bell(){
  const state=getState(), unread=state.notifications.filter(n=>!n.read).length;
  const b=el("button","notification-bell");
  b.type="button";b.innerHTML=iconSvg("notification");
  b.setAttribute("aria-label",unread?`${unread} unread notifications`:"Notifications");
  if(unread){
    const c=el("span","notification-count",String(unread));
    b.appendChild(c);b.classList.add("has-unread");
  }
  b.onclick=()=>go("notifications");
  return b;
}

export function authShell(content){
  const root=el("div","auth-shell");
  const top=el("header","auth-topbar");
  top.innerHTML=`<div class="auth-logo"><span class="auth-logo-mark">TG</span><div><strong>TENNIS GROWTH</strong><small>STRATEGY. PEOPLE. PERFORMANCE.</small></div></div>`;
  const status=el("span","backend-mode-badge",accountMode()==="local-test"?"TEST MODE":"CONNECTED");
  top.appendChild(status);
  const main=el("main","auth-main");main.appendChild(content);
  root.append(top,main,el("div","build-marker","TG2 014 · ONBOARDING"));
  return root;
}

export function shell(active,content){
  const shell=el("div","app-shell");
  const side=el("aside","sidebar");
  side.innerHTML='<div class="v159-logo">TENNIS<br>GROWTH<span>OS</span></div><div class="v159-strap">STRATEGY. PEOPLE. PERFORMANCE.</div>';
  side.appendChild(navigation(active));

  const quick=el("div","secondary-links");
  [["expert","Expert Reviews"],["plan","My Plan"],["progress","My Progress"]].forEach(([id,label])=>{
    const q=el("button","text-button"+(active===id||active==="expert-case"&&id==="expert"?" is-active":""));
    q.innerHTML=`${iconSvg(id)}<span>${label}</span>`;
    q.onclick=()=>go(id);
    quick.appendChild(q);
  });
  side.appendChild(quick);

  const foot=el("div","sidebar-footer");
  const account=currentAccount();
  if(account?.signedIn){
    const accountBox=el("div","sidebar-account");
    accountBox.innerHTML=`<strong>${account.name||"Tennis Growth user"}</strong><span>${account.email||""}</span>`;
    accountBox.appendChild(button("Sign out","sidebar-signout",()=>{signOut();go("welcome");}));
    foot.appendChild(accountBox);
  }
  foot.append(el("small","",BUILD));
  side.appendChild(foot);

  const main=el("main","main-content");main.appendChild(content);
  shell.append(side,main);
  const mobile=el("nav","mobile-nav");
  [["home","Home"],["solve","Solve"],["opportunities","Grow"],["review","Review"],["numbers","Numbers"]].forEach(([id,label])=>{
    const b=el("button",active===id?"is-active":"");
    b.innerHTML=`${iconSvg(id)}<span>${label}</span>`;
    b.onclick=()=>{
      if(id==="solve") setState({solve:initialFor("solve")});
      if(id==="opportunities") setState({opportunity:initialFor("opportunity")});
      if(id==="review") setState({review:initialFor("review")});
      if(id==="numbers") setState({numbers:initialFor("numbers")});
      go(id);
    };
    mobile.appendChild(b);
  });
  shell.appendChild(mobile);
  shell.appendChild(el("div","build-marker","TG2 014 · ONBOARDING"));
  return shell;
}

export function hero(title,copy,image,eyebrow="",withBell=false){
  const h=el("section","hero");
  h.style.backgroundImage=`linear-gradient(90deg,rgba(4,20,16,.94),rgba(4,20,16,.38)),url("${image}")`;
  const c=el("div","hero-copy",`${eyebrow?`<p class="eyebrow">${eyebrow}</p>`:""}<h1>${title}</h1><p>${copy}</p>`);
  h.appendChild(c);
  if(withBell){const w=el("div","home-bell");w.appendChild(bell());h.appendChild(w);}
  return h;
}

export function field(labelText,value="",type="textarea"){
  const label=el("label","field-group");
  label.appendChild(el("span","",labelText));
  const input=document.createElement(type==="input"?"input":"textarea");
  input.value=value||"";
  input.setAttribute("aria-label",labelText);
  label.appendChild(input);
  return {wrap:label,input};
}

export function spokenNumberToValue(text){
  if(!text) return "";
  let t=String(text).toLowerCase().trim()
    .replace(/£/g," pounds ").replace(/,/g,"")
    .replace(/\bper cent\b/g," percent").replace(/\bpercentage\b/g," percent")
    .replace(/\bgrand\b/g," thousand").replace(/-/g," ").replace(/\band\b/g," ")
    .replace(/\s+/g," ").trim();
  const direct=t.match(/[-+]?\d+(?:\.\d+)?/);
  if(direct) return direct[0];
  const ones={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19};
  const tens={twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
  let total=0,current=0,found=false;
  for(const w of t.split(" ")){
    if(w in ones){current+=ones[w];found=true}
    else if(w in tens){current+=tens[w];found=true}
    else if(w==="hundred"){current=(current||1)*100;found=true}
    else if(w==="thousand"){total+=(current||1)*1000;current=0;found=true}
  }
  return found?String(total+current):"";
}

export function micButton(target){
  const supported="webkitSpeechRecognition" in window || "SpeechRecognition" in window;
  const wrap=el("div","input-mode-row");
  const typeBtn=button("⌨ Type","input-mode-button is-active");
  const speakBtn=button("🎙 Speak","input-mode-button");
  const status=el("div","voice-status");

  let active=false;
  let stopping=false;
  let recognition=null;
  let prefix="";
  let suffix="";
  let capturedFinal="";
  let currentInterim="";

  const isNumber=target.tagName==="INPUT"&&target.type==="number";

  const setTypeMode=()=>{
    typeBtn.classList.add("is-active");
    speakBtn.classList.remove("is-active","live");
    speakBtn.textContent="🎙 Speak";
  };

  const setSpeakMode=()=>{
    speakBtn.classList.add("is-active","live");
    typeBtn.classList.remove("is-active");
    speakBtn.textContent="■ Stop speaking";
  };

  const updateTarget=()=>{
    const spoken=(capturedFinal+" "+currentInterim).trim();

    if(isNumber){
      const parsed=spokenNumberToValue(spoken);
      if(parsed!=="") target.value=parsed;
    }else{
      const beforeSpace=prefix && spoken && !/\s$/.test(prefix) ? " " : "";
      const afterSpace=spoken && suffix && !/^\s/.test(suffix) ? " " : "";
      target.value=prefix+beforeSpace+spoken+afterSpace+suffix;
      const caret=(prefix+beforeSpace+spoken).length;
      try{target.setSelectionRange(caret,caret);}catch{}
    }

    target.dispatchEvent(new Event("input",{bubbles:true}));
  };

  const finishSession=()=>{
    active=false;
    stopping=false;
    recognition=null;
    currentInterim="";
    updateTarget();
    setTypeMode();
    status.textContent=target.value.trim()
      ? "Captured. Edit any word or press Speak again."
      : "Nothing was captured. Type your answer or try Speak again.";
  };

  const stopSpeechForEditing=()=>{
    if(!active) return;
    stopping=true;
    try{recognition?.stop();}catch{finishSession();}
    setTypeMode();
    status.textContent="Voice input stopped so you can edit the text.";
  };

  const startRecognizer=()=>{
    if(!active) return;

    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const r=new SR();
    recognition=r;
    r.lang="en-GB";
    r.continuous=true;
    r.interimResults=true;
    r.maxAlternatives=1;

    r.onstart=()=>{
      if(!active) return;
      setSpeakMode();
      status.textContent="Listening. Press Stop speaking when finished.";
    };

    r.onresult=e=>{
      currentInterim="";
      for(let i=e.resultIndex;i<e.results.length;i++){
        const transcript=e.results[i][0].transcript.trim();
        if(e.results[i].isFinal){
          capturedFinal+=(capturedFinal?" ":"")+transcript;
        }else{
          currentInterim+=(currentInterim?" ":"")+transcript;
        }
      }
      updateTarget();
    };

    r.onerror=e=>{
      if(e.error==="not-allowed"||e.error==="service-not-allowed"){
        active=false;
        stopping=true;
        setTypeMode();
        status.textContent="Microphone permission is blocked. Type your answer instead.";
      }else if(e.error==="no-speech"){
        status.textContent="Still listening. Speak when ready or press Stop speaking.";
      }else if(active&&!stopping){
        status.textContent="Voice input paused. Reconnecting…";
      }
    };

    r.onend=()=>{
      if(stopping||!active){
        finishSession();
        return;
      }
      setTimeout(()=>{
        if(active&&!stopping) startRecognizer();
      },80);
    };

    try{
      r.start();
    }catch{
      if(active&&!stopping) setTimeout(()=>startRecognizer(),150);
      else finishSession();
    }
  };

  const beginSpeech=()=>{
    if(!supported){
      status.textContent="Microphone unavailable here. Type your answer instead.";
      return;
    }

    const start=typeof target.selectionStart==="number"?target.selectionStart:target.value.length;
    const end=typeof target.selectionEnd==="number"?target.selectionEnd:start;

    prefix=target.value.slice(0,start);
    suffix=target.value.slice(end);
    capturedFinal="";
    currentInterim="";
    active=true;
    stopping=false;

    setSpeakMode();
    status.textContent="Starting microphone…";
    startRecognizer();
  };

  typeBtn.onclick=()=>{
    stopSpeechForEditing();
    setTypeMode();
    target.focus();
  };

  speakBtn.onclick=()=>{
    if(active){
      stopping=true;
      status.textContent="Stopping…";
      try{recognition?.stop();}catch{finishSession();}
      return;
    }
    beginSpeech();
  };

  // Manual editing always takes control.
  // Clicking, tapping or typing into the answer stops speech capture first.
  ["pointerdown","mousedown","touchstart","keydown"].forEach(eventName=>{
    target.addEventListener(eventName,()=>{
      if(active) stopSpeechForEditing();
    });
  });

  target.addEventListener("focus",()=>{
    if(!active) setTypeMode();
  });

  wrap.append(typeBtn,speakBtn,status);
  return wrap;
}

export function answerStep({
  eyebrow="",
  question,
  value="",
  type="textarea",
  help="",
  previous=null,
  continueLabel="Continue",
  onContinue,
  allowEmpty=false
}){
  const box=el("div","form-panel standard-answer");
  if(eyebrow) box.appendChild(el("p","eyebrow",eyebrow));
  box.appendChild(el("h2","answer-question",question));
  if(help) box.appendChild(el("p","section-intro",help));
  box.appendChild(el("div","answer-method","Choose Type or Speak."));

  const f=field(question,value,type);
  f.wrap.querySelector("span").classList.add("sr-only");
  if(type==="input"){f.input.type="number";f.input.min="0";f.input.step="0.01";}
  box.appendChild(f.wrap);
  box.appendChild(micButton(f.input));

  const controls=el("div","input-controls");
  if(previous) controls.appendChild(button("Previous","secondary-button",previous));
  controls.appendChild(button(continueLabel,"primary-button",()=>{
    const val=f.input.value.trim();
    if(!allowEmpty&&!val){f.input.focus();return;}
    onContinue(val,f.input);
  }));
  box.appendChild(controls);
  return {box,input:f.input};
}

export function editSummaryRow(label,value,onEdit){
  const row=el("div","editable-summary-row");
  row.innerHTML=`<div><span>${label}</span><strong>${String(value??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}</strong></div>`;
  row.appendChild(button("Edit","secondary-button compact-button",onEdit));
  return row;
}
