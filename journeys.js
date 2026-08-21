import {ROLES,HELP_QUESTIONS,helpRecommendation,V161_OPPORTUNITY_CARDS,PROFILE_SECTIONS,SUGGESTED_ACTIONS,HOME_CARD_IMAGES,HERO_IMAGES,HOME_JOURNEY_COPY,JOURNEY_EXPLANATIONS,NUMBER_QUICK_FIELDS,NUMBER_ADVANCED_FIELDS,JOURNEY_DISTINCTION,PROFILE_SECTION_LABELS,EXPERT_REVIEW_SLA_HOURS,REVIEW_CATEGORIES,WORKING_WEEKS_DEFAULT,ACTION_LIBRARY,OPPORTUNITY_CARD_IMAGES,NUMBER_SIMPLE_INPUTS} from "./config.js";
import {OPPORTUNITY_AREAS,REVIEW_FRAMEWORKS,classifySolve,classifyOpportunity,reviewAssessment,opportunityQuestions,inferOpportunityThemes} from "./intelligence.js";
import {getState,setState,setNested,resetJourney,archiveAssessment,initialFor} from "./store.js";
import {go,goBack} from "./router.js";
import {el,button,back,hero,field,micButton,roleSelector,bell,iconSvg,answerStep,editSummaryRow} from "./components.js";
import {createAccount,signIn,currentAccount,accountMode} from "./account-service.js";
import {createExpertCase,addPlanAction,addCaseUpdate,EXPERT_STATUSES,updatePlanAction} from "./expert.js";

function page(){ return el("section","page"); }
function panel(cls="panel"){ return el("div",cls); }
function role(){ return ROLES[getState().role]; }

function journeyIntro(key){
  const info=JOURNEY_EXPLANATIONS[getState().role][key];
  const box=el("div","journey-purpose");
  const distinction=key==="opportunities"?JOURNEY_DISTINCTION.opportunities:key==="review"?JOURNEY_DISTINCTION.review:"";
  box.innerHTML=`
    ${distinction?`<div class="purpose-distinction"><strong>${esc(distinction)}</strong></div>`:""}
    <div class="purpose-block"><span>What this is</span><strong>${esc(info.what)}</strong></div>
    <div class="purpose-block"><span>Use it when</span><strong>${esc(info.when)}</strong></div>`;
  return box;
}

