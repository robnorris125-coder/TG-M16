export const BUILD = "TG2 MIGRATION 014 ACCOUNT ONBOARDING CONNECTED USER JOURNEY";

export const ROLES = {
  independent_coach: {
    id: "independent_coach",
    label: "Independent Coach",
    image: "coach.jpg",
    homeIntro: "Build a stronger coaching business with clearer priorities, better use of your time and more control over growth.",
    reviewAreas: ["Customers & retention", "Pricing & income", "Weekly capacity", "Programme mix"],
    numberLabels: { primary: "Weekly coaching hours", secondary: "Average hourly revenue", capacity: "Available coaching hours" }
  },
  head_coach: {
    id: "head_coach",
    label: "Head Coach / Director of Tennis",
    image: "head-coach.jpg",
    homeIntro: "Improve programme performance, team effectiveness, customer retention and the commercial strength of your tennis operation.",
    reviewAreas: ["Programme performance", "Customers & retention", "Coaching team", "Revenue & capacity"],
    numberLabels: { primary: "Programme hours", secondary: "Average revenue per programme hour", capacity: "Available programme hours" }
  },
  business_owner: {
    id: "business_owner",
    label: "Business Owner / Operator",
    image: "owner.jpg",
    homeIntro: "Understand where the business is performing, where value is being lost and where the strongest commercial opportunities sit.",
    reviewAreas: ["Revenue & utilisation", "Customers & retention", "Staffing & operations", "Commercial performance"],
    numberLabels: { primary: "Used court / service hours", secondary: "Average revenue per used hour", capacity: "Available capacity hours" }
  },
  committee: {
    id: "committee",
    label: "Chair / Committee Member",
    image: "committee.jpg",
    homeIntro: "Make better club decisions around membership, participation, facilities, coaching provision and long-term sustainability.",
    reviewAreas: ["Membership & participation", "Facilities & utilisation", "Coaching provision", "Club direction"],
    numberLabels: { primary: "Active participation hours", secondary: "Average income per active hour", capacity: "Available court hours" }
  }
};

export const NAV_ITEMS = [
  ["home","Home"],
  ["solve","Solve a Problem"],
  ["opportunities","Find Opportunities"],
  ["review","Review My Business"],
  ["numbers","Understand My Numbers"]
];

export const HELP_QUESTIONS = [
  {
    id: "need",
    title: "What do you need most right now?",
    options: [
      ["fix","I have a specific problem I need to solve"],
      ["grow","I want to find ways to improve or grow"],
      ["review","I need a wider view of how things are going"],
      ["numbers","I need to understand what my numbers are telling me"]
    ]
  },
  {
    id: "area",
    title: "Which area matters most?"
  },
  {
    id: "timing",
    title: "When do you want to make progress?",
    options: [
      ["now","As soon as possible"],
      ["month","Within the next month"],
      ["quarter","Within the next three months"],
      ["explore","I am exploring what to do next"]
    ]
  }
];

export function helpRecommendation(answers) {
  const need=answers.need||"", area=answers.area||"", timing=answers.timing||"";
  const scores={solve:0,opportunities:0,review:0,numbers:0};

  if(need==="fix") scores.solve+=5;
  if(need==="grow") scores.opportunities+=5;
  if(need==="review") scores.review+=5;
  if(need==="numbers") scores.numbers+=5;

  if(area==="a0"){scores.solve+=2;scores.review+=1;}
  if(area==="a1"){scores.opportunities+=3;scores.review+=1;}
  if(area==="a2"){scores.review+=3;scores.solve+=1;}
  if(area==="a3"){scores.numbers+=3;scores.opportunities+=1;}

  if(timing==="now"){scores.solve+=3;scores.numbers+=1;}
  if(timing==="month"){scores.solve+=1;scores.opportunities+=2;scores.review+=1;}
  if(timing==="quarter"){scores.opportunities+=3;scores.review+=1;}
  if(timing==="explore"){scores.review+=3;scores.opportunities+=2;}

  const winner=Object.entries(scores).sort((a,b)=>b[1]-a[1])[0][0];
  return {
    solve:["solve","Solve a Problem","You have a current issue and your answers point towards making a clear near-term decision."],
    opportunities:["opportunities","Find Opportunities","Your answers are forward-looking and point towards growth or improvement potential you may not be fully capturing yet."],
    review:["review","Review My Business","Your answers suggest you need a clearer picture of where things stand today before deciding what to change."],
    numbers:["numbers","Understand My Numbers","Your answers suggest the strongest starting point is objective evidence about current performance, capacity and potential."]
  }[winner];
}


