export const OPPORTUNITY_AREAS = {
  independent_coach:[["coach-customers","Customers & retention"],["coach-hours","Coaching hours & capacity"],["coach-pricing","Pricing & income"],["coach-groups","Programme mix & group coaching"]],
  head_coach:[["head-programme","Programme performance"],["head-retention","Customers & retention"],["head-team","Coaching team & delivery"],["head-capacity","Revenue & capacity"]],
  business_owner:[["owner-revenue","Revenue & utilisation"],["owner-retention","Customers & retention"],["owner-team","Staffing & owner dependency"],["owner-sites","Venue / site performance"]],
  committee:[["committee-membership","Membership & participation"],["committee-facility","Facilities & utilisation"],["committee-coaching","Coaching provision"],["committee-priority","Club priorities & governance"]]
};

export const REVIEW_FRAMEWORKS = {};

const riskPatterns=[/safeguard/i,/legal/i,/disciplin/i,/complaint/i,/harass/i,/bully/i,/violence/i,/dismiss/i,/employment dispute/i,/contract dispute/i,/injur/i,/medical/i,/insurance claim/i,/fraud/i,/planning permission/i,/governance dispute/i,/serious conflict/i];
const vagueExact=/^(don't know|dont know|not sure|maybe|better|more|less|improve|grow|fix it|soon|n\/a|na)$/i;
const vaguePhrases=[/various things/i,/different things/i,/several things happening/i,/many different things/i,/generally better/i,/variety of issues/i,/number of factors/i,/things need considering/i,/everything worked better/i,/whole situation/i];

function meaningful(text,minWords=2){
  const t=String(text||"").trim();
  if(!t||vagueExact.test(t)||vaguePhrases.some(rx=>rx.test(t))) return false;
  return t.split(/\s+/).filter(Boolean).length>=minWords;
}

export function requiresExpertJudgement(text=""){return riskPatterns.some(rx=>rx.test(text));}

export function classifySolve({problem="",desired="",context="",constraints="",timing=""},role){
  const all=[problem,desired,context,constraints,timing].join(" ");
  if(requiresExpertJudgement(all)) return {band:"red",label:"Ready for Expert Review",title:"This needs expert judgement",why:"The issue includes legal, safeguarding, serious people-risk or structural consequences that should not be reduced to an automated recommendation.",next:"Request Expert Review. Everything you have already entered will carry into the case.",measure:"Agree the right success measure once the intervention is clear."};

  const quality=[meaningful(problem,3),meaningful(desired,3),meaningful(context,2),meaningful(constraints,2),meaningful(timing,1)];
  if(quality.filter(Boolean).length<4) return {band:"amber",label:"More context needed",title:"The issue is not defined well enough yet",why:"A reliable next step needs a clearer current situation, desired outcome and the context that affects the decision.",next:"Tighten the missing information before acting, or use Expert Review if the issue is time-sensitive.",measure:"Define one observable outcome before choosing an intervention."};

  return {band:"green",label:"Clear next move",title:"The problem is defined well enough to test one action",why:"You have described a current issue, a desired outcome and enough relevant context to test a focused business action.",next:"Choose one action directly linked to the stated gap, set a short review point and change one variable at a time.",measure:"Track one observable measure tied to the outcome you want."};
}

export function classifyOpportunity(data,role,areaLabel){
  const all=[data.current,data.desired,data.gap,data.timing,data.constraints,areaLabel].join(" ");
  if(requiresExpertJudgement(all)) return {band:"red",label:"Ready for Expert Review",title:"This opportunity needs expert judgement",why:"The opportunity includes risk or consequences that require contextual judgement rather than a generic growth recommendation.",next:"Use the opportunity summary as the Expert Review brief.",measure:"Agree the commercial and operational measures before implementation."};

  const quality=[meaningful(data.current,2),meaningful(data.desired,2),meaningful(data.gap,2),meaningful(data.timing,1),meaningful(data.constraints,2)];
  if(quality.filter(Boolean).length<4) return {band:"amber",label:"Opportunity not yet qualified",title:"The opportunity needs a clearer gap",why:"A credible opportunity needs a clear current position, desired position, gap, timing and practical constraints.",next:"Tighten the missing information before deciding what to do.",measure:"Use the stated gap as the first measure."};

  return {band:"green",label:"Opportunity defined",title:"The opportunity is clear enough to test",why:"You have defined where you are, where you want to get to, the gap and what may limit progress.",next:"Choose the smallest commercially meaningful action that can move the gap, then review the result before adding more activity.",measure:"Measure movement in the stated gap over the chosen timescale."};
}

export function reviewAssessment({area,strength,concern,evidence,priority},role){
  const all=[area,strength,concern,evidence,priority].join(" ");
  if(requiresExpertJudgement(all)) return {band:"red",label:"Ready for Expert Review",title:"This area needs judgement, not a generic score",why:"The issue includes consequences or stakeholder risk that need context.",next:"Use the review summary as the Expert Review brief."};
  if(!meaningful(concern,2)||!meaningful(evidence,2)||!meaningful(priority,2)) return {band:"amber",label:"Evidence gap",title:"The concern is not supported strongly enough yet",why:"Before changing the business, establish enough evidence to confirm the issue and define what better looks like.",next:"Collect the minimum evidence needed to confirm whether this is genuinely the priority."};
  return {band:"green",label:"Priority identified",title:"This is defined well enough to move forward",why:"You have a clear concern, supporting evidence and a view of what better should look like.",next:"Turn the priority into one action and one measure rather than a broad improvement project."};
}

export function opportunityQuestions(){
  return [["current","What is happening now in this area?"],["desired","What would you most like to improve?"],["gap","What is the gap between the current and desired position?"],["timing","When do you want to make progress?"],["constraints","What have you tried already, or what could limit progress?"]];
}

export function inferOpportunityThemes(state){
  const role=state.role,n=state.numbers||{},p=state.profile||{},results=[];
  const current=Number(n.primary||0),capacity=Number(n.capacity||0),rate=Number(n.rate||0),weeks=Math.max(1,Math.min(52,Number(n.workingWeeks||46))),unused=Math.max(0,capacity-current);

  if(capacity>0&&unused>0) results.push({id:"capacity",title:role==="committee"?"Use spare court capacity":role==="head_coach"?"Use spare programme capacity":"Fill unused capacity",why:`You have ${unused.toFixed(1)} unused hours inside the capacity you entered.`,impact:rate>0?`At your current average value, that represents up to £${Math.round(unused*rate*weeks).toLocaleString()} across ${weeks} working weeks.`:"Spare capacity is visible from your figures."});
  if(Number(p.customers||0)>0) results.push({id:"retention",title:role==="committee"?"Increase member participation and retention":"Improve retention",why:"You already have an active customer, player or member base, so protecting repeat engagement may be faster than relying only on acquisition.",impact:"Retention improvements compound without needing equivalent acquisition growth."});
  if(String(p.pricing||"").trim()) results.push({id:"pricing",title:"Review commercial value",why:"Pricing or income context is already stored in your Business Profile.",impact:"Improving value per used hour may increase results without requiring the same increase in capacity."});
  return results.slice(0,3);
}