function esc(value){ return String(value??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }

function themeFromText(text=""){
  const t=String(text).toLowerCase();
  if(/capacity|hours|court|utilis/.test(t)) return "capacity";
  if(/retention|customer|member|player/.test(t)) return "retention";
  if(/price|income|revenue|profit|value/.test(t)) return "pricing";
  if(/team|coach|staff/.test(t)) return "team";
  return "general";
}
function curatedAction(roleId,theme,fallback){
  const lib=ACTION_LIBRARY[roleId]||{},list=lib[theme]||lib.general||[];
  return list[0]||fallback;
}

function statusClass(label=""){
  if(label==="Action Required") return "tone-red";
  if(label==="In Progress") return "tone-amber";
  if(label==="Completed") return "tone-green";
  return "tone-neutral";
}

function journeySnapshot(key){
  const state=getState();
  return key==="opportunity"?state.opportunity:state[key];
}

function finishJourney(key,historyType=key){
  const current=journeySnapshot(key);
  if(current) archiveAssessment(historyType,current);
  setState({
    [key]:initialFor(key),
    settings:{...getState().settings,homeMessage:"Assessment completed and saved."}
  });
  go("home");
}

function inProgressJourney(state){
  if(state.solve?.step>0&&state.solve?.step<5) return ["solve","Solve a Problem",`Step ${state.solve.step+1} of 5`];
  if(state.opportunity?.area&&state.opportunity?.step<5) return ["opportunities","Find Opportunities",state.opportunity.areaLabel||"Opportunity assessment"];
  if(state.review?.mode&&(state.review.step>0||state.review.area)) return ["review","Review My Business",state.review.area||"Review in progress"];
  if(state.numbers?.primary&&!state.numbers?.showResults) return ["numbers","Understand My Numbers","Numbers assessment in progress"];
  return null;
}

function profileContextBanner(){
  const state=getState(),p=state.profile||{};
  const items=[];
  if(p.businessName) items.push(["Business / programme",p.businessName]);
  if(p.customers) items.push([state.role==="committee"?"Members / participants":"Customers / players",p.customers]);
  if(p.weeklyHours) items.push(["Weekly hours",p.weeklyHours]);
  if(p.priority) items.push(["Current priority",p.priority]);
  if(!items.length) return null;

  const box=el("details","profile-context-banner");
  box.innerHTML=`<summary><span>Using your saved Business Profile</span><strong>${items.length} known ${items.length===1?"detail":"details"}</strong></summary>
    <div class="profile-context-grid">${items.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join("")}</div>
    <p>Tennis Growth will use this context where it is relevant so you do not have to repeat yourself.</p>`;
  return box;
}


function bandCard(rec){
  const box=el("div",`decision-card band-${rec.band}`);
  const route=rec.band==="red"?"Expert Review recommended":rec.band==="amber"?"More information would strengthen the decision":"Enough context to decide the next route";
  box.innerHTML=`<div class="decision-band">${esc(rec.label)}</div>
    <h2>${esc(rec.title)}</h2>
    <p>${esc(rec.why)}</p>
    <div class="next-action"><strong>Recommended route</strong><span>${esc(route)}</span></div>`;
  return box;
}

export function home(){
  const p=page(), state=getState(), r=role(), images=HOME_CARD_IMAGES[state.role], heroImage=HERO_IMAGES[state.role] || r.image;
  const unread=state.notifications.filter(n=>!n.read).length;
  const activeCases=state.expertCases.filter(c=>!["Completed","Closed","Response Available"].includes(c.status)).length;
  const activeActions=state.plan.filter(a=>a.status==="To Do"||a.status==="In Progress").length;
  const completedActions=state.plan.filter(a=>a.status==="Completed").length;
  const progressReviews=state.progress.filter(x=>String(x.outcome||"").trim()||String(x.lesson||"").trim()||String(x.nextStep||"").trim()).length;
  const actualNew=!state.onboardingComplete && !state.profile.businessName && state.plan.length===0 && state.expertCases.length===0 && state.progress.length===0;
  const isNewUser=state.settings.testPersona==="new"?true:state.settings.testPersona==="returning"?false:actualNew;
  const continuing=inProgressJourney(state);

  const top=el("div","home-topbar");
  const roleBlock=el("div","home-role-block");
  roleBlock.innerHTML=`<span class="home-role-label">Your role</span>`;
  const selector=roleSelector();
  selector.classList.add("home-role-selector");
  roleBlock.appendChild(selector);
  const tools=el("div","home-tools");
  
  tools.appendChild(bell());
  const profileBtn=el("button","home-profile-button");
  profileBtn.innerHTML=`${iconSvg("profile")}<span>Profile</span>`;
  profileBtn.onclick=()=>go("profile");
  tools.appendChild(profileBtn);
  const testSelect=document.createElement("select");
  testSelect.className="test-persona-select";
  testSelect.setAttribute("aria-label","Test user view");
  [["actual","TEST: Actual"],["new","TEST: New user"],["returning","TEST: Returning user"]].forEach(([v,l])=>{
    const o=document.createElement("option");o.value=v;o.textContent=l;o.selected=(state.settings.testPersona||"actual")===v;testSelect.appendChild(o);
  });
  testSelect.onchange=e=>setState({settings:{...getState().settings,testPersona:e.target.value}});
  tools.appendChild(testSelect);
  top.append(roleBlock,tools);
  p.appendChild(top);

  if(state.settings.homeMessage){
    p.appendChild(el("div","home-flash",`✓ ${esc(state.settings.homeMessage)}`));
    setTimeout(()=>{
      if(getState().settings.homeMessage) setState({settings:{...getState().settings,homeMessage:""}});
    },2500);
  }

  const welcome=el("section","home-hero");
  welcome.style.backgroundImage=`linear-gradient(90deg,rgba(6,21,34,.95) 0%,rgba(6,21,34,.72) 44%,rgba(6,21,34,.10) 78%),url("${heroImage}")`;
  welcome.innerHTML=`<div class="home-hero-copy"><p class="eyebrow">${esc(r.label)}</p><h1>${isNewUser?"Start with what matters most":"Welcome back"}</h1><p>${isNewUser?"You do not need to know which Tennis Growth journey to choose. If you are unsure, start with Help Me Choose.":"Continue your current work or choose the area that matters most today."}</p><div class="hero-rule"></div></div>`;
  p.appendChild(welcome);

  const guide=el("section","start-guidance"+(isNewUser?" is-primary":""));
  guide.innerHTML=`
    <div class="choose-icon">${iconSvg("opportunities")}</div>
    <div class="choose-copy">
      <p class="eyebrow">${isNewUser?"Recommended starting point":"Not sure where to start?"}</p>
      <h2>Not sure where to start?</h2>
      <p>Answer 3 quick questions and Tennis Growth will point you to the right journey.</p>
    </div>`;
  if(isNewUser){
    const guideActions=el("div","guide-actions");
    guideActions.append(
      button("Help Me Choose →","primary-button",()=>go("choose")),
      button("Set up my profile","neutral-button",()=>go("onboarding"))
    );
    guide.appendChild(guideActions);
  }else{
    guide.appendChild(button("Help Me Choose →","outline-lime-button",()=>go("choose")));
  }
  p.appendChild(guide);

  if(!isNewUser&&continuing){
    const [continueRoute,continueTitle,continueDetail]=continuing;
    const continueCard=el("section","continue-card");
    continueCard.innerHTML=`<div><p class="eyebrow">Continue where you left off</p><h2>${esc(continueTitle)}</h2><p>${esc(continueDetail)}</p></div>`;
    continueCard.appendChild(button("Continue →","primary-button",()=>go(continueRoute)));
    p.appendChild(continueCard);
  }

  const primaryHeading=el("div","home-section-heading","<h2>Or choose what you want to work on</h2><p>Four clear ways to move your tennis business, programme or club forward.</p>");
  p.appendChild(primaryHeading);

  const grid=el("div","journey-grid home-primary-grid");
  const homeCopy=HOME_JOURNEY_COPY[state.role];
  [
    ["solve","solve","Solve a Problem",homeCopy.solve],
    ["opportunities","opportunities","Find Opportunities",homeCopy.opportunities],
    ["review","review","Review My Business",homeCopy.review],
    ["numbers","numbers","Understand My Numbers",homeCopy.numbers]
  ].forEach(([route,key,title,copy])=>{
    const c=el("button","journey-card visual-card");
    c.type="button";
    c.setAttribute("aria-label",`${title}. ${copy} Start`);
    c.innerHTML=`
      <div class="journey-photo-wrap"><img src="${images[key]}" alt="" class="journey-photo" loading="lazy" decoding="async"></div>
      <div class="journey-card-body">
        <div class="journey-title-row">${iconSvg(key)}<h2>${title}</h2></div>
        <p>${copy}</p>
        <strong class="journey-start" aria-hidden="true">Start <span aria-hidden="true">→</span></strong>
      </div>`;
    c.onclick=()=>{
      if(route==="solve") setState({solve:initialFor("solve")});
      if(route==="opportunities") setState({opportunity:initialFor("opportunity")});
      if(route==="review") setState({review:initialFor("review")});
      if(route==="numbers") setState({numbers:initialFor("numbers")});
      go(route);
    };
    grid.appendChild(c);
  });
  p.appendChild(grid);

  const sectionTitle=el("div","home-section-heading your-growth-heading","<h2>Your Tennis Growth</h2><p>Your current work and follow-up in one place.</p>");
  p.appendChild(sectionTitle);

  const workspace=el("div","workspace-grid compact-workspace");
  const cards=[
    ["expert","Expert Reviews",activeCases?`${activeCases} active ${activeCases===1?"review":"reviews"}`:"No active reviews",unread?`${unread} unread ${unread===1?"notification":"notifications"}`:"View review cases","View my cases"],
    ["plan","My Plan",activeActions?`${activeActions} active ${activeActions===1?"action":"actions"}`:"No active actions",completedActions?`${completedActions} completed`:"Add your next action","Open my plan"],
    ["progress","My Progress",progressReviews?`${progressReviews} ${progressReviews===1?"review":"reviews"} recorded`:"No progress reviews yet",completedActions?`${completedActions} completed ${completedActions===1?"action":"actions"}`:"Complete an action to start tracking","View my progress"]
  ];
  cards.forEach(([rte,title,status,detail,cta])=>{
    const w=el("button","workspace-card status-workspace-card");
    w.innerHTML=`
      <div class="workspace-title-row">${iconSvg(rte)}<h3>${title}</h3></div>
      <strong class="workspace-status">${esc(status)}</strong>
      <p>${esc(detail)}</p>
      <span>${cta} →</span>`;
    w.onclick=()=>go(rte);
    workspace.appendChild(w);
  });
  p.appendChild(workspace);
  return p;
}

export function choose(){
  const s=getState(),h=s.help,p=page();p.classList.add("narrow-page");
  if(h.step>=3){
    p.appendChild(back(()=>setNested("help",{step:2})));
    const [rte,label,reason]=helpRecommendation(h.answers);
    const key=rte==="opportunities"?"opportunity":rte;
    const current=getState()[key];
    const hasExisting=key==="solve"
      ? Boolean(current.problem||current.step)
      : key==="opportunity"
        ? Boolean(current.area||current.current||current.step)
        : key==="review"
          ? Boolean(current.area||current.concern||current.step)
          : Boolean(current.primary||current.rate||current.capacity);

    const box=panel("result-panel");
    box.innerHTML=`<p class="eyebrow">Best place to start</p><h1>${label}</h1><p>${reason}</p><div class="recommendation-reason">This recommendation is based on all three answers you gave.</div>`;

    const actions=el("div","action-row choice-actions");
    actions.appendChild(button(`Start a new ${label} assessment`,"primary-button",()=>{
      if(hasExisting) archiveAssessment(rte,current);
      setState({[key]:initialFor(key)});
      go(rte);
    }));

    if(hasExisting){
      actions.appendChild(button("Resume current assessment","secondary-button",()=>go(rte)));
      actions.appendChild(button("View previous assessments","secondary-button",()=>go("history",rte)));
    }
    box.appendChild(actions);
    p.appendChild(box);
    return p;
  }

  p.appendChild(back(()=>h.step?setNested("help",{step:h.step-1}):go("home")));
  const q=HELP_QUESTIONS[h.step],box=panel("question-panel");
  box.innerHTML=`<p class="eyebrow">Question ${h.step+1} of 3</p><h1>${q.title}</h1>`;
  let options=q.options;
  if(q.id==="area") options=role().reviewAreas.map((x,i)=>["a"+i,x]);
  const list=el("div","option-list");
  options.forEach(([value,label])=>list.appendChild(button(label,"option-button",()=>{
    setNested("help",{answers:{...getState().help.answers,[q.id]:value},step:h.step+1});
  })));
  box.appendChild(list);p.appendChild(box);return p;
}

function textJourneyHeader(p,title,copy,img){
  p.appendChild(back(()=>goBack("home")));
  p.appendChild(hero(title,copy,img,role().label,false));
}

export function solve(){
  const s=getState().solve;
  if(s.step>=5) return solveSummary();
  const p=page();
  textJourneyHeader(p,"Solve a Problem","Work through one current challenge, one question at a time.",role().image);
  p.appendChild(journeyIntro("solve"));
  const profileContext=profileContextBanner(); if(profileContext) p.appendChild(profileContext);

  const labels=[
    ["problem","What is happening?"],
    ["desired","What would you like to happen instead?"],
    ["context","What important background should we know?"],
    ["constraints","What is making this difficult to change?"],
    ["timing","Is there a deadline or timing issue that matters?"]
  ];
  const current=Math.min(s.step,4),[key,question]=labels[current],editing=Boolean(s.editReturn);
  const step=answerStep({
    eyebrow:`Step ${current+1} of 5`,
    question,
    value:s[key],
    help:"Give the useful information. Choose Type or Speak.",
    previous:editing?()=>setNested("solve",{step:5,editReturn:false}):current>0?()=>setNested("solve",{step:current-1}):null,
    continueLabel:editing?"Save changes":current===4?"Review my answers":"Continue",
    onContinue:val=>{
      if(editing) setNested("solve",{[key]:val,step:5,editReturn:false});
      else setNested("solve",{[key]:val,step:current===4?5:current+1});
    }
  });
  p.appendChild(step.box);
  return p;
}

function solveSummary(){
  const s=getState().solve,p=page();
  p.appendChild(back(()=>setNested("solve",{step:4})));

  const result=panel("result-panel insight-result");
  result.innerHTML=`<p class="eyebrow">Your problem</p><h1>${esc(s.problem||"Problem summary")}</h1>
    <p class="result-lead">Check the key points. Editing one answer returns you directly to this summary.</p>`;
  const cards=el("div","summary-insight-grid");
  [
    ["What you want instead",s.desired,1],
    ["Important background",s.context,2],
    ["What is making it difficult",s.constraints,3],
    ["Timing",s.timing,4]
  ].forEach(([label,value,step])=>{
    const card=el("div","summary-insight-card",`<span>${label}</span><strong>${esc(value)}</strong>`);
    card.appendChild(button("Edit","secondary-button compact-button",()=>setNested("solve",{step,editReturn:true})));
    cards.appendChild(card);
  });
  result.appendChild(cards);p.appendChild(result);

  const rec=classifySolve(s,getState().role);
  const assessment=panel(`assessment-panel band-${rec.band}`);
  assessment.innerHTML=`<p class="eyebrow">Our assessment</p>
    <h2>${rec.band==="red"?"Expert judgement is recommended":rec.band==="amber"?"A little more clarity would strengthen the review":"Your problem is defined clearly enough for an expert to review."}</h2>
    <p>${rec.band==="green"?"Rather than pretending there is one automatic answer, Tennis Growth has structured the issue and preserved the context so an expert can focus on the decision that matters.":esc(rec.why)}</p>`;
  p.appendChild(assessment);

  const actions=el("div","action-row journey-end-actions");
  actions.append(
    button("Request Expert Review","primary-button",()=>{
      const c=createExpertCase("Solve a Problem",s.problem,{...s,recommendation:rec});
      archiveAssessment("solve",s);
      setState({solve:initialFor("solve")});
      go("expert-case",c.id);
    }),
    button("Finish and return Home","neutral-button",()=>finishJourney("solve","solve"))
  );
  p.appendChild(actions);
  return p;
}

export function opportunities(){
  const state=getState(),s=state.opportunity,p=page();
  textJourneyHeader(p,"Find Opportunities","Discover future growth opportunities you may not be fully using yet.","opportunity.jpg");
  p.appendChild(journeyIntro("opportunities"));
  const profileContext=profileContextBanner(); if(profileContext) p.appendChild(profileContext);

  if(!s.area){
    const discovered=inferOpportunityThemes(state);
    if(discovered.length){
      const insight=panel("result-panel");
      insight.innerHTML="<p class='eyebrow'>Opportunities Tennis Growth can already see</p><h2>Based on information you have already provided</h2><p class='section-intro'>These are starting points, not assumptions. Choose one or explore another area below.</p>";
      const found=el("div","discovered-opportunity-grid");
      discovered.forEach(d=>{
        const c=el("button","discovered-opportunity",`<strong>${esc(d.title)}</strong><p>${esc(d.why)}</p><small>${esc(d.impact)}</small><span>Explore →</span>`);
        c.onclick=()=>setNested("opportunity",{area:`discovered-${d.id}`,areaLabel:d.title,step:0,current:d.why,completionChoice:"",lastPlanId:""});
        found.appendChild(c);
      });
      insight.appendChild(found);p.appendChild(insight);
    }
    const box=panel("form-panel");
    box.innerHTML="<p class='eyebrow'>Explore another area</p><h2>Where else do you want to look for improvement?</h2>";
    const cards=el("div","opportunity-visual-grid");
    const opportunityImages=OPPORTUNITY_CARD_IMAGES[state.role]||[];
    V161_OPPORTUNITY_CARDS[state.role].forEach((card,index)=>{
      const img=opportunityImages[index%Math.max(1,opportunityImages.length)]||HOME_CARD_IMAGES[state.role].opportunities;
      const c=el("button","opportunity-visual-card");
      c.innerHTML=`<img src="${img}" alt="" loading="lazy" decoding="async">
        <div class="opportunity-card-copy"><h3>${esc(card.title)}</h3><p>${esc(card.desc)}</p><span>Explore this opportunity →</span></div>`;
      c.onclick=()=>setNested("opportunity",{area:card.id,areaLabel:card.title,step:0,completionChoice:"",lastPlanId:""});
      cards.appendChild(c);
    });
    box.appendChild(cards);p.appendChild(box);return p;
  }

  const chosen=el("div","chosen-context");
  chosen.innerHTML=`<div><span>Your chosen opportunity</span><strong>${esc(s.areaLabel)}</strong></div>`;
  chosen.appendChild(button("Change opportunity","secondary-button",()=>setNested("opportunity",{area:"",areaLabel:"",step:0})));
  p.appendChild(chosen);

  if(state.role==="independent_coach"&&s.area==="coach-growth") return coachingGrowthAssessment(true);
  if(s.step>=5) return opportunitySummary(true);

  const questions=opportunityQuestions(),[key,question]=questions[s.step];
  const step=answerStep({
    eyebrow:`Step ${s.step+1} of 5`,
    question,
    value:s[key],
    help:"Choose Type or Speak.",
    previous:s.step>0?()=>setNested("opportunity",{step:s.step-1}):()=>setNested("opportunity",{area:"",areaLabel:"",step:0}),
    continueLabel:s.step===4?"Review opportunity":"Continue",
    onContinue:val=>setNested("opportunity",{[key]:val,step:s.step+1})
  });
  p.appendChild(step.box);
  return p;
}

function coachingGrowthAssessment(fromContext=false){
  const state=getState(),s=state.opportunity,a=s.assessment||{},p=page();
  if(!fromContext) p.appendChild(back(()=>setNested("opportunity",{area:"",areaLabel:"",step:0})));
  p.appendChild(hero("Coaching Business Growth Assessment","Measure the gap between where your coaching business is now and where you want it to be using your own hours, customers, retention and programme capacity.","opportunity.jpg",role().label,false));
  const box=panel("form-panel");
  const defs=[
    ["weeklyHours","Current weekly coaching hours","Your average total coaching hours in a normal week."],
    ["targetHours","Target weekly coaching hours","The weekly coaching hours you would ideally like to reach."],
    ["active","Active customers","Individual customers currently buying or attending your coaching."],
    ["inactive","Inactive / previous contacts","Former customers or previous enquiries you could potentially contact again."],
    ["retention","Retention %","The percentage of customers continuing from one relevant programme period to the next."],
    ["capacity","Weekly programme spaces available","Total realistic customer places available across group coaching in a normal week."],
    ["filled","Weekly programme spaces filled","How many available weekly places are currently occupied."],
    ["privateClients","Private lesson clients","Customers currently taking individual lessons with you."],
    ["groupClients","Group coaching clients","Individual customers currently attending group coaching."]
  ];
  const refs={};
  defs.forEach(([key,labelText,help])=>{
    const f=field(labelText,a[key],"input");f.input.type="number";f.input.min="0";f.input.step="0.01";refs[key]=f.input;
    const helpEl=el("div","field-help",help);f.wrap.insertBefore(helpEl,f.input);f.wrap.appendChild(micButton(f.input));box.appendChild(f.wrap);
  });
  const status=el("p","save-status");
  box.appendChild(button("Run assessment","primary-button",()=>{
    const data={};Object.entries(refs).forEach(([k,i])=>data[k]=i.value);
    if(!data.weeklyHours||!data.targetHours||!data.capacity||!data.filled){status.textContent="Add current hours, target hours, programme capacity and filled spaces to run the assessment.";return;}
    setNested("opportunity",{assessment:data,step:6});
  }),status);
  p.appendChild(box);

  if(s.step>=6){
    const d=getState().opportunity.assessment;
    const weekly=Number(d.weeklyHours),target=Number(d.targetHours),active=Number(d.active||0),inactive=Number(d.inactive||0),ret=Number(d.retention||0),cap=Number(d.capacity),filled=Number(d.filled);
    const hoursGap=Math.max(0,target-weekly), util=cap?filled/cap*100:0, spare=Math.max(0,cap-filled);
    const result=panel("result-panel");
    result.innerHTML=`<p class="eyebrow">Your opportunity</p><h1>${hoursGap.toFixed(1)} coaching hours between current and target</h1>
      <div class="assessment-metrics">
        <div><span>Current hours</span><strong>${weekly.toFixed(1)}h</strong></div>
        <div><span>Target hours</span><strong>${target.toFixed(1)}h</strong></div>
        <div><span>Programme utilisation</span><strong>${util.toFixed(1)}%</strong></div>
        <div><span>Unused weekly spaces</span><strong>${spare.toFixed(0)}</strong></div>
        <div><span>Active customers</span><strong>${active||"—"}</strong></div>
        <div><span>Inactive contacts</span><strong>${inactive||"—"}</strong></div>
        <div><span>Retention</span><strong>${ret?ret.toFixed(1)+"%":"—"}</strong></div>
      </div>
      <p class="source-note">Calculated only from the figures you supplied. Tennis Growth has not assumed a market conversion rate or industry benchmark.</p>`;
    p.appendChild(result);
    const rec=classifyOpportunity({current:`${weekly} hours`,desired:`${target} hours`,gap:`${hoursGap} hours`,timing:"User-defined",constraints:`Programme utilisation ${util.toFixed(1)}%`},state.role,s.areaLabel);
    p.appendChild(bandCard(rec));
    const row=el("div","action-row");
    row.append(
      button("Track this capacity opportunity","secondary-button",()=>{const item=addPlanAction(`Fill ${hoursGap.toFixed(1)} coaching-hour gap`,`Current: ${weekly.toFixed(1)}h. Target: ${target.toFixed(1)}h.`,"Coaching Business Growth","Additional paid coaching hours filled");go("plan",item.id);}),
      button("Request Expert Review","secondary-button",()=>{
        const c=createExpertCase("Find Opportunities","Coaching Business Growth",{assessment:d,recommendation:rec});
        archiveAssessment("opportunities",getState().opportunity);
        setState({opportunity:initialFor("opportunity")});
        go("expert-case",c.id);
      }),
      button("Finish opportunity","neutral-button",()=>finishJourney("opportunity","opportunities"))
    );p.appendChild(row);
  }
  return p;
}

function opportunitySummary(fromContext=false){
  const s=getState().opportunity,p=page();
  if(!fromContext) p.appendChild(back(()=>setNested("opportunity",{step:4})));

  if(s.completionChoice==="plan"&&s.lastPlanId){
    const done=panel("confirmation-panel");
    done.innerHTML=`<div class="confirmation-icon">✓</div><p class="eyebrow">Added to My Plan</p><h1>Your opportunity action has been added.</h1><p>You can now view it in the correct plan section or return Home.</p>`;
    const row=el("div","action-row");
    row.append(
      button("View My Plan","primary-button",()=>go("plan",s.lastPlanId)),
      button("Finish and return Home","neutral-button",()=>finishJourney("opportunity","opportunities"))
    );
    done.appendChild(row);p.appendChild(done);return p;
  }

  const box=panel("result-panel");
  box.innerHTML=`<p class="eyebrow">${esc(s.areaLabel)}</p><h1>Opportunity clearly defined</h1>`;
  [
    ["Current position",s.current,0],["Desired position",s.desired,1],["Gap",s.gap,2],
    ["Timing",s.timing,3],["Constraints / previous attempts",s.constraints,4]
  ].forEach(([label,value,step])=>box.appendChild(editSummaryRow(label,value,()=>setNested("opportunity",{step}))));
  p.appendChild(box);

  const rec=classifyOpportunity(s,getState().role,s.areaLabel);
  p.appendChild(bandCard(rec));
  p.appendChild(el("h2","decision-question","What would you like to do next?"));

  const row=el("div","action-row decision-actions");
  row.appendChild(button("Track this opportunity in My Plan","secondary-button",()=>{
    const item=addPlanAction(
      `Explore: ${s.areaLabel}`,
      `Current gap: ${s.gap||"Opportunity identified for further review."}`,
      "Find Opportunities",
      "Agree a measurable action after reviewing the opportunity"
    );
    setNested("opportunity",{completionChoice:"plan",lastPlanId:item.id});
  }));
  row.appendChild(button("Request Expert Review","primary-button",()=>{
    const c=createExpertCase("Find Opportunities",s.areaLabel,{...s,recommendation:rec});
    archiveAssessment("opportunities",s);
    setState({opportunity:initialFor("opportunity")});
    go("expert-case",c.id);
  }));
  row.appendChild(button("Finish opportunity","neutral-button",()=>finishJourney("opportunity","opportunities")));
  p.appendChild(row);return p;
}

export function review(){
  const s=getState().review,p=page(),state=getState(),r=role();
  textJourneyHeader(p,"Review My Business","See where things stand today, then focus on the area that deserves attention.","review.jpg");
  p.appendChild(journeyIntro("review"));
  const profileContext=profileContextBanner(); if(profileContext) p.appendChild(profileContext);

  if(!s.mode){
    const choose=panel("form-panel review-choice-panel");
    choose.innerHTML=`<p class="eyebrow">Choose your review</p><h1>How much depth do you want?</h1>
      <p class="section-intro">Start broad or go directly into one area. You can always go deeper later.</p>
      <div class="review-mode-grid">
        <button class="review-mode-card" data-mode="quick">
          <div class="review-mode-visual quick-review-visual">${iconSvg("review")}</div>
          <strong>Quick Review</strong><p>About 3 minutes. Rate the four areas that matter most for your role.</p><span>Start quick review →</span>
        </button>
        <button class="review-mode-card" data-mode="full">
          <div class="review-mode-visual full-review-visual">${iconSvg("solve")}</div>
          <strong>Full Review</strong><p>Go deeper into one priority using evidence, concerns and the result you want.</p><span>Start full review →</span>
        </button>
      </div>`;
    choose.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>setNested("review",{mode:b.dataset.mode,step:0}));
    p.appendChild(choose);return p;
  }

  if(s.mode==="quick"){
    const cats=REVIEW_CATEGORIES[state.role],scores=s.quickScores||{};
    if(s.step<cats.length){
      const area=cats[s.step],box=panel("form-panel");
      box.innerHTML=`<p class="eyebrow">Quick Review · ${s.step+1} of ${cats.length}</p><h1>${esc(area)}</h1>
        <p class="section-intro">How would you rate this area today?</p>`;
      const list=el("div","visual-rating-row");
      [["1","Needs attention","red"],["2","Needs improvement","red"],["3","Okay","amber"],["4","Strong","green"],["5","Very strong","green"]].forEach(([v,l,tone])=>{
        const b=el("button",`rating-card tone-${tone}`,`<strong>${v}</strong><span>${l}</span>`);
        b.onclick=()=>setNested("review",{quickScores:{...scores,[area]:Number(v)},step:s.step+1});
        list.appendChild(b);
      });
      box.appendChild(list);
      box.appendChild(button("Previous","neutral-button",()=>s.step>0?setNested("review",{step:s.step-1}):setNested("review",{mode:"",step:0})));
      p.appendChild(box);return p;
    }

    const entries=Object.entries(scores);
    const weakest=[...entries].sort((a,b)=>a[1]-b[1])[0];
    const strongest=[...entries].sort((a,b)=>b[1]-a[1])[0];
    const avg=entries.length?entries.reduce((sum,[,v])=>sum+v,0)/entries.length:0;
    const result=panel("result-panel review-dashboard");
    result.innerHTML=`<p class="eyebrow">Quick Review result</p><h1>Your business health snapshot</h1>
      <div class="review-dashboard-top">
        <div class="review-gauge" style="--score:${avg*20}"><div><strong>${avg.toFixed(1)}</strong><span>out of 5</span></div></div>
        <div class="review-key-insights">
          <div class="insight-tile tone-green"><span>Strongest area</span><strong>${esc(strongest?.[0]||"Not available")}</strong></div>
          <div class="insight-tile tone-amber"><span>Priority to investigate</span><strong>${esc(weakest?.[0]||"Not available")}</strong></div>
        </div>
      </div>
      <div class="review-score-grid">${entries.map(([area,score])=>{
        const tone=score<=2?"red":score===3?"amber":"green";
        return `<div class="score-tile tone-${tone}"><span>${esc(area)}</span><strong>${score}/5</strong><div class="mini-bar"><i style="width:${score*20}%"></i></div></div>`;
      }).join("")}</div>
      <p class="source-note">This is your own health check, not an external benchmark. Its job is to help you decide where to look next.</p>`;
    const row=el("div","action-row journey-end-actions");
    row.append(
      button("Review the priority area in depth","primary-button",()=>setNested("review",{mode:"full",area:weakest?.[0]||"",step:0,strength:"",concern:"",evidence:"",priority:"",extra:""})),
      button("Finish review","neutral-button",()=>finishJourney("review","review"))
    );
    result.appendChild(row);p.appendChild(result);return p;
  }

  if(!s.area){
    const box=panel("form-panel");
    box.innerHTML="<p class='eyebrow'>Full Review</p><h1>Choose the area you want to review</h1>";
    const list=el("div","option-list");
    r.reviewAreas.forEach(area=>list.appendChild(button(area,"option-button",()=>setNested("review",{area,step:0}))));
    box.appendChild(list);p.appendChild(box);return p;
  }

  const chosen=el("div","chosen-context prominent-context");
  chosen.innerHTML=`<div><span>You are reviewing</span><strong>${esc(s.area)}</strong><small>Everything below relates to this area.</small></div>`;
  chosen.appendChild(button("Change area","neutral-button",()=>setNested("review",{area:"",step:0})));
  p.appendChild(chosen);

  const questions=[
    ["strength","What is working well in this area?"],
    ["concern","What concerns you most?"],
    ["evidence","What evidence or numbers support that concern?"],
    ["priority","What would good progress look like?"],
    ["extra","Is there anything else that would help someone understand this review?"]
  ];

  if(s.step<5){
    const [key,question]=questions[s.step],editing=Boolean(s.editReturn);
    const step=answerStep({
      eyebrow:`Full Review · Step ${s.step+1} of 5`,
      question,value:s[key],help:"Give the useful information. You do not need to over-explain.",
      previous:editing?()=>setNested("review",{step:5,editReturn:false}):s.step>0?()=>setNested("review",{step:s.step-1}):()=>setNested("review",{area:"",step:0}),
      continueLabel:editing?"Save changes":s.step===4?"Review my answers":"Continue",
      allowEmpty:key==="extra",
      onContinue:val=>{
        if(editing) setNested("review",{[key]:val,step:5,editReturn:false});
        else{
          const patch={[key]:val,step:s.step+1};setNested("review",patch);
          if(s.step===4){
            const next={...getState().review,...patch,role:state.role,createdAt:new Date().toISOString()};
            setState({reviewHistory:[next,...getState().reviewHistory]});
          }
        }
      }
    });
    p.appendChild(step.box);return p;
  }

  const rec=reviewAssessment(s,state.role);
  const result=panel("result-panel insight-result");
  result.innerHTML=`<p class="eyebrow">${esc(s.area)}</p><h1>Review summary</h1>
    <p class="result-lead">Check the key points below. Editing one answer returns you directly here.</p>`;
  const cards=el("div","summary-insight-grid");
  [["Working well",s.strength,0],["Main concern",s.concern,1],["Evidence",s.evidence,2],["Desired progress",s.priority,3],["Anything else",s.extra||"Nothing else added",4]]
    .forEach(([label,value,step])=>{
      const card=el("div","summary-insight-card",`<span>${label}</span><strong>${esc(value)}</strong>`);
      card.appendChild(button("Edit","secondary-button compact-button",()=>setNested("review",{step,editReturn:true})));
      cards.appendChild(card);
    });
  result.appendChild(cards);p.appendChild(result);

  const assessment=panel("assessment-panel");
  assessment.innerHTML=`<p class="eyebrow">What this review tells us</p><h2>${rec.band==="red"?"Expert judgement is recommended":rec.band==="amber"?"The evidence needs strengthening":"You have identified a clear priority."}</h2>
    <p>${esc(rec.why)}</p>`;
  p.appendChild(assessment);

  const row=el("div","action-row journey-end-actions");
  if(rec.band==="green"){
    row.appendChild(button("Add priority to My Plan","secondary-button",()=>{
      const item=addPlanAction(rec.next,rec.why,"Review My Business","Review the stated priority against the evidence");
      go("plan",item.id);
    }));
  }
  row.append(
    button("Request Expert Review","primary-button",()=>{
      const c=createExpertCase("Review My Business",s.area,{...s,recommendation:rec});
      archiveAssessment("review",s);
      setState({review:initialFor("review")});
      go("expert-case",c.id);
    }),
    button("Finish review","neutral-button",()=>finishJourney("review","review"))
  );
  p.appendChild(row);return p;
}

