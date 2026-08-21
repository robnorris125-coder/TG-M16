const KEY = "tg2_migration_001";

const initial = {
  role: "independent_coach",
  onboardingComplete: false,
  account: {
    exists:false, signedIn:false, name:"", email:"", provider:"local-test",
    createdAt:"", lastSignedInAt:""
  },
  onboarding: {
    step:0, role:"", businessName:"", location:"", customers:"",
    weeklyHours:"", venues:"", courts:"", coaches:"", pricing:"",
    mainPriority:""
  },
  settings: {
    
    voiceName: "", testPersona: "actual", planView: "To Do", expertView: "In Progress", homeMessage: ""
  },
  profile: {
    contactName:"", email:"", businessName:"", location:"",
    venues:"", courts:"", coaches:"", customers:"",
    weeklyHours:"", pricing:"", priority:"", notes:""
  },
  profileEdit: { section: "", step: 0, draft: {} },
  help: { step: 0, answers: {} },
  solve: { step: 0, problem: "", desired: "", context: "", constraints: "", timing: "", editReturn: false },
  opportunity: {
    step: 0, area: "", areaLabel: "", current: "", desired: "", gap: "", timing: "", constraints: "", editReturn: false,
    completionChoice: "", lastPlanId: "",
    assessment: {weeklyHours:"",targetHours:"",active:"",inactive:"",retention:"",capacity:"",filled:"",privateClients:"",groupClients:""}
  },
  review: { step: 0, mode: "", area: "", strength: "", concern: "", evidence: "", priority: "", extra: "", quickScores: {}, editReturn: false },
  reviewHistory: [],
  numbers: { primary: "", rate: "", capacity: "", mode: "quick", customers: "", retention: "", targetHours: "", workingWeeks: "46", showResults:false, chartView:"bar", retentionStart:"", retentionNew:"", retentionEnd:"", component1:"", component2:"", component3:"" },
  assessmentHistory: {
    solve: [],
    opportunities: [],
    review: [],
    numbers: []
  },
  expertCases: [],
  plan: [],
  progress: [],
  notifications: [
    { id: "welcome", message: "Welcome to Tennis Growth 2.0. Your Business Profile will build as you use the platform.", read: false, createdAt: new Date().toISOString() }
  ]
};

function clone(obj){ return JSON.parse(JSON.stringify(obj)); }

function mergeInitial(parsed){
  return {
    ...clone(initial),
    ...parsed,
    settings: {...initial.settings, ...(parsed.settings || {})},
    account: {...initial.account, ...(parsed.account || {})},
    onboarding: {...initial.onboarding, ...(parsed.onboarding || {})},
    profile: {...initial.profile, ...(parsed.profile || {})},
    profileEdit: {...initial.profileEdit, ...(parsed.profileEdit || {})},
    help: {...initial.help, ...(parsed.help || {})},
    solve: {...initial.solve, ...(parsed.solve || {})},
    opportunity: {
      ...initial.opportunity,
      ...(parsed.opportunity || {}),
      assessment: {...initial.opportunity.assessment, ...((parsed.opportunity||{}).assessment || {})}
    },
    review: {...initial.review, ...(parsed.review || {})},
    numbers: {...initial.numbers, ...(parsed.numbers || {})},
    assessmentHistory: {
      ...initial.assessmentHistory,
      ...(parsed.assessmentHistory || {})
    }
  };
}

function load(){
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? mergeInitial(JSON.parse(raw)) : clone(initial);
  } catch {
    return clone(initial);
  }
}

let state = load();
const listeners = new Set();

export function getState(){ return state; }

export function setState(patch, {notify=true}={}){
  state = {...state, ...patch};
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  if(notify) listeners.forEach(fn => fn());
}

export function setNested(key, patch){
  setState({[key]: {...state[key], ...patch}});
}

export function subscribe(fn){
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function addNotification(message, linkedCaseId=""){
  const n = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    message, linkedCaseId, read:false, createdAt:new Date().toISOString()
  };
  setState({notifications:[n,...state.notifications]});
}

export function archiveAssessment(type, snapshot){
  if(!snapshot) return;
  const history = state.assessmentHistory || {};
  const current = history[type] || [];
  const entry = {
    id: `${type}-${Date.now()}`,
    createdAt: new Date().toISOString(),
    snapshot: clone(snapshot)
  };
  setState({assessmentHistory:{...history,[type]:[entry,...current]}});
}

export function clearJourney(type){
  if(!(type in initial)) return;
  setState({[type]:clone(initial[type])});
}

export function resetJourney(key){ clearJourney(key); }

export function initialFor(key){ return clone(initial[key]); }