export const V161_OPPORTUNITY_CARDS = {
  independent_coach: [
    {id:"coach-growth",title:"Grow My Coaching Business",desc:"Hours, customers, private coaching, referrals and realistic income growth."},
    {id:"coach-clients",title:"Find More Customers",desc:"Warm contacts, inactive players, referrals and conversion opportunities."},
    {id:"coach-capacity",title:"Use My Time Better",desc:"Court access, available hours, private/group mix and diary capacity."},
    {id:"coach-value",title:"Increase My Value",desc:"Pricing, product mix and earning more from the hours you already have."}
  ],
  head_coach: [
    {id:"head-programme",title:"Grow the Coaching Programme",desc:"Programme demand, capacity, retention and new session opportunities."},
    {id:"head-progression",title:"Improve Player Progression",desc:"Pathway movement, retention and the next appropriate playing opportunity."},
    {id:"head-team",title:"Strengthen the Coaching Team",desc:"Coach capacity, recruitment, delivery consistency and staffing gaps."},
    {id:"head-courts",title:"Use Courts Better",desc:"Peak and off-peak utilisation, programme pressure and spare capacity."}
  ],
  business_owner: [
    {id:"owner-profit",title:"Improve Profitability",desc:"Revenue, margin, staffing leverage and where profit may be leaking."},
    {id:"owner-sites",title:"Compare Venue Performance",desc:"Site-to-site differences in revenue, retention, utilisation and staffing."},
    {id:"owner-growth",title:"Grow the Customer Base",desc:"Acquisition, reactivation, conversion and retention opportunities."},
    {id:"owner-dependency",title:"Reduce Owner Dependency",desc:"Where the business relies too heavily on your own delivery or decisions."}
  ],
  committee: [
    {id:"committee-members",title:"Grow and Retain Members",desc:"Membership growth, retention, engagement and conversion opportunities."},
    {id:"committee-facility",title:"Use the Facility Better",desc:"Court utilisation, access pressure and where capacity is being wasted."},
    {id:"committee-coaching",title:"Measure Coaching Contribution",desc:"How coaching supports membership, participation and club growth."},
    {id:"committee-priority",title:"Set Better Club Priorities",desc:"Where the club should focus first based on evidence, not preference."}
  ]
};

export const PROFILE_SECTIONS = {
  independent_coach: [
    ["business","Business basics",["businessName","venues","courts"]],
    ["customers","Customers & programme",["customers","weeklyHours"]],
    ["commercial","Commercial context",["pricing"]],
    ["direction","Priorities",["priority","notes"]]
  ],
  head_coach: [
    ["business","Programme context",["businessName","venues","courts","coaches"]],
    ["customers","Players & programme",["customers","weeklyHours"]],
    ["commercial","Commercial context",["pricing"]],
    ["direction","Leadership priorities",["priority","notes"]]
  ],
  business_owner: [
    ["business","Business structure",["businessName","venues","courts","coaches"]],
    ["customers","Customers & utilisation",["customers","weeklyHours"]],
    ["commercial","Commercial context",["pricing"]],
    ["direction","Commercial priorities",["priority","notes"]]
  ],
  committee: [
    ["business","Club context",["businessName","venues","courts"]],
    ["customers","Members & participation",["customers","weeklyHours"]],
    ["commercial","Financial / pricing context",["pricing"]],
    ["direction","Committee priorities",["priority","notes"]]
  ]
};