export function numbers(){
  const state=getState(),s=state.numbers,p=page(),setup=NUMBER_SIMPLE_INPUTS[state.role];
  textJourneyHeader(p,"Understand My Numbers","Enter simple figures. Tennis Growth will do the calculations and show what they mean.","numbers.jpg");
  p.appendChild(journeyIntro("numbers"));
  const profileContext=profileContextBanner(); if(profileContext) p.appendChild(profileContext);

  const rawCurrent=Number(s.primary||0),rawValue=Number(s.rate||0),capacity=Number(s.capacity||0);
  const valueKnown=String(s.rate||"").trim()!=="";
  const rate=setup.valueMode==="rate"?rawValue:(rawCurrent>0?rawValue/rawCurrent:0);
  const weeklyCurrent=setup.valueMode==="rate"?rawCurrent*rate:rawValue;
  const utilisation=capacity>0?Math.max(0,rawCurrent/capacity*100):0;
  const unused=Math.max(0,capacity-rawCurrent);
  const weeklyPotential=rate>0?capacity*rate:0;
  const weeklyGap=rate>0?unused*rate:0;
  const workingWeeks=Math.max(1,Math.min(52,Number(s.workingWeeks||WORKING_WEEKS_DEFAULT)));
  const annualCurrent=weeklyCurrent*workingWeeks,annualPotential=weeklyPotential*workingWeeks,annualGap=weeklyGap*workingWeeks;

  if(s.showResults && rawCurrent>=0 && capacity>0){
    const gapRatio=capacity?unused/capacity:0;
    const capacityTone=gapRatio>0.35?"red":gapRatio>0.12?"amber":"green";
    const capacityLabel=capacityTone==="red"?"High spare capacity":capacityTone==="amber"?"Some spare capacity":"Near stated capacity";

    const result=panel("numbers-results visual-results-page");
    result.innerHTML=`<div class="results-header"><div><p class="eyebrow">Your results</p><h1>${utilisation.toFixed(1)}% of your stated capacity is currently in use</h1><p>Here is the position based on the figures you entered.</p></div>
      <button class="secondary-button" id="editNumbers">Edit figures</button></div>`;

    const kpis=el("div","numbers-kpi-grid");
    const metricData=[
      ["Current utilisation",`${utilisation.toFixed(1)}%`,capacityTone,capacityLabel],
      ["Unused weekly capacity",`${unused.toFixed(1)} hours`,capacityTone,unused>0?"Opportunity to investigate":"No spare capacity entered"],
      ["Current weekly value",valueKnown?`£${weeklyCurrent.toLocaleString(undefined,{maximumFractionDigits:0})}`:"Not entered","neutral",setup.valueMode==="rate"?"Based on hours × hourly value":"Based on weekly revenue entered"],
      ["Potential annual upside",rate>0?`£${annualGap.toLocaleString(undefined,{maximumFractionDigits:0})}`:"Not calculated",rate>0&&annualGap>0?"green":"neutral",rate>0?`Across ${workingWeeks} working weeks`:"Add revenue information to calculate"]
    ];
    metricData.forEach(([label,value,tone,status])=>{
      kpis.appendChild(el("div",`number-kpi tone-${tone}`,`<span>${label}</span><strong>${value}</strong><small>${status}</small>`));
    });
    result.appendChild(kpis);

    if(s.mode==="advanced" && (s.retention || s.targetHours)){
      const advancedSummary=el("div","advanced-metric-strip");
      if(s.retention) advancedSummary.appendChild(el("div","tone-neutral",`<span>Calculated retention</span><strong>${esc(s.retention)}%</strong><small>From the simple customer / participant counts you entered</small>`));
      if(s.targetHours) advancedSummary.appendChild(el("div","tone-neutral",`<span>Your target used hours</span><strong>${Number(s.targetHours).toFixed(1)}h</strong><small>Compared with ${rawCurrent.toFixed(1)}h currently used</small>`));
      result.appendChild(advancedSummary);
    }

    const visual=el("section","number-visual-section");
    visual.innerHTML=`<div class="section-heading-row"><div><p class="eyebrow">Capacity view</p><h2>Current versus available</h2></div><div class="chart-switch">
        <button data-view="bar" class="${s.chartView==="bar"||!s.chartView?"is-active":""}">Bar</button>
        <button data-view="doughnut" class="${s.chartView==="doughnut"?"is-active":""}">Doughnut</button>
        <button data-view="graph" class="${s.chartView==="graph"?"is-active":""}">Graph</button>
      </div></div>`;
    const chart=el("div","chart-stage");
    if(s.chartView==="doughnut"){
      chart.innerHTML=`<div class="capacity-doughnut" style="--used:${Math.min(100,utilisation)}"><div><strong>${utilisation.toFixed(0)}%</strong><span>used</span></div></div><div class="chart-legend"><span><i class="legend-used"></i>Current use</span><span><i class="legend-gap"></i>Spare capacity</span></div>`;
    }else if(s.chartView==="graph"){
      const points=[0,Math.min(unused,2),Math.min(unused,4),unused].filter((v,i,a)=>a.indexOf(v)===i);
      const maxHours=Math.max(1,...points),maxValue=Math.max(1,...points.map(h=>rate>0?h*rate*workingWeeks:h));
      const coords=points.map((h,i)=>{
        const x=16+(i*(268/Math.max(1,points.length-1)));
        const value=rate>0?h*rate*workingWeeks:h;
        const y=124-(value/maxValue*96);
        return `${x},${y}`;
      }).join(" ");
      chart.innerHTML=`<div class="scenario-graph">
        <svg viewBox="0 0 300 145" role="img" aria-label="Scenario graph showing increasing potential as more spare hours are filled">
          <line x1="16" y1="124" x2="286" y2="124" class="axis"></line>
          <line x1="16" y1="20" x2="16" y2="124" class="axis"></line>
          <polyline points="${coords}" class="scenario-line"></polyline>
          ${points.map((h,i)=>{
            const x=16+(i*(268/Math.max(1,points.length-1)));
            const value=rate>0?h*rate*workingWeeks:h;
            const y=124-(value/maxValue*96);
            return `<circle cx="${x}" cy="${y}" r="4" class="scenario-dot"></circle><text x="${x}" y="140" text-anchor="middle">${h.toFixed(0)}h</text>`;
          }).join("")}
        </svg>
        <span>${rate>0?"Annual upside as more spare hours are filled":"Capacity use as more spare hours are filled"}</span>
      </div>`;
    }else{
      chart.innerHTML=`<div class="large-capacity-bar"><div class="used" style="width:${Math.min(100,utilisation)}%"><span>Current ${rawCurrent.toFixed(1)}h</span></div><div class="gap"><span>${unused.toFixed(1)}h spare</span></div></div>`;
    }
    visual.appendChild(chart);result.appendChild(visual);

    const scenarios=el("section","scenario-section");
    scenarios.innerHTML=`<p class="eyebrow">What if?</p><h2>See the impact of filling part of the gap</h2>`;
    const scenarioGrid=el("div","scenario-card-grid");
    const opts=[2,4,Math.ceil(unused)].filter((v,i,a)=>v>0&&v<=unused&&a.indexOf(v)===i);
    opts.forEach((hours,index)=>{
      const weekly=rate>0?hours*rate:0,annual=weekly*workingWeeks;
      const full=hours===Math.ceil(unused);
      const card=el("div",`scenario-card ${full?"is-max":""}`);
      card.innerHTML=`${full?'<span class="scenario-badge">Maximum stated potential</span>':""}<strong>Fill ${hours} more ${hours===1?"hour":"hours"}</strong>
        ${rate>0?`<div class="scenario-money"><b>+£${weekly.toLocaleString(undefined,{maximumFractionDigits:0})}</b><span>per week</span></div><div class="scenario-annual">≈ £${annual.toLocaleString(undefined,{maximumFractionDigits:0})} across ${workingWeeks} weeks</div>`:`<div class="scenario-annual">${hours} more used hours each week</div>`}`;
      scenarioGrid.appendChild(card);
    });
    if(opts.length) scenarios.appendChild(scenarioGrid);
    result.appendChild(scenarios);

    const meaning=el("section","numbers-meaning");
    meaning.innerHTML=`<p class="eyebrow">What this means</p><h2>${unused>0?"There is measurable unused capacity":"You are at the capacity you entered"}</h2>
      <p>${unused>0?`You entered ${rawCurrent.toFixed(1)} used hours against ${capacity.toFixed(1)} available hours. That leaves ${unused.toFixed(1)} hours to investigate before assuming you need more capacity.`:`Your current hours are at or above the available capacity you entered. The next question is whether the capacity figure is still realistic.`}</p>
      ${rate>0&&unused>0?`<div class="recommendation-strip"><strong>Commercial opportunity</strong><span>At the value implied by your figures, filling all stated spare capacity could be worth approximately £${weeklyGap.toLocaleString(undefined,{maximumFractionDigits:0})} per week or £${annualGap.toLocaleString(undefined,{maximumFractionDigits:0})} across ${workingWeeks} working weeks.</span></div>`:""}
      <p class="source-note">Calculated from the figures you entered. Annual figures use your working-weeks assumption.</p>`;
    result.appendChild(meaning);

    const actions=el("div","action-row journey-end-actions");
    actions.append(
      button("Explore this capacity opportunity","primary-button",()=>{
        setState({opportunity:{...initialFor("opportunity"),area:"discovered-capacity",areaLabel:"Fill unused capacity",current:`${rawCurrent.toFixed(1)} hours currently used from ${capacity.toFixed(1)} available hours`,gap:`${unused.toFixed(1)} unused hours each week`,step:1}});
        go("opportunities");
      }),
      button("Finish assessment","neutral-button",()=>finishJourney("numbers","numbers"))
    );
    result.appendChild(actions);p.appendChild(result);

    result.querySelector("#editNumbers").onclick=()=>setNested("numbers",{showResults:false});
    result.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setNested("numbers",{chartView:b.dataset.view}));
    return p;
  }

  const modeBar=el("div","number-mode-bar");
  modeBar.innerHTML=`<div><strong>Choose your level of detail</strong><span>Quick insight uses three simple inputs. Advanced analysis adds optional context.</span></div>`;
  const modeBtns=el("div","mode-buttons");
  modeBtns.append(
    button("Quick insight","mode-button"+(s.mode!=="advanced"?" is-active":""),()=>setNested("numbers",{mode:"quick"})),
    button("Advanced analysis","mode-button"+(s.mode==="advanced"?" is-active":""),()=>setNested("numbers",{mode:"advanced"}))
  );
  modeBar.appendChild(modeBtns);p.appendChild(modeBar);

  const box=panel("form-panel numbers-input-panel");
  box.innerHTML=`<p class="eyebrow">${s.mode==="advanced"?"Advanced analysis":"Quick insight"}</p><h1>Enter the figures you know</h1>
    <p class="section-intro">We ask for simple inputs and calculate the harder metrics for you.</p>`;
  const refs={};

  [["primary",...setup.primary],["rate",...setup.value],["capacity",...setup.capacity]].forEach(([key,labelText,help])=>{
    const f=field(labelText,s[key],"input");f.input.type="number";f.input.min="0";f.input.step="0.01";refs[key]=f.input;
    f.wrap.insertBefore(el("div","field-help",help),f.input);f.wrap.appendChild(micButton(f.input));box.appendChild(f.wrap);

    if(state.role==="independent_coach"&&key==="rate"){
      const assistedRate=el("details","assisted-metric");
      assistedRate.innerHTML=`<summary>Calculate average hourly revenue for me <span>Optional</span></summary>
        <p>If you know your normal weekly coaching revenue but not the hourly average, enter it below. Tennis Growth will calculate the rate.</p>`;
      const weeklyRevenue=field("Typical weekly coaching revenue",s.weeklyRevenue||"","input");
      weeklyRevenue.input.type="number";weeklyRevenue.input.min="0";weeklyRevenue.input.step="0.01";
      weeklyRevenue.wrap.appendChild(micButton(weeklyRevenue.input));assistedRate.appendChild(weeklyRevenue.wrap);
      refs.weeklyRevenue=weeklyRevenue.input;
      box.appendChild(assistedRate);
    }

    if(state.role==="business_owner"&&key==="primary"){
      const assisted=el("details","assisted-metric");
      assisted.innerHTML=`<summary>Calculate paid activity hours for me <span>Optional</span></summary>
        <p>Split the weekly activity into simple categories. Tennis Growth will add them together.</p>`;
      [["component1","Coaching hours"],["component2","Programme hours"],["component3","Other paid tennis-service hours"]].forEach(([ck,label])=>{
        const cf=field(label,s[ck]||"","input");cf.input.type="number";cf.input.min="0";cf.input.step="0.25";refs[ck]=cf.input;cf.wrap.appendChild(micButton(cf.input));assisted.appendChild(cf.wrap);
      });
      box.appendChild(assisted);
    }
  });

  if(s.mode==="advanced"){
    const weeks=field("Working weeks per year",s.workingWeeks||String(WORKING_WEEKS_DEFAULT),"input");
    weeks.input.type="number";weeks.input.min="1";weeks.input.max="52";weeks.input.step="1";refs.workingWeeks=weeks.input;
    weeks.wrap.insertBefore(el("div","field-help","How many weeks do you realistically expect the business, programme or coaching activity to operate this year?"),weeks.input);
    weeks.wrap.appendChild(micButton(weeks.input));box.appendChild(weeks.wrap);

    const target=field("Target used hours each week",s.targetHours,"input");target.input.type="number";target.input.min="0";target.input.step="0.01";refs.targetHours=target.input;
    target.wrap.insertBefore(el("div","field-help","Optional. Enter the weekly used hours you would like to reach."),target.input);target.wrap.appendChild(micButton(target.input));box.appendChild(target.wrap);

    if(state.role==="business_owner"){
      const components=el("details","assisted-metric");
      components.innerHTML=`<summary>Total paid activity hours <span>Calculate it for me</span></summary>
        <p>If you do not know the total, enter the simple parts below and Tennis Growth will add them together.</p>`;
      const c1=field("1-to-1 / coaching delivery hours",s.component1,"input");
      const c2=field("Group / programme delivery hours",s.component2,"input");
      const c3=field("Other paid tennis service hours",s.component3,"input");
      [c1,c2,c3].forEach(f=>{f.input.type="number";f.input.min="0";f.input.step="0.01";f.wrap.appendChild(micButton(f.input));components.appendChild(f.wrap);});
      refs.component1=c1.input;refs.component2=c2.input;refs.component3=c3.input;
      box.appendChild(components);
    }

    const retentionKnown=field("Retention % (if you already know it)",s.retention||"","input");
    retentionKnown.input.type="number";retentionKnown.input.min="0";retentionKnown.input.max="100";retentionKnown.input.step="0.1";refs.retention=retentionKnown.input;
    retentionKnown.wrap.insertBefore(el("div","field-help","Optional. Enter the percentage if you already track it, or use Calculate it for me below."),retentionKnown.input);
    retentionKnown.wrap.appendChild(micButton(retentionKnown.input));box.appendChild(retentionKnown.wrap);

    const retention=el("details","assisted-metric");
    retention.innerHTML=`<summary>Retention calculator <span>Calculate it for me</span></summary>
      <p>Enter simple counts and Tennis Growth will calculate the percentage for you.</p>
      <div class="formula-note">Retention = (customers at end − new customers added) ÷ customers at start × 100</div>`;
    const rs=field("Customers / participants at start",s.retentionStart,"input"),rn=field("New customers / participants added",s.retentionNew,"input"),re=field("Customers / participants at end",s.retentionEnd,"input");
    [rs,rn,re].forEach(f=>{f.input.type="number";f.input.min="0";f.input.step="1";f.wrap.appendChild(micButton(f.input));retention.appendChild(f.wrap);});
    refs.retentionStart=rs.input;refs.retentionNew=rn.input;refs.retentionEnd=re.input;
    box.appendChild(retention);
  }

  const optionalFinance=setup.valueMode==="weeklyRevenueOptional";
  box.appendChild(button("Calculate my position","primary-button",()=>{
    const patch={mode:s.mode,showResults:true};
    Object.entries(refs).forEach(([k,i])=>patch[k]=i.value);
    const componentTotal=Number(patch.component1||0)+Number(patch.component2||0)+Number(patch.component3||0);
    if(state.role==="business_owner"&&componentTotal>0) patch.primary=String(componentTotal);
    if(state.role==="independent_coach"&&Number(patch.weeklyRevenue||0)>0&&Number(patch.primary||0)>0){
      patch.rate=(Number(patch.weeklyRevenue)/Number(patch.primary)).toFixed(2);
    }
    const start=Number(patch.retentionStart||0),newCustomers=Number(patch.retentionNew||0),end=Number(patch.retentionEnd||0);
    if(start>0&&end>=0) patch.retention=Math.max(0,Math.min(100,(end-newCustomers)/start*100)).toFixed(1);
    if(!patch.primary||!patch.capacity){setNested("numbers",{...patch,showResults:false});return;}
    if(!optionalFinance&&!patch.rate){setNested("numbers",{...patch,showResults:false});return;}
    setNested("numbers",patch);
    setTimeout(()=>document.querySelector(".numbers-results")?.scrollIntoView({behavior:"smooth",block:"start"}),80);
  }));
  p.appendChild(box);return p;
}

