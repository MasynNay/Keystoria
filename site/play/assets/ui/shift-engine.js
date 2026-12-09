/** Fictional, session-only training. The priority rubric is a game convention, not an organizational SLA. */
function freeze(v){if(v&&typeof v==="object"){Object.values(v).forEach(freeze);Object.freeze(v)}return v}
export const SHIFTS=freeze([
  {
    "id": "morning",
    "title": "Morning service desk",
    "description": "Handle the first wave of office support requests.",
    "tickets": [
      {
        "id": "m-print",
        "title": "One printer unavailable",
        "report": "One employee can use a nearby printer.",
        "impact": "single",
        "urgency": "workaround",
        "route": "support",
        "rationale": "Provide a temporary printing route, then investigate the device."
      },
      {
        "id": "m-network",
        "title": "Office network interruption",
        "report": "An entire office cannot access essential internal services; no workaround.",
        "impact": "site",
        "urgency": "blocked",
        "route": "network",
        "rationale": "Escalate to network operations with affected scope and recent change evidence."
      },
      {
        "id": "m-audio",
        "title": "Headset not detected",
        "report": "One employee has a working alternative for a meeting.",
        "impact": "single",
        "urgency": "workaround",
        "route": "support",
        "rationale": "Use the working alternative and investigate the peripheral."
      },
      {
        "id": "m-app",
        "title": "Shared application launch failure",
        "report": "A department cannot use its required application; no workaround.",
        "impact": "team",
        "urgency": "blocked",
        "route": "application",
        "rationale": "Route to application support with error and version information."
      }
    ]
  },
  {
    "id": "operations",
    "title": "Operations escalation",
    "description": "Balance service continuity and a confirmed security incident.",
    "tickets": [
      {
        "id": "o-vpn",
        "title": "Remote access instability",
        "report": "Several staff can use an approved alternate connection.",
        "impact": "team",
        "urgency": "workaround",
        "route": "network",
        "rationale": "Document affected connections and route to network operations."
      },
      {
        "id": "o-auth",
        "title": "Confirmed suspicious session",
        "report": "Authorized security team confirms active unauthorized access.",
        "impact": "site",
        "urgency": "critical",
        "route": "security",
        "rationale": "Escalate immediately through the security incident playbook."
      },
      {
        "id": "o-report",
        "title": "Reporting service unavailable",
        "report": "A department cannot generate its required reports.",
        "impact": "team",
        "urgency": "blocked",
        "route": "application",
        "rationale": "Route to application operations with health and deployment evidence."
      },
      {
        "id": "o-display",
        "title": "External display flicker",
        "report": "One employee can use the laptop display.",
        "impact": "single",
        "urgency": "workaround",
        "route": "support",
        "rationale": "Document the workaround and investigate the display connection."
      }
    ]
  },
  {
    "id": "release",
    "title": "Release readiness",
    "description": "Prioritize recovery work without disrupting healthy systems.",
    "tickets": [
      {
        "id": "r-stage",
        "title": "Staging deployment failure",
        "report": "Release team cannot validate the build; production remains healthy.",
        "impact": "team",
        "urgency": "blocked",
        "route": "application",
        "rationale": "Hold promotion and route to application operations for approved rollback."
      },
      {
        "id": "r-office",
        "title": "Site connectivity outage",
        "report": "All users at a site lack essential network access.",
        "impact": "site",
        "urgency": "blocked",
        "route": "network",
        "rationale": "Escalate the site outage with scope and connectivity observations."
      },
      {
        "id": "r-account",
        "title": "Unexpected authentication prompt",
        "report": "One employee reports a prompt they did not initiate; no confirmed compromise.",
        "impact": "single",
        "urgency": "blocked",
        "route": "security",
        "rationale": "Advise denial and use the approved security reporting channel."
      },
      {
        "id": "r-keyboard",
        "title": "Intermittent keyboard",
        "report": "One employee has a working spare keyboard.",
        "impact": "single",
        "urgency": "workaround",
        "route": "support",
        "rationale": "Provide the spare and investigate the faulty peripheral."
      }
    ]
  }
]);
export const ROUTES=freeze([{"id":"support","label":"Endpoint support"},{"id":"network","label":"Network operations"},{"id":"application","label":"Application operations"},{"id":"security","label":"Security response"}]);
export function priority(t){return t.urgency==="critical"?1:t.urgency==="blocked"&&t.impact==="site"?2:t.urgency==="blocked"?3:4}
export function startShift(id){return SHIFTS.some(s=>s.id===id)?{id,resolved:[],active:null,priorityErrors:0,routeErrors:0,feedback:"",done:false}:null}
export function pending(s){const shift=SHIFTS.find(x=>x.id===s?.id);return shift?shift.tickets.filter(t=>!s.resolved.some(r=>r.id===t.id)):[]}
export function selectTicket(s,id){if(!s||s.done||s.active)return s;const remaining=pending(s),ticket=remaining.find(t=>t.id===id);if(!ticket)return s;const best=Math.min(...remaining.map(priority));if(priority(ticket)!==best)return {...s,priorityErrors:s.priorityErrors+1,feedback:"A higher-priority ticket is waiting. Compare urgency and affected scope."};return {...s,active:id,feedback:"Correct priority. Choose the appropriate response team."}}
export function routeTicket(s,id){if(!s||s.done||!s.active||!ROUTES.some(r=>r.id===id))return s;const ticket=pending(s).find(t=>t.id===s.active);if(!ticket)return s;if(ticket.route!==id)return {...s,routeErrors:s.routeErrors+1,feedback:"Not the best response team. Review the reported problem and select again."};const resolved=[...s.resolved,{id:ticket.id,route:id,priority:priority(ticket),rationale:ticket.rationale}];return {...s,resolved,active:null,done:resolved.length===SHIFTS.find(x=>x.id===s.id).tickets.length,feedback:ticket.rationale}}