export const SUGGESTED_ACTIONS = {
  independent_coach: [
    ["Contact 10 warm or inactive customers","Reactivation is usually faster to test than cold acquisition.","Replies, bookings and coaching hours created"],
    ["Protect one weekly business-development block","Growth stalls when all available time is consumed by delivery.","Business-development actions completed each week"],
    ["Review private and group coaching mix","The same hours can produce different customer reach and commercial value.","Revenue and customers served per coaching hour"]
  ],
  head_coach: [
    ["Review the three weakest-utilised programme slots","Low utilisation can hide underneath an otherwise busy programme.","Fill level and revenue in the selected slots"],
    ["Identify one delivery task to move away from the Head Coach","Leadership capacity is lost when the role becomes the default solution for everything.","Hours released for programme leadership"],
    ["Review customer drop-off at the next progression point","Retention problems often occur between programme stages rather than inside sessions.","Progression and renewal rate"]
  ],
  business_owner: [
    ["Compare utilisation and revenue across operating periods","Averages can hide where capacity and value are being lost.","Revenue and utilisation by period or venue"],
    ["List activities that still depend on the owner","Owner dependency limits scale and increases operating risk.","Number of repeatable tasks delegated or systemised"],
    ["Review the weakest customer-retention point","Acquisition is expensive when avoidable churn remains unresolved.","Retention and repeat purchase"]
  ],
  committee: [
    ["Agree one evidence-led club priority","Too many simultaneous committee priorities dilute delivery.","One owned priority with an agreed measure"],
    ["Review off-peak court utilisation","Unused facility capacity may offer growth without new capital spend.","Off-peak utilisation"],
    ["Review the contribution of coaching to membership","Coaching should support participation, progression and club sustainability.","Coaching participants converting or retaining as members"]
  ]
};


export const HOME_CARD_IMAGES = {
  independent_coach: {
    solve:"v161-independent_coach-solve.jpg",
    opportunities:"v161-independent_coach-opps.jpg",
    review:"v161-independent_coach-review.jpg",
    numbers:"v161-independent_coach-plan.jpg"
  },
  head_coach: {
    solve:"v161-head_coach-solve.jpg",
    opportunities:"v161-head_coach-opps.jpg",
    review:"v161-head_coach-review.jpg",
    numbers:"v161-head_coach-plan.jpg"
  },
  business_owner: {
    solve:"v161-business_owner-solve.jpg",
    opportunities:"v161-business_owner-opps.jpg",
    review:"v161-business_owner-review.jpg",
    numbers:"v161-business_owner-plan.jpg"
  },
  committee: {
    solve:"v161-committee-solve.jpg",
    opportunities:"v161-committee-opps.jpg",
    review:"v161-committee-review.jpg",
    numbers:"v161-committee-plan.jpg"
  }
};

export const HERO_IMAGES = {
  independent_coach:"opportunity.jpg",
  head_coach:"head-coach.jpg",
  business_owner:"owner.jpg",
  committee:"committee.jpg"
};


export const HOME_JOURNEY_COPY = {
  independent_coach: {
    solve: "Resolve coaching, client, scheduling or income challenges.",
    opportunities: "Find realistic ways to grow coaching hours, customers, retention and income.",
    review: "Review your coaching business and identify what deserves attention first.",
    numbers: "Understand your hours, customers, utilisation, pricing and commercial performance."
  },
  head_coach: {
    solve: "Work through programme, team, player or operational challenges.",
    opportunities: "Identify opportunities across programme growth, player progression, team capacity and court use.",
    review: "Review programme performance, delivery and leadership priorities.",
    numbers: "Understand participation, retention, programme capacity, utilisation and revenue."
  },
  business_owner: {
    solve: "Address commercial, staffing, customer or operational problems.",
    opportunities: "Find practical opportunities to improve growth, utilisation, retention and profitability.",
    review: "Review business performance and identify the commercial priorities that matter most.",
    numbers: "Understand revenue, utilisation, customer performance, staffing leverage and capacity."
  },
  committee: {
    solve: "Work through membership, facility, coaching or governance issues.",
    opportunities: "Identify opportunities to grow participation, membership and use the club more effectively.",
    review: "Review club performance and identify the priorities that deserve committee attention.",
    numbers: "Understand membership, participation, court utilisation, coaching contribution and club capacity."
  }
};