export function profile(){
  const state=getState(),s=state.profile,p=page(),r=role();
  textJourneyHeader(p,"Your Business Profile","This information helps Tennis Growth tailor questions, examples, calculations and recommendations to your business. Update it whenever something important changes.","profile.jpg");

  const label=PROFILE_SECTION_LABELS[state.role];
  const overview=panel("profile-overview");
  const filled=Object.values(s).filter(v=>String(v||"").trim()).length;
  overview.innerHTML=`<p class="eyebrow">${esc(label)}</p><h1>Your Business Profile</h1><p>${filled} profile fields currently contain information.</p>`;

  if(!state.profileEdit.section){
    overview.appendChild(button("Update Business Profile","primary-button",()=>{
      const first=PROFILE_SECTIONS[state.role][0][0];
      setState({profileEdit:{section:first,step:0,draft:{...s}}});
    }));
    p.appendChild(overview);

    const summary=panel("list-panel");
    summary.innerHTML="<h3>Current information</h3>";
    const labels={businessName:"Name",venues:"Venues",courts:"Courts",coaches:"Coaches",customers:"Customers / participants",weeklyHours:"Weekly hours",pricing:"Pricing / income context",priority:"Main priority",notes:"Other context"};
    Object.entries(labels).forEach(([k,l])=>{
      if(String(s[k]||"").trim()) summary.appendChild(el("div","profile-summary-row",`<span>${l}</span><strong>${esc(s[k])}</strong>`));
    });
    if(!filled) summary.appendChild(el("p","","No Business Profile information has been added yet."));
    p.appendChild(summary);return p;
  }

  p.appendChild(overview);
  const sections=PROFILE_SECTIONS[state.role];
  const section=sections.find(x=>x[0]===state.profileEdit.section)||sections[0];
  const keys=section[2],stepIndex=Math.min(state.profileEdit.step,keys.length);
  const labels={
    businessName:"Business / programme / club name",venues:"Number of venues",courts:"Number of courts",coaches:"Number of coaches",
    customers:state.role==="committee"?"Approximate members / active participants":"Approximate customers / players",
    weeklyHours:"Approximate weekly coaching / programme hours",pricing:"Typical pricing or income context",priority:"Main priority right now",notes:"Other useful context"
  };

  if(stepIndex>=keys.length){
    const done=panel("confirmation-panel");
    done.innerHTML=`<p class="eyebrow">${esc(section[1])}</p><h2>Ready to save this section?</h2><p>Your existing profile information will be updated, not duplicated.</p>`;
    const row=el("div","action-row");
    row.append(
      button("Save and Close","primary-button",()=>{
        setState({
          profile:{...state.profile,...state.profileEdit.draft},
          profileEdit:{section:"",step:0,draft:{}},
          onboardingComplete:true
        });
      }),
      button("Cancel","secondary-button",()=>setState({profileEdit:{section:"",step:0,draft:{}}}))
    );
    done.appendChild(row);p.appendChild(done);return p;
  }

  const key=keys[stepIndex],draft=state.profileEdit.draft||{};
  const step=answerStep({
    eyebrow:`${section[1]} · ${stepIndex+1} of ${keys.length}`,
    question:labels[key],
    value:draft[key]??s[key]??"",
    type:["venues","courts","coaches","customers","weeklyHours"].includes(key)?"input":"textarea",
    help:"Choose Type or Speak.",
    previous:()=>stepIndex>0
      ? setState({profileEdit:{...state.profileEdit,step:stepIndex-1}})
      : setState({profileEdit:{section:"",step:0,draft:{}}}),
    continueLabel:stepIndex===keys.length-1?"Review and save":"Continue",
    onContinue:val=>setState({profileEdit:{...state.profileEdit,draft:{...draft,[key]:val},step:stepIndex+1}})
  });
  p.appendChild(step.box);
  return p;
}

