import {getState,setState} from "./store.js";
import {EXPERT_REVIEW_SLA_HOURS} from "./config.js";

export const EXPERT_STATUSES = ["Submitted","In Review","Information Required","Completed"];

export function createExpertCase(sourceJourney, summary, context){
  const state=getState();
  const now=new Date();
  const expected=new Date(now.getTime()+EXPERT_REVIEW_SLA_HOURS*60*60*1000);
  const id="TG-"+Date.now();
  const item={
    id,
    sourceJourney,
    summary,
    context,
    role:state.role,
    status:"Submitted",
    createdAt:now.toISOString(),
    updatedAt:now.toISOString(),
    expectedAt:expected.toISOString(),
    updates:[],
    response:""
  };
  const notification={
    id:"N-"+Date.now(),
    message:"Your Expert Review has been submitted.",
    linkedCaseId:id,
    read:false,
    createdAt:now.toISOString()
  };
  setState({
    expertCases:[item,...state.expertCases],
    notifications:[notification,...state.notifications]
  });
  return item;
}

export function addCaseUpdate(caseId, text){
  const state=getState();
  const now=new Date().toISOString();
  const cases=state.expertCases.map(c=>c.id===caseId
    ? {...c,updatedAt:now,updates:[...c.updates,{text,createdAt:now}]}
    : c);
  setState({expertCases:cases});
}

export function addPlanAction(title, why, source, measure="", options={}){
  const state=getState();
  const now=new Date().toISOString();
  const item={
    id:"A-"+Date.now(),
    title,
    why,
    source,
    measure,
    status:"To Do",
    priority:options.priority || "Medium",
    timeframe:options.timeframe || "Next 30 days",
    targetDate:options.targetDate || "",
    createdAt:now,
    completedAt:""
  };
  setState({plan:[item,...state.plan]});
  return item;
}

export function updatePlanAction(id, patch){
  const state=getState();
  const now=new Date().toISOString();
  const plan=state.plan.map(a=>{
    if(a.id!==id) return a;
    const next={...a,...patch};
    if(patch.status==="Completed" && a.status!=="Completed") next.completedAt=now;
    if(patch.status && patch.status!=="Completed") next.completedAt="";
    return next;
  });
  setState({plan});
  return plan.find(a=>a.id===id);
}