export const JOURNEY_EXPLANATIONS = {
  independent_coach: {
    solve: {
      what: "Use this when something in your coaching business is not working as well as it should.",
      when: "Best for current challenges involving customers, coaching hours, scheduling, pricing, retention or income."
    },
    opportunities: {
      what: "Use this to discover growth opportunities you may not have fully identified yet.",
      when: "Best when you want to increase coaching hours, customers, retention, income or make better use of your available time."
    },
    review: {
      what: "Use this to take a structured health check of your coaching business as it stands today.",
      when: "Best when you want to understand what is working, what is weaker and what deserves attention first."
    },
    numbers: {
      what: "Use this to turn the figures you already know into a clearer picture of your current business position and potential.",
      when: "Best when you want to understand capacity, utilisation, weekly income, annual income and the value of unused coaching hours."
    }
  },
  head_coach: {
    solve: {
      what: "Use this when a programme, team or operational issue needs to be worked through clearly.",
      when: "Best for current challenges involving programme delivery, coaches, players, retention, capacity or operations."
    },
    opportunities: {
      what: "Use this to identify future opportunities across programme growth, progression, team capacity and court use.",
      when: "Best when you want to grow participation, increase utilisation or strengthen the programme."
    },
    review: {
      what: "Use this to review how the coaching programme is performing today.",
      when: "Best when you want to assess programme performance, customer retention, coaching-team delivery and capacity."
    },
    numbers: {
      what: "Use this to understand what your programme figures are telling you about utilisation, revenue and spare capacity.",
      when: "Best when you want to compare current programme activity with what the programme could realistically support."
    }
  },
  business_owner: {
    solve: {
      what: "Use this when a commercial, staffing, customer or operational problem needs a clear next move.",
      when: "Best for issues affecting revenue, profitability, utilisation, staffing, customer performance or delivery."
    },
    opportunities: {
      what: "Use this to find future commercial opportunities the business may not be fully capturing.",
      when: "Best when you want to grow revenue, improve utilisation, retain more customers or reduce owner dependency."
    },
    review: {
      what: "Use this to take a structured health check of the business as it stands today.",
      when: "Best when you want to understand what is performing well, what is underperforming and where management attention should go."
    },
    numbers: {
      what: "Use this to turn operating figures into a clearer view of current value, unused capacity and potential commercial upside.",
      when: "Best when you want to understand utilisation, revenue opportunity and the financial value of spare capacity."
    }
  },
  committee: {
    solve: {
      what: "Use this when a current club, membership, facility, coaching or governance issue needs to be worked through.",
      when: "Best for practical problems that need a clearer decision or next step."
    },
    opportunities: {
      what: "Use this to identify future opportunities for membership, participation, facilities and club growth.",
      when: "Best when the club wants to find potential it may not be fully using yet."
    },
    review: {
      what: "Use this to take a structured health check of the club as it stands today.",
      when: "Best when you want to understand current membership, participation, coaching provision, facilities and priorities."
    },
    numbers: {
      what: "Use this to understand what the club figures are telling you about membership, participation, utilisation and available capacity.",
      when: "Best when you want evidence to support committee decisions rather than relying on opinion."
    }
  }
};