export function welcome(){
  const p=page();p.classList.add("auth-page");
  const account=currentAccount();

  const heroBox=el("section","auth-welcome");
  heroBox.innerHTML=`<div class="auth-welcome-copy">
    <p class="eyebrow">Tennis Growth 2.0</p>
    <h1>Turn business questions into clearer action.</h1>
    <p>A guided operating system for tennis coaches, programme leaders, business owners and clubs.</p>
    <div class="auth-value-row">
      <span>Understand your position</span><span>Choose the right journey</span><span>Track action and progress</span>
    </div>
  </div>
  <div class="auth-welcome-visual">
    <div class="welcome-dashboard-card">
      <span>YOUR TENNIS GROWTH</span>
      <strong>One connected workspace</strong>
      <div><b>4</b><small>Growth journeys</small></div>
      <div><b>1</b><small>Business Profile</small></div>
      <div><b>∞</b><small>Progress to build</small></div>
    </div>
  </div>`;
  p.appendChild(heroBox);

  const choice=panel("auth-entry-card");
  choice.innerHTML=`<p class="eyebrow">${accountMode()==="local-test"?"Safe test account mode":"Secure account access"}</p>
    <h2>${account?.exists?"Welcome back":"Start your Tennis Growth workspace"}</h2>
    <p>${accountMode()==="local-test"?"This test build stores account data only in this browser. Passwords are not stored. Supabase connection comes next after the journey is approved.":"Create or access your Tennis Growth account."}</p>`;
  const actions=el("div","auth-entry-actions");
  if(account?.exists){
    actions.append(
      button("Sign In","primary-button",()=>go("signin")),
      button("Create a new test account","neutral-button",()=>{
        setState({
          account:initialFor("account"),
          onboarding:initialFor("onboarding"),
          onboardingComplete:false,
          profile:initialFor("profile"),
          profileEdit:initialFor("profileEdit"),
          help:initialFor("help"),
          solve:initialFor("solve"),
          opportunity:initialFor("opportunity"),
          review:initialFor("review"),
          reviewHistory:initialFor("reviewHistory"),
          numbers:initialFor("numbers"),
          assessmentHistory:initialFor("assessmentHistory"),
          expertCases:initialFor("expertCases"),
          plan:initialFor("plan"),
          progress:initialFor("progress"),
          notifications:initialFor("notifications")
        });
        go("onboarding");
      })
    );
  }else{
    actions.append(
      button("Create Account","primary-button",()=>go("onboarding")),
      button("Sign In","neutral-button",()=>go("signin"))
    );
  }
  choice.appendChild(actions);p.appendChild(choice);
  return p;
}

export function signInScreen(){
  const p=page();p.classList.add("auth-page");
  p.appendChild(back(()=>go("welcome")));
  const box=panel("auth-form-card");
  box.innerHTML=`<p class="eyebrow">Sign In</p><h1>Welcome back</h1><p>Continue with your existing Tennis Growth workspace.</p>`;
  const email=field("Email address",currentAccount()?.email||"","input");email.input.type="email";email.input.autocomplete="email";
  const password=field("Password","","input");password.input.type="password";password.input.autocomplete="current-password";
  const error=el("div","form-error");
  box.append(email.wrap,password.wrap,error);
  box.appendChild(button("Sign In","primary-button",async()=>{
    error.textContent="";
    try{
      await signIn({email:email.input.value,password:password.input.value});
      go(getState().onboardingComplete?"home":"onboarding");
    }catch(e){error.textContent=e.message||"Unable to sign in.";}
  }));
  p.appendChild(box);return p;
}

function onboardingRoleDetails(roleId){
  return {
    independent_coach:{
      title:"Independent Coach",
      image:"coach.jpg",
      description:"Build a stronger coaching business around your time, customers and income.",
      businessLabel:"Coaching business / programme name",
      locationLabel:"Where do you mainly coach?",
      customersLabel:"Approximate active players / customers",
      hoursLabel:"Approximate paid coaching hours per week",
      extra:[]
    },
    head_coach:{
      title:"Head Coach / Director",
      image:"head-coach.jpg",
      description:"Lead programme performance, capacity, customers and coaching delivery.",
      businessLabel:"Programme / venue name",
      locationLabel:"Main venue or location",
      customersLabel:"Approximate active players",
      hoursLabel:"Approximate programme hours per week",
      extra:[["coaches","Approximate number of coaches"]]
    },
    business_owner:{
      title:"Business Owner / Operator",
      image:"owner.jpg",
      description:"Improve commercial performance, utilisation, staffing and customer value.",
      businessLabel:"Business / venue name",
      locationLabel:"Main venue or location",
      customersLabel:"Approximate active customers",
      hoursLabel:"Approximate revenue-generating hours per week",
      extra:[["venues","Number of venues"],["courts","Number of courts"],["coaches","Approximate team / coach count"]]
    },
    committee:{
      title:"Chair / Committee",
      image:"committee.jpg",
      description:"Strengthen participation, facilities, coaching provision and club direction.",
      businessLabel:"Club / organisation name",
      locationLabel:"Main club location",
      customersLabel:"Approximate members / active participants",
      hoursLabel:"Approximate programme / facility hours per week",
      extra:[["courts","Number of courts"]]
    }
  }[roleId];
}

export function onboarding(){
  const state=getState(),o=state.onboarding||{},step=Number(o.step||0),p=page();
  p.classList.add("auth-page","onboarding-page");

  const progress=el("section","onboarding-header");
  const displayStep=Math.min(5,step+1);
  progress.innerHTML=`<div><p class="eyebrow">Set up your workspace</p><strong>Step ${displayStep} of 5</strong></div>
    <div class="onboarding-progress-track"><span style="width:${displayStep*20}%"></span></div>`;
  p.appendChild(progress);

  const save=(patch,next)=>{
    setState({onboarding:{...getState().onboarding,...patch,step:next}});
    go("onboarding");
  };

  if(step===0){
    const box=panel("auth-form-card onboarding-card");
    box.innerHTML=`<p class="eyebrow">Create Account</p><h1>Start with the essentials</h1>
      <p>We’ll use this to create your Tennis Growth workspace. The rest of onboarding stays short.</p>`;
    const name=field("Your name",state.account?.name||"","input");name.input.autocomplete="name";
    const email=field("Email address",state.account?.email||"","input");email.input.type="email";email.input.autocomplete="email";
    const password=field("Create password","","input");password.input.type="password";password.input.autocomplete="new-password";
    const note=el("div","secure-note",accountMode()==="local-test"
      ?"TEST MODE: your password is checked for length but is not saved in this browser."
      :"Your account will be handled by the configured secure authentication service.");
    const error=el("div","form-error");
    box.append(name.wrap,email.wrap,password.wrap,note,error);
    const buttons=el("div","action-row");
    buttons.append(
      button("Continue","primary-button",async()=>{
        error.textContent="";
        try{
          await createAccount({name:name.input.value,email:email.input.value,password:password.input.value});
          save({},1);
        }catch(e){error.textContent=e.message||"Unable to create account.";}
      }),
      button("Already have an account? Sign In","neutral-button",()=>go("signin"))
    );
    box.appendChild(buttons);p.appendChild(box);return p;
  }

  if(step===1){
    const box=panel("onboarding-card role-onboarding");
    box.innerHTML=`<p class="eyebrow">Your role</p><h1>Which best describes you?</h1>
      <p>Your role changes the language, questions, examples and visuals throughout Tennis Growth.</p>`;
    const grid=el("div","onboarding-role-grid");
    ["independent_coach","head_coach","business_owner","committee"].forEach(id=>{
      const info=onboardingRoleDetails(id);
      const card=el("button","onboarding-role-card");
      card.type="button";
      card.innerHTML=`<img src="${info.image}" alt="" loading="lazy"><div><strong>${info.title}</strong><span>${info.description}</span><b>Choose this role →</b></div>`;
      card.onclick=()=>{setState({role:id});save({role:id},2);};
      grid.appendChild(card);
    });
    box.appendChild(grid);p.appendChild(box);return p;
  }

  if(step===2){
    const info=onboardingRoleDetails(state.role||o.role||"independent_coach");
    const box=panel("onboarding-card");
    box.innerHTML=`<p class="eyebrow">${info.title}</p><h1>Tell us the basics once</h1>
      <p>This becomes your Business Profile and can be reused across Tennis Growth.</p>`;
    const inputs={};
    const specs=[
      ["businessName",info.businessLabel,"text"],
      ["location",info.locationLabel,"text"],
      ["customers",info.customersLabel,"number"],
      ["weeklyHours",info.hoursLabel,"number"],
      ...info.extra.map(([key,label])=>[key,label,"number"])
    ];
    specs.forEach(([key,label,type])=>{
      const f=field(label,o[key]||"","input");
      if(type==="number"){f.input.type="number";f.input.min="0";f.input.step="1";}
      f.wrap.appendChild(micButton(f.input));
      inputs[key]=f.input;box.appendChild(f.wrap);
    });
    const actions=el("div","action-row");
    actions.append(
      button("Previous","secondary-button",()=>save({},1)),
      button("Continue","primary-button",()=>{
        const patch={};Object.entries(inputs).forEach(([key,input])=>patch[key]=input.value.trim());
        save(patch,3);
      })
    );
    box.appendChild(actions);p.appendChild(box);return p;
  }

  if(step===3){
    const box=panel("onboarding-card");
    box.innerHTML=`<p class="eyebrow">Your priority</p><h1>What matters most right now?</h1>
      <p>This gives Home and Help Me Choose useful context. You can work on anything later.</p>`;
    const options={
      independent_coach:["Increase coaching income","Fill more coaching hours","Grow my player base","Improve retention","Improve my pricing / product mix","I’m not sure yet"],
      head_coach:["Grow participation","Improve programme utilisation","Strengthen the coaching team","Improve retention / progression","Improve revenue and capacity","I’m not sure yet"],
      business_owner:["Improve profitability","Grow the customer base","Improve venue utilisation","Strengthen staffing / operations","Reduce owner dependency","I’m not sure yet"],
      committee:["Grow membership / participation","Use facilities better","Strengthen coaching provision","Improve retention","Clarify club priorities","I’m not sure yet"]
    }[state.role]||[];
    const grid=el("div","priority-choice-grid");
    options.forEach(label=>{
      const b=button(label,o.mainPriority===label?"choice-button selected":"choice-button",()=>save({mainPriority:label},4));
      grid.appendChild(b);
    });
    box.appendChild(grid);
    box.appendChild(button("Previous","secondary-button",()=>save({},2)));
    p.appendChild(box);return p;
  }

  const info=onboardingRoleDetails(state.role);
  const box=panel("onboarding-card onboarding-complete-card");
  box.innerHTML=`<div class="ready-icon">✓</div><p class="eyebrow">Workspace ready</p><h1>Your Tennis Growth workspace is ready</h1>
    <p>The information below becomes your Business Profile and will be available to the rest of the system.</p>
    <div class="onboarding-summary">
      <div><span>Account</span><strong>${esc(state.account?.name||"")}</strong><small>${esc(state.account?.email||"")}</small></div>
      <div><span>Role</span><strong>${esc(info?.title||role().label)}</strong></div>
      <div><span>Business / programme</span><strong>${esc(o.businessName||"Not added")}</strong></div>
      <div><span>Current priority</span><strong>${esc(o.mainPriority||"Not selected")}</strong></div>
    </div>
    <div class="connected-flow-preview">
      <span>ACCOUNT</span><i>→</i><span>BUSINESS PROFILE</span><i>→</i><span>TENNIS GROWTH HOME</span><i>→</i><span>JOURNEYS</span>
    </div>`;
  const actions=el("div","action-row");
  actions.append(
    button("Previous","secondary-button",()=>save({},3)),
    button("Enter Tennis Growth","primary-button",()=>{
      const profilePatch={
        contactName:state.account?.name||"",
        email:state.account?.email||"",
        businessName:o.businessName||"",
        location:o.location||"",
        customers:o.customers||"",
        weeklyHours:o.weeklyHours||"",
        priority:o.mainPriority||"",
        venues:o.venues||state.profile.venues||"",
        courts:o.courts||state.profile.courts||"",
        coaches:o.coaches||state.profile.coaches||""
      };
      setState({
        profile:{...state.profile,...profilePatch},
        onboardingComplete:true,
        onboarding:{...o,step:4},
        settings:{...state.settings,homeMessage:"Your Tennis Growth workspace is ready."}
      });
      go("home");
    })
  );
  box.appendChild(actions);p.appendChild(box);return p;
}