export const NUMBER_QUICK_FIELDS = {
  independent_coach: [
    ["primary","Current weekly coaching hours","Hours you currently coach in a normal week."],
    ["rate","Average hourly revenue","Your average revenue for each coaching hour."],
    ["capacity","Available coaching hours","The realistic maximum coaching hours you could deliver in a normal week."]
  ],
  head_coach: [
    ["primary","Current programme hours","Total programme hours currently delivered in a normal week."],
    ["rate","Average revenue per programme hour","Average programme revenue generated for each delivered hour."],
    ["capacity","Available programme hours","The realistic programme hours available across courts and coaching capacity."]
  ],
  business_owner: [
    ["primary","Current revenue-generating hours per week","Total hours each week where courts, programmes or services are actively generating revenue."],
    ["rate","Average revenue per revenue-generating hour","Your total weekly revenue divided by your revenue-generating hours. Use the assisted calculator if you do not know this."],
    ["capacity","Maximum revenue-generating hours per week","The realistic number of hours your current courts, programmes and services could generate revenue each week."]
  ],
  committee: [
    ["primary","Current used court hours","Approximate court hours currently used in a normal week."],
    ["rate","Average income per used court hour","Approximate income generated for each used court hour where known."],
    ["capacity","Available court hours","Approximate court hours realistically available in a normal week."]
  ]
};

export const NUMBER_ADVANCED_FIELDS = {
  independent_coach: [
    ["customers","Active customers","Customers currently buying or attending your coaching."],
    ["retention","Retention %","Approximate percentage of customers continuing from one relevant period to the next."],
    ["targetHours","Target weekly coaching hours","The weekly coaching hours you would like to reach."]
  ],
  head_coach: [
    ["customers","Active players","Players currently participating in the programme."],
    ["retention","Retention %","Approximate percentage of players continuing into the next relevant programme period."],
    ["targetHours","Target programme hours","The programme hours you would like to reach if demand and capacity allow."]
  ],
  business_owner: [
    ["customers","Active customers","Customers currently using the business."],
    ["retention","Retention %","Approximate repeat or retention rate across the relevant customer period."],
    ["targetHours","Target used operating hours","The operating hours you would like to fill within current capacity."]
  ],
  committee: [
    ["customers","Active members / participants","Members or participants currently active in the relevant period."],
    ["retention","Membership / participation retention %","Approximate percentage continuing into the next relevant period."],
    ["targetHours","Target used court hours","The weekly court hours the club would ideally like to utilise."]
  ]
};


export const JOURNEY_DISTINCTION = {
  opportunities: "Find Opportunities is forward-looking: discover future growth opportunities or improvement potential you are not fully capturing yet.",
  review: "Review My Business is about now: take a structured health check of where your business, programme or club stands today."
};


export const PROFILE_SECTION_LABELS = {
  independent_coach: "About your coaching business",
  head_coach: "About your programme",
  business_owner: "About your tennis business",
  committee: "About your club"
};

export const VOICE_CONFIRMATION_EXAMPLES = {
  number: value => `Got it. ${value}.`,
  text: () => "Got it."
};

export const EXPERT_REVIEW_SLA_HOURS = 24;


export const REVIEW_CATEGORIES = {
  independent_coach: ["Customers & retention","Pricing & income","Weekly capacity","Programme mix"],
  head_coach: ["Programme performance","Customers & retention","Coaching team","Revenue & capacity"],
  business_owner: ["Revenue & utilisation","Customers & retention","Staffing & operations","Commercial performance"],
  committee: ["Membership & participation","Facilities & utilisation","Coaching provision","Club direction"]
};

export const WORKING_WEEKS_DEFAULT = 46;

export const ACTION_LIBRARY = {
  independent_coach: {
    capacity:[["Promote specific spare coaching slots","Make available capacity easy for customers to understand and buy.","Additional paid coaching hours filled"]],
    retention:[["Contact recent drop-offs","Understand why customers stopped before spending more on acquisition.","Reactivations and reasons for leaving"]],
    pricing:[["Review value per coaching hour","Check whether your private/group mix supports the income you want.","Average revenue per coaching hour"]],
    general:[["Choose one measurable growth test","Avoid changing several things at once.","Movement in the selected business measure"]]
  },
  head_coach: {
    capacity:[["Review the three weakest-filled programme slots","Focus on measurable under-utilisation before creating more sessions.","Fill level and revenue by selected slot"]],
    retention:[["Review the next major player drop-off point","Progression gaps can create preventable churn.","Progression and renewal rate"]],
    team:[["Identify one delivery task to move away from the Head Coach","Release leadership capacity for programme improvement.","Leadership hours released"]],
    general:[["Choose one programme priority and measure it","Focus the team on one visible improvement.","Movement in the selected programme measure"]]
  },
  business_owner: {
    capacity:[["Compare utilisation by venue and time period","Averages can hide where spare capacity sits.","Utilisation by venue and period"]],
    retention:[["Identify the weakest retention point","Fix avoidable churn before increasing acquisition spend.","Repeat use and retention"]],
    pricing:[["Compare revenue per used hour","Prioritise operating periods and products creating stronger value.","Revenue per used hour"]],
    general:[["Choose one commercial priority and measure it","Keep growth activity tied to commercial evidence.","Movement in the selected commercial measure"]]
  },
  committee: {
    capacity:[["Review off-peak court utilisation","Use existing spare capacity before assuming capital investment is needed.","Off-peak court utilisation"]],
    retention:[["Review member participation and retention","Find where the club is under-engaging existing members.","Participation and retention by segment"]],
    general:[["Agree one evidence-led club priority","Reduce diluted effort across competing committee priorities.","One owned priority with an agreed measure"]]
  }
};


export const OPPORTUNITY_CARD_IMAGES = {
  independent_coach: [
    "v161-independent_coach-opps.jpg","v161-independent_coach-solve.jpg",
    "v161-independent_coach-plan.jpg","v161-independent_coach-review.jpg"
  ],
  head_coach: [
    "v161-head_coach-opps.jpg","v161-head_coach-plan.jpg",
    "v161-head_coach-solve.jpg","v161-head_coach-review.jpg"
  ],
  business_owner: [
    "v161-business_owner-plan.jpg","v161-business_owner-opps.jpg",
    "v161-business_owner-solve.jpg","v161-business_owner-review.jpg"
  ],
  committee: [
    "v161-committee-opps.jpg","v161-committee-plan.jpg",
    "v161-committee-review.jpg","v161-committee-solve.jpg"
  ]
};

export const NUMBER_SIMPLE_INPUTS = {
  independent_coach: {
    primary:["Current paid coaching hours each week","How many paid coaching hours do you normally deliver in a week?"],
    value:["Average revenue per coaching hour","Your typical average revenue for one paid coaching hour."],
    capacity:["Realistic weekly coaching capacity","How many paid coaching hours could you realistically deliver in a normal week?"],
    valueMode:"rate"
  },
  head_coach: {
    primary:["Current programme hours each week","How many programme hours are currently delivered in a normal week?"],
    value:["Typical weekly programme revenue","Enter the weekly revenue generated by the programme. Tennis Growth will calculate revenue per programme hour for you."],
    capacity:["Realistic weekly programme capacity","How many programme hours could the programme realistically deliver with current courts and coaching capacity?"],
    valueMode:"weeklyRevenue"
  },
  business_owner: {
    primary:["Current paid activity hours each week","How many hours of paid coaching, programmes or tennis services are currently delivered in a normal week?"],
    value:["Typical weekly revenue from that activity","Enter the weekly revenue linked to those paid activity hours. Tennis Growth will calculate revenue per used hour for you."],
    capacity:["Realistic weekly activity capacity","How many paid activity hours could the business realistically deliver with its current resources?"],
    valueMode:"weeklyRevenue"
  },
  committee: {
    primary:["Current used court / programme hours each week","Approximately how many court or programme hours are currently being used in a normal week?"],
    value:["Weekly income linked to that activity","If known, enter the approximate weekly income linked to those hours. Leave blank if the club is reviewing utilisation rather than income."],
    capacity:["Realistic available court / programme hours","Approximately how many court or programme hours are realistically available in a normal week?"],
    valueMode:"weeklyRevenueOptional"
  }
};