function normaliseExpertStatus(status){
  const map={"Under Review":"In Review","More Information Requested":"Information Required","Response Available":"Completed","Closed":"Completed"};
  return map[status]||status||"Submitted";
}

function formatDateTime(value){
  if(!value) return "Not available";
  try{return new Date(value).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"});}catch{return value;}
}

export function expertList(){
  const s=getState(),p=page();p.classList.add("narrow-page");p.appendChild(back(()=>goBack("home")));
  const grouped={
    "Action Required":s.expertCases.filter(c=>normaliseExpertStatus(c.status)==="Information Required"),
    "In Progress":s.expertCases.filter(c=>["Submitted","In Review"].includes(normaliseExpertStatus(c.status))),
    "Completed":s.expertCases.filter(c=>normaliseExpertStatus(c.status)==="Completed")
  };
  const selected=s.settings.expertView||"In Progress";

  const head=panel("status-dashboard");
  head.innerHTML=`<p class="eyebrow">Expert Reviews</p><h1>Track every review in one place</h1><p>See what needs you, what is being reviewed and what is complete.</p>`;
  const tabs=el("div","status-summary-grid");
  [["Action Required","red"],["In Progress","amber"],["Completed","green"]].forEach(([label,tone])=>{
    const b=el("button",`status-summary-card tone-${tone} ${selected===label?"is-active":""}`,`<strong>${grouped[label].length}</strong><span>${label}</span>`);
    b.onclick=()=>setState({settings:{...getState().settings,expertView:label}});
    tabs.appendChild(b);
  });
  head.appendChild(tabs);p.appendChild(head);

  const section=panel("list-panel status-list-panel");
  section.innerHTML=`<div class="section-heading-row"><div><p class="eyebrow">Current view</p><h2>${selected}</h2></div></div>`;

  if(!grouped[selected].length){
    section.appendChild(el("div","empty-status-card",`<strong>No ${selected.toLowerCase()} reviews</strong><span>Nothing needs showing here right now.</span>`));
  }

  grouped[selected].forEach(c=>{
    const status=normaliseExpertStatus(c.status),updated=c.updatedAt||c.createdAt;
    const progress=status==="Submitted"?1:status==="In Review"?2:status==="Information Required"?2:3;
    const card=el("button",`case-card tracker-case ${statusClass(selected)}`);
    card.innerHTML=`<div class="case-title-row"><div><strong>${esc(c.summary)}</strong><span>${esc(c.sourceJourney)}</span></div><span class="status-pill">${esc(status)}</span></div>
      <div class="case-tracker">
        <span class="${progress>=1?"done":""}">Submitted</span>
        <span class="${progress>=2?"done":""}">${status==="Information Required"?"Action required":"In review"}</span>
        <span class="${progress>=3?"done":""}">Completed</span>
      </div>
      <div class="case-detail-row"><small>Submitted ${formatDateTime(c.createdAt)}</small><small>Last updated ${formatDateTime(updated)}</small><b>${status==="Information Required"?"Respond now":"View review"} →</b></div>`;
    card.onclick=()=>go("expert-case",c.id);section.appendChild(card);
  });

  p.appendChild(section);return p;
}

export function expertCase(id){
  const c=getState().expertCases.find(x=>x.id===id),p=page();p.classList.add("narrow-page");
  p.appendChild(back(()=>goBack("expert")));
  const box=panel("result-panel expert-case-page");
  if(!c){box.innerHTML="<h1>Case not found</h1>";p.appendChild(box);return p;}

  const status=normaliseExpertStatus(c.status);
  const progress=status==="Submitted"?1:status==="In Review"?2:status==="Information Required"?2:3;
  box.innerHTML=`<p class="eyebrow">Expert Review</p><h1>${esc(c.summary)}</h1>
    <div class="case-tracker large-tracker">
      <span class="${progress>=1?"done":""}">Submitted</span>
      <span class="${progress>=2?"done":""}">${status==="Information Required"?"Action required":"In review"}</span>
      <span class="${progress>=3?"done":""}">Completed</span>
    </div>
    <div class="expert-status-grid">
      <div><span>Current status</span><strong>${esc(status)}</strong></div>
      <div><span>Submitted</span><strong>${formatDateTime(c.createdAt)}</strong></div>
      <div><span>Last updated</span><strong>${formatDateTime(c.updatedAt||c.createdAt)}</strong></div>
      <div><span>Expected response</span><strong>Within 24 hours</strong></div>
    </div>
    <div class="expert-message"><strong>You've provided enough information.</strong><span>If anything else is needed, we'll contact you through Tennis Growth notifications.</span></div>`;

  if(c.updates?.length){
    const updates=el("div","case-updates");
    updates.innerHTML="<h3>Additional information already added</h3>";
    c.updates.forEach(u=>updates.appendChild(el("div","update-item",`<p>${esc(u.text)}</p><small>${formatDateTime(u.createdAt)}</small>`)));
    box.appendChild(updates);
  }

  const optional=el("details","optional-expert-update");
  optional.innerHTML="<summary>Add more information <span>Optional</span></summary>";
  const add=answerStep({
    eyebrow:"Optional update",
    question:"Is there anything else you want to add to this review?",
    value:"",
    help:"Only add something if it genuinely helps the expert understand the case.",
    previous:null,continueLabel:"Attach this information",allowEmpty:false,
    onContinue:val=>{
      addCaseUpdate(c.id,val);
      const notice=el("div","inline-confirmation","✓ Information attached to this Expert Review.");
      optional.prepend(notice);
      optional.open=false;
    }
  });
  optional.appendChild(add.box);box.appendChild(optional);

  const actions=el("div","action-row journey-end-actions");
  actions.append(
    button("Back to Expert Reviews","secondary-button",()=>go("expert")),
    button("Return Home","neutral-button",()=>go("home"))
  );
  box.appendChild(actions);p.appendChild(box);return p;
}

export function notifications(){
  const s=getState(),p=page();p.classList.add("narrow-page");p.appendChild(back(()=>goBack("home")));
  const box=panel("list-panel");box.innerHTML="<p class='eyebrow'>Notifications</p><h1>Tennis Growth notifications</h1>";
  s.notifications.forEach(n=>{const item=el("button","notification-item"+(n.read?"":" unread"),`<span>${esc(n.message)}</span><small>${n.read?"Read":"Unread"} · ${new Date(n.createdAt).toLocaleString()}</small>`);item.onclick=()=>{setState({notifications:getState().notifications.map(x=>x.id===n.id?{...x,read:true}:x)});if(n.linkedCaseId)go("expert-case",n.linkedCaseId);};box.appendChild(item);});p.appendChild(box);return p;
}

function planSection(title,statuses,items,highlightId,collapsed=false){
  const details=el("details","plan-section");
  if(!collapsed) details.open=true;
  const summary=document.createElement("summary");
  summary.innerHTML=`<span>${title}</span><strong>${items.length}</strong>`;
  details.appendChild(summary);

  const body=el("div","plan-section-body");
  if(!items.length) body.appendChild(el("p","empty-state","No actions in this section."));

  items.forEach(a=>{
    const item=el("div","plan-item detailed-plan-item"+(a.id===highlightId?" newly-added":""));
    item.id=`plan-${a.id}`;
    item.innerHTML=`
      <div class="plan-main">
        <strong>${esc(a.title)}</strong>
        <p>${esc(a.why||"")}</p>
        <div class="plan-meta">
          <span>${esc(a.source||"Tennis Growth")}</span>
          <span>Added ${formatDateTime(a.createdAt)}</span>
          <span>Priority: ${esc(a.priority||"Medium")}</span>
          <span>Timeframe: ${esc(a.timeframe||"Next 30 days")}</span>
          ${a.completedAt?`<span>Completed ${formatDateTime(a.completedAt)}</span>`:""}
        </div>
      </div>`;

    const select=document.createElement("select");
    ["To Do","In Progress","Paused","Completed"].forEach(v=>{
      const o=document.createElement("option");o.textContent=v;o.selected=a.status===v;select.appendChild(o);
    });
    select.onchange=()=>{
      const before=a.status,next=select.value;
      updatePlanAction(a.id,{status:next});
      if(next==="Completed"&&before!=="Completed"&&!getState().progress.some(pr=>pr.actionId===a.id)){
        setState({progress:[{
          id:"P-"+Date.now(),actionId:a.id,title:a.title,outcome:"",blockers:"",lesson:"",nextStep:"",financialImpact:"",hoursImpact:"",customersImpact:"",createdAt:new Date().toISOString()
        },...getState().progress]});
      }
    };
    item.appendChild(select);body.appendChild(item);
  });
  details.appendChild(body);return details;
}

function renderPlanCard(a,highlightId){
  const item=el("div","plan-item detailed-plan-item"+(a.id===highlightId?" newly-added":""));
  item.id=`plan-${a.id}`;
  item.innerHTML=`<div class="plan-main"><strong>${esc(a.title)}</strong><p>${esc(a.why||"")}</p>
    <div class="plan-meta"><span>${esc(a.source||"Tennis Growth")}</span><span>Priority: ${esc(a.priority||"Medium")}</span><span>${esc(a.timeframe||"Next 30 days")}</span>${a.completedAt?`<span>Completed ${formatDateTime(a.completedAt)}</span>`:""}</div></div>`;
  const select=document.createElement("select");
  ["To Do","In Progress","Paused","Completed"].forEach(v=>{const o=document.createElement("option");o.textContent=v;o.selected=a.status===v;select.appendChild(o);});
  select.onchange=()=>{
    const before=a.status,next=select.value;updatePlanAction(a.id,{status:next});
    if(next==="Completed"&&before!=="Completed"&&!getState().progress.some(pr=>pr.actionId===a.id)){
      setState({progress:[{id:"P-"+Date.now(),actionId:a.id,title:a.title,outcome:"",blockers:"",lesson:"",nextStep:"",financialImpact:"",hoursImpact:"",customersImpact:"",createdAt:new Date().toISOString()},...getState().progress]});
    }
  };
  item.appendChild(select);return item;
}

export function plan(highlightId=""){
  const s=getState(),p=page();p.classList.add("narrow-page");p.appendChild(back(()=>goBack("home")));
  const groups={
    "To Do":s.plan.filter(a=>a.status==="To Do"),
    "In Progress":s.plan.filter(a=>a.status==="In Progress"),
    "Paused":s.plan.filter(a=>a.status==="Paused"),
    "Completed":s.plan.filter(a=>a.status==="Completed")
  };
  const active=groups["To Do"].length+groups["In Progress"].length+groups["Paused"].length;
  const selected=s.settings.planView||"To Do";

  const head=panel("plan-dashboard status-dashboard");
  head.innerHTML=`<p class="eyebrow">My Plan</p><h1>${active} Active ${active===1?"Action":"Actions"}</h1><p>Choose a status to see only the actions that matter right now.</p>`;
  const tabs=el("div","status-summary-grid plan-status-grid");
  [["To Do","amber"],["In Progress","blue"],["Paused","neutral"],["Completed","green"]].forEach(([label,tone])=>{
    const b=el("button",`status-summary-card tone-${tone} ${selected===label?"is-active":""}`,`<strong>${groups[label].length}</strong><span>${label}</span>`);
    b.onclick=()=>setState({settings:{...getState().settings,planView:label}});
    tabs.appendChild(b);
  });
  head.appendChild(tabs);
  if(highlightId) head.appendChild(el("div","success-banner","✓ Added to My Plan. The new action is highlighted below."));
  p.appendChild(head);

  const current=panel("list-panel selected-plan-section");
  current.innerHTML=`<div class="section-heading-row"><div><p class="eyebrow">Current view</p><h2>${selected}</h2></div></div>`;
  if(!groups[selected].length) current.appendChild(el("div","empty-status-card",`<strong>No ${selected.toLowerCase()} actions</strong><span>This section is clear.</span>`));
  groups[selected].forEach(a=>current.appendChild(renderPlanCard(a,highlightId)));
  p.appendChild(current);

  const add=el("details","add-action-drawer");
  add.innerHTML="<summary>Create another action <span>Optional</span></summary>";
  add.appendChild(el("p","section-intro","Most actions should come from your assessments or Expert Review. Use this only when you deliberately want to add your own action."));

  const own=el("div","custom-action");
  own.innerHTML="<h3>Create my own action</h3>";
  const title=field("What will you do?"),why=field("Why does this matter?"),measure=field("How will you know if it worked?");
  [title,why,measure].forEach(f=>f.wrap.appendChild(micButton(f.input)));
  const priority=document.createElement("select");["High","Medium","Low"].forEach(v=>{const o=document.createElement("option");o.textContent=v;priority.appendChild(o);});
  const timeframe=document.createElement("select");["This week","Next 30 days","Next 3 months"].forEach(v=>{const o=document.createElement("option");o.textContent=v;timeframe.appendChild(o);});
  own.append(title.wrap,why.wrap,measure.wrap,el("label","field-group","<span>Priority</span>"),priority,el("label","field-group","<span>Timeframe</span>"),timeframe);
  own.appendChild(button("Add my action","primary-button",()=>{
    if(!title.input.value.trim()) return;
    const added=addPlanAction(title.input.value.trim(),why.input.value.trim(),"User-created action",measure.input.value.trim(),{priority:priority.value,timeframe:timeframe.value});
    go("plan",added.id);
  }));
  add.appendChild(own);p.appendChild(add);

  if(highlightId) setTimeout(()=>document.getElementById(`plan-${highlightId}`)?.scrollIntoView({behavior:"smooth",block:"center"}),60);
  return p;
}

export function progress(){
  const s=getState(),p=page();p.classList.add("narrow-page");p.appendChild(back(()=>goBack("home")));
  const completed=s.plan.filter(a=>a.status==="Completed");
  const inProgress=s.plan.filter(a=>a.status==="In Progress").length;
  const active=s.plan.filter(a=>a.status!=="Completed").length;
  const completionRate=s.plan.length?completed.length/s.plan.length*100:0;
  const reviewed=s.progress.filter(x=>x.outcome||x.lesson||x.nextStep).length;

  const financialImpact=s.progress.reduce((sum,x)=>sum+Number(x.financialImpact||0),0);
  const hoursImpact=s.progress.reduce((sum,x)=>sum+Number(x.hoursImpact||0),0);
  const customersImpact=s.progress.reduce((sum,x)=>sum+Number(x.customersImpact||0),0);

  const summary=panel("progress-hero-dashboard");
  summary.innerHTML=`<p class="eyebrow">My Progress</p><h1>See the outcomes, not just the activity</h1>
    <p>Completed actions matter most when you can see what changed as a result.</p>
    <div class="progress-kpis large-kpis">
      <div class="tone-blue"><strong>${active}</strong><span>Active actions</span></div>
      <div class="tone-green"><strong>${completed.length}</strong><span>Completed</span></div>
      <div class="tone-amber"><strong>${inProgress}</strong><span>In progress</span></div>
      <div class="tone-green"><strong>${completionRate.toFixed(0)}%</strong><span>Plan completion</span></div>
    </div>
    <div class="progress-ring-row">
      <div class="progress-ring" style="--progress:${Math.min(100,completionRate)}"><div><strong>${completionRate.toFixed(0)}%</strong><span>complete</span></div></div>
      <div><h2>Progress snapshot</h2><p>${completed.length?`You have completed ${completed.length} ${completed.length===1?"action":"actions"}. Record the outcome so Tennis Growth can show what those actions actually achieved.`:"Complete an action in My Plan and it will appear here as part of your progress record."}</p></div>
    </div>`;
  p.appendChild(summary);

  const outcomePanel=panel("impact-dashboard");
  outcomePanel.innerHTML=`<p class="eyebrow">Recorded business impact</p><h2>What your completed actions have produced</h2>
    <p class="section-intro">These figures only use outcomes you have explicitly recorded. Tennis Growth does not invent impact.</p>
    <div class="impact-kpis">
      <div><span>Financial impact recorded</span><strong>${financialImpact?`£${financialImpact.toLocaleString(undefined,{maximumFractionDigits:0})}`:"Not recorded yet"}</strong></div>
      <div><span>Weekly hours gained / saved</span><strong>${hoursImpact?`${hoursImpact.toFixed(1)}h`:"Not recorded yet"}</strong></div>
      <div><span>Customers / participants gained</span><strong>${customersImpact?customersImpact.toFixed(0):"Not recorded yet"}</strong></div>
      <div><span>Progress reviews completed</span><strong>${reviewed}</strong></div>
    </div>`;
  p.appendChild(outcomePanel);

  const grid=el("div","progress-section-grid");
  const achievements=panel("progress-section");
  achievements.innerHTML="<p class='eyebrow'>Recent achievements</p><h2>Completed actions</h2>";
  if(!completed.length) achievements.appendChild(el("p","empty-state","No completed actions yet."));
  completed.slice(0,5).forEach(a=>achievements.appendChild(el("div","achievement-card",`<strong>${esc(a.title)}</strong><span>${esc(a.source||"Tennis Growth")}</span><small>${formatDateTime(a.completedAt)}</small>`)));

  const impact=panel("progress-section");
  const latestReviewed=s.progress.find(x=>x.outcome||x.lesson||x.nextStep);
  impact.innerHTML=`<p class="eyebrow">Latest outcome</p><h2>What changed?</h2>
    ${latestReviewed?`<div class="outcome-highlight"><strong>${esc(latestReviewed.title)}</strong><p>${esc(latestReviewed.outcome||"Outcome recorded.")}</p></div>`:`<p>No outcome has been recorded yet. Complete an action and capture what changed.</p>`}`;
  grid.append(achievements,impact);p.appendChild(grid);

  const reviews=el("details","progress-review-drawer");
  reviews.innerHTML=`<summary>Record or update business outcomes <span>${reviewed} reviewed</span></summary>`;
  const box=el("div","progress-review-list");
  if(!s.progress.length) box.appendChild(el("p","empty-state","Complete an action in My Plan to start recording progress."));
  s.progress.forEach(pr=>{
    const item=el("div","progress-item",`<strong>${esc(pr.title)}</strong>`);
    [
      ["outcome","What changed after you took this action?",pr.outcome,"textarea"],
      ["financialImpact","Financial impact (£), if measurable",pr.financialImpact,"number"],
      ["hoursImpact","Weekly hours gained or saved, if measurable",pr.hoursImpact,"number"],
      ["customersImpact","Customers / participants gained, if measurable",pr.customersImpact,"number"],
      ["blockers","What blocked or slowed progress?",pr.blockers,"textarea"],
      ["lesson","What did you learn?",pr.lesson,"textarea"],
      ["nextStep","What is the next best step?",pr.nextStep,"textarea"]
    ].forEach(([key,label,value,inputType])=>{
      const f=field(label,value,inputType==="number"?"input":"textarea");
      if(inputType==="number"){f.input.type="number";f.input.min="0";f.input.step="0.01";}
      f.wrap.appendChild(micButton(f.input));item.appendChild(f.wrap);f.input.dataset.key=key;
    });
    item.appendChild(button("Save progress review","primary-button",()=>{
      const values={};
      item.querySelectorAll("textarea,input").forEach(x=>{
        if(x.dataset.key) values[x.dataset.key]=x.value.trim();
      });
      setState({progress:getState().progress.map(x=>x.id===pr.id?{...x,...values}:x)});
    }));
    box.appendChild(item);
  });
  reviews.appendChild(box);p.appendChild(reviews);
  p.appendChild(button("Return Home","neutral-button",()=>go("home")));return p;
}

export function assessmentHistory(type){
  const s=getState(),p=page();p.classList.add("narrow-page");
  p.appendChild(back(()=>goBack("choose")));
  const list=panel("list-panel");
  const title={solve:"Solve a Problem",opportunities:"Find Opportunities",review:"Review My Business",numbers:"Understand My Numbers"}[type]||"Assessments";
  list.innerHTML=`<p class="eyebrow">Previous assessments</p><h1>${title}</h1>`;
  const items=(s.assessmentHistory?.[type]||[]);
  if(!items.length) list.appendChild(el("p","","No archived assessments yet."));
  items.forEach(item=>{
    const card=el("div","history-item",`<strong>${formatDateTime(item.createdAt)}</strong><span>Saved previous assessment</span>`);
    list.appendChild(card);
  });
  p.appendChild(list);return p;
}
