/** Fictional incident decisions. No device, network, shell or storage access. */
function freeze(value){if(value&&typeof value==="object"){Object.values(value).forEach(freeze);Object.freeze(value)}return value}
export const INCIDENT_CASES=freeze([
  {
    "id": "endpoint",
    "area": "IT SUPPORT",
    "title": "The silent workstation",
    "impact": "One staff member cannot join a meeting.",
    "steps": [
      [
        "Triage",
        "A USB headset stopped working after docking. Built-in speakers work.",
        "What should you establish first?",
        [
          [
            "Replace the laptop",
            "That is disproportionate before isolating the peripheral."
          ],
          [
            "Check the selected input and output and reproduce the symptom",
            "This narrows the fault without changing unrelated settings."
          ],
          [
            "Reset every audio setting",
            "Broad resets destroy useful evidence."
          ]
        ],
        1
      ],
      [
        "Diagnose",
        "The headset works on another port. The dock port fails with a second headset.",
        "Which evidence-supported action comes next?",
        [
          [
            "Use the working port and record the suspect dock port",
            "A reversible workaround restores service and preserves the fault for follow-up."
          ],
          [
            "Reinstall the operating system",
            "The evidence points to the dock port, not the OS."
          ],
          [
            "Close the ticket without a workaround",
            "The user still needs a working device."
          ]
        ],
        0
      ],
      [
        "Verify",
        "The user can hear audio from the working port.",
        "What is the correct closure step?",
        [
          [
            "Assume the microphone works too",
            "Playback does not establish capture works."
          ],
          [
            "Delete the original observations",
            "The observations support follow-up."
          ],
          [
            "Test playback and microphone with the user; document the dock fault",
            "This verifies the original use case and records remaining work."
          ]
        ],
        2
      ]
    ]
  },
  {
    "id": "network",
    "area": "NETWORK FUNDAMENTALS",
    "title": "The isolated meeting room",
    "impact": "Three wired devices in one room cannot reach internal services.",
    "steps": [
      [
        "Triage",
        "Wireless devices in the room work. Wired devices report link but no valid lease.",
        "What is the best next investigation?",
        [
          [
            "Restart the organization-wide router",
            "The affected scope is narrower; avoid disrupting healthy devices."
          ],
          [
            "Check the affected switch ports and DHCP scope evidence",
            "This compares affected and healthy paths without broad changes."
          ],
          [
            "Change public DNS for all devices",
            "DNS is not the first issue when valid addressing is missing."
          ]
        ],
        1
      ],
      [
        "Diagnose",
        "A recent approved change put the room ports in the wrong access VLAN.",
        "Choose the safest remediation.",
        [
          [
            "Restore only the affected ports using the approved change procedure",
            "A scoped rollback addresses the documented cause."
          ],
          [
            "Disable all VLANs",
            "This removes intended separation and affects unrelated devices."
          ],
          [
            "Assign arbitrary static addresses",
            "This can create collisions and conceal the configuration fault."
          ]
        ],
        0
      ],
      [
        "Verify",
        "The ports are restored and leases return.",
        "Which checks establish recovery?",
        [
          [
            "Check one link light",
            "Link alone does not prove application connectivity."
          ],
          [
            "Test valid leases, gateway and intended internal services from affected devices",
            "This verifies multiple layers and the original symptom."
          ],
          [
            "Declare all network incidents permanently solved",
            "The test establishes recovery only for the reported incident."
          ]
        ],
        1
      ]
    ]
  },
  {
    "id": "windows",
    "area": "WINDOWS ADMINISTRATION",
    "title": "The blocked application",
    "impact": "A managed Windows workstation cannot launch an approved application.",
    "steps": [
      [
        "Triage",
        "The application worked yesterday. A recent update appears in the device timeline.",
        "What evidence is most useful first?",
        [
          [
            "Collect the application error and compare update history with a healthy device",
            "A targeted comparison establishes a plausible cause."
          ],
          [
            "Remove all security controls",
            "This creates unnecessary exposure."
          ],
          [
            "Grant permanent local admin rights",
            "Privilege escalation is not justified by this symptom."
          ]
        ],
        0
      ],
      [
        "Diagnose",
        "The vendor's approved package has a documented compatibility fix for this version.",
        "How should it be applied?",
        [
          [
            "Download a random replacement from a forum",
            "Untrusted packages introduce risk."
          ],
          [
            "Use the approved package and test the change on the affected device",
            "This respects change control and minimizes scope."
          ],
          [
            "Disable updates everywhere",
            "A global change is not supported by the evidence."
          ]
        ],
        1
      ],
      [
        "Verify",
        "The application launches under an administrator test account.",
        "What remains?",
        [
          [
            "Test the normal user's workflow and record the package version",
            "This confirms the original user's access without relying on elevated rights."
          ],
          [
            "Close immediately",
            "The affected user's experience has not been verified."
          ],
          [
            "Leave the administrator session signed in",
            "This unnecessarily exposes privileges."
          ]
        ],
        0
      ]
    ]
  },
  {
    "id": "linux",
    "area": "LINUX ADMINISTRATION",
    "title": "The stalled service",
    "impact": "A fictional internal reporting service is unavailable.",
    "steps": [
      [
        "Triage",
        "The host responds. The reporting service is stopped; other services work.",
        "Which evidence should be reviewed?",
        [
          [
            "The service status and relevant journal entries",
            "Read-only inspection isolates the stopped service."
          ],
          [
            "Delete all system logs",
            "This removes evidence."
          ],
          [
            "Reboot every host",
            "The scope does not support widespread reboots."
          ]
        ],
        0
      ],
      [
        "Diagnose",
        "The journal reports a syntax error in a recently changed configuration.",
        "What is the preferred next action?",
        [
          [
            "Change unrelated firewall rules",
            "The evidence concerns configuration syntax."
          ],
          [
            "Restore the known-good configuration and validate syntax before restart",
            "This is a targeted reversible recovery."
          ],
          [
            "Remove the service account",
            "This introduces an unrelated problem."
          ]
        ],
        1
      ],
      [
        "Verify",
        "The service starts and remains running.",
        "What should be checked before closing?",
        [
          [
            "Only the process ID",
            "A running process does not establish service function."
          ],
          [
            "Run an unapproved load test",
            "This may disrupt production."
          ],
          [
            "Check the authorized health endpoint and a sample report; document rollback",
            "This verifies service behavior and the remediation."
          ]
        ],
        2
      ]
    ]
  },
  {
    "id": "security",
    "area": "SECURITY FUNDAMENTALS",
    "title": "The suspicious sign-in alert",
    "impact": "A fictional employee reports an unexpected authentication prompt.",
    "steps": [
      [
        "Triage",
        "The employee denies initiating the prompt. No compromise has yet been confirmed.",
        "What should you advise?",
        [
          [
            "Approve it to see what happens",
            "Unexpected prompts must not be approved."
          ],
          [
            "Ask them to deny it and report through the approved security channel",
            "This prevents an unwanted authorization and starts the response process."
          ],
          [
            "Ask them to send their password",
            "Credentials should never be collected in a ticket."
          ]
        ],
        1
      ],
      [
        "Contain",
        "The authorized security team confirms an anomalous session.",
        "What is the appropriate next step?",
        [
          [
            "Follow the incident playbook for scoped session revocation and account protection",
            "Authorized containment limits exposure and preserves evidence."
          ],
          [
            "Publicly identify the employee",
            "This exposes unnecessary personal information."
          ],
          [
            "Delete all authentication records",
            "Preserve evidence for investigation."
          ]
        ],
        0
      ],
      [
        "Verify",
        "The security team has contained the session.",
        "What is the correct handoff?",
        [
          [
            "Promise that no compromise ever occurred",
            "The available evidence cannot support that conclusion."
          ],
          [
            "Document verified facts, outstanding questions and follow-up ownership",
            "This enables investigation without inventing certainty."
          ],
          [
            "Publish the logs externally",
            "Authentication evidence belongs in approved restricted channels."
          ]
        ],
        1
      ]
    ]
  },
  {
    "id": "cloud",
    "area": "CLOUD AND DEVOPS",
    "title": "The failed rollout",
    "impact": "A fictional staging service reports errors after a deployment.",
    "steps": [
      [
        "Triage",
        "A new build has errors. The previous build was healthy and production is unaffected.",
        "Which evidence is most useful?",
        [
          [
            "Compare staging health, deployment metadata and logs with the previous build",
            "A bounded comparison identifies the regression."
          ],
          [
            "Deploy to production to reproduce the error",
            "Do not promote a failing staging build."
          ],
          [
            "Delete the deployment history",
            "This removes rollback and diagnostic evidence."
          ]
        ],
        0
      ],
      [
        "Recover",
        "The new build has an incompatible configuration; an approved known-good artifact is available.",
        "Choose the safest action.",
        [
          [
            "Disable all application monitoring",
            "This conceals the symptom."
          ],
          [
            "Apply the known-good rollback in staging under the deployment procedure",
            "This restores the tested baseline without promoting bad code."
          ],
          [
            "Change all environments simultaneously",
            "The incident is limited to staging."
          ]
        ],
        1
      ],
      [
        "Verify",
        "Staging is healthy after rollback.",
        "What should happen next?",
        [
          [
            "Run agreed smoke checks and document the failed version before reconsidering promotion",
            "This establishes recovery and prevents accidental promotion."
          ],
          [
            "Promote the failed version anyway",
            "The fault is not resolved in the new artifact."
          ],
          [
            "Delete the incident record",
            "The record supports learning and prevention."
          ]
        ],
        0
      ]
    ]
  }
]);
export const INCIDENT_EVIDENCE=freeze({
  "endpoint": [
    [
      {
        "title": "User report",
        "detail": "Headset stopped after docking; meeting due soon."
      },
      {
        "title": "Audio inventory",
        "detail": "Built-in speakers work; USB headset listed."
      }
    ],
    [
      {
        "title": "Port comparison",
        "detail": "Headset works on alternate port."
      },
      {
        "title": "Second peripheral test",
        "detail": "Second headset fails on same dock port."
      }
    ],
    [
      {
        "title": "Playback check",
        "detail": "Audio heard on alternate port."
      },
      {
        "title": "Closure checklist",
        "detail": "Microphone capture still unverified."
      }
    ]
  ],
  "network": [
    [
      {
        "title": "Scope report",
        "detail": "Three wired clients affected; wireless unaffected."
      },
      {
        "title": "Address summary",
        "detail": "Link up; valid DHCP lease missing."
      }
    ],
    [
      {
        "title": "Change record",
        "detail": "Room ports changed in approved work."
      },
      {
        "title": "Configuration comparison",
        "detail": "Access VLAN differs from intended VLAN."
      }
    ],
    [
      {
        "title": "Lease report",
        "detail": "Valid leases restored."
      },
      {
        "title": "Recovery checklist",
        "detail": "Gateway and internal applications still need verification."
      }
    ]
  ],
  "windows": [
    [
      {
        "title": "Error report",
        "detail": "Approved application fails on one workstation."
      },
      {
        "title": "Device timeline",
        "detail": "Recent managed update; healthy comparison available."
      }
    ],
    [
      {
        "title": "Package note",
        "detail": "Approved compatibility fix documented."
      },
      {
        "title": "Change scope",
        "detail": "One workstation; approved channel available."
      }
    ],
    [
      {
        "title": "Test record",
        "detail": "Administrator launch succeeded."
      },
      {
        "title": "User validation",
        "detail": "Standard-user workflow untested."
      }
    ]
  ],
  "linux": [
    [
      {
        "title": "Host report",
        "detail": "Host reachable; other services functioning."
      },
      {
        "title": "Service summary",
        "detail": "Reporting service stopped; journal available."
      }
    ],
    [
      {
        "title": "Journal excerpt",
        "detail": "Parser reports invalid configuration syntax."
      },
      {
        "title": "Rollback inventory",
        "detail": "Previous approved configuration available."
      }
    ],
    [
      {
        "title": "Service state",
        "detail": "Running after rollback."
      },
      {
        "title": "Functional checklist",
        "detail": "Health endpoint and sample report unverified."
      }
    ]
  ],
  "security": [
    [
      {
        "title": "Employee report",
        "detail": "Unexpected prompt not initiated by employee."
      },
      {
        "title": "Incident intake",
        "detail": "Compromise unconfirmed; approved reporting channel available."
      }
    ],
    [
      {
        "title": "Security finding",
        "detail": "Anomalous session confirmed by authorized team."
      },
      {
        "title": "Response scope",
        "detail": "Approved account protection and evidence preservation procedures."
      }
    ],
    [
      {
        "title": "Containment report",
        "detail": "Security team confirms session contained."
      },
      {
        "title": "Handoff",
        "detail": "Outstanding questions and ownership require documentation."
      }
    ]
  ],
  "cloud": [
    [
      {
        "title": "Deployment record",
        "detail": "New staging build errors; previous healthy."
      },
      {
        "title": "Environment status",
        "detail": "Production unaffected; comparison logs available."
      }
    ],
    [
      {
        "title": "Configuration comparison",
        "detail": "New build has incompatible configuration."
      },
      {
        "title": "Artifact inventory",
        "detail": "Approved known-good rollback artifact available."
      }
    ],
    [
      {
        "title": "Health summary",
        "detail": "Staging healthy after rollback."
      },
      {
        "title": "Promotion checklist",
        "detail": "Smoke checks and failed-version documentation outstanding."
      }
    ]
  ]
});
export function evidenceFor(s){return s&&!s.done&&Object.hasOwn(INCIDENT_EVIDENCE,s.id)?INCIDENT_EVIDENCE[s.id][s.step]||[]:[]}
export function reviewEvidence(s,index){const items=evidenceFor(s);if(!Number.isInteger(index)||index<0||index>=items.length||s.feedback?.correct)return s;const key=s.step+':'+index;return s.reviewed.includes(key)?s:{...s,reviewed:[...s.reviewed,key]}}
export function start(id){const c=INCIDENT_CASES.find(c=>c.id===id);return c?{id,step:0,attempts:0,firstTry:0,history:[],reviewed:[],feedback:null,done:false}:null}
export function choose(s,index){const c=INCIDENT_CASES.find(c=>c.id===s?.id);if(!c||s.done||s.feedback?.correct||!Number.isInteger(index)||index<0||index>=c.steps[s.step][3].length)return s;const step=c.steps[s.step],correct=index===step[4];return {...s,attempts:s.attempts+1,firstTry:s.firstTry+(correct&&s.attempts===0?1:0),feedback:{correct,text:step[3][index][1]},history:correct?[...s.history,{phase:step[0],decision:step[3][index][0],attempts:s.attempts+1}]:s.history}}
export function advance(s){const c=INCIDENT_CASES.find(c=>c.id===s?.id);if(!c||s.done||!s.feedback?.correct)return s;const next=s.step+1;return {...s,step:next,attempts:0,feedback:null,done:next===c.steps.length}}

// Optional post-incident reconstruction, independent of decision scores.
export const INCIDENT_TIMELINES=freeze({
  "endpoint": [
    "Headset stops working after docking.",
    "Alternate port works; second headset fails on suspect dock port.",
    "Working port is used as a reversible workaround.",
    "Playback and microphone are tested; dock fault documented."
  ],
  "network": [
    "Three wired clients lose internal connectivity.",
    "Approved change record reveals wrong access VLAN.",
    "Affected ports restored under approved procedure.",
    "Leases, gateway and internal services verified."
  ],
  "windows": [
    "Approved application fails after managed update.",
    "Device comparison identifies documented compatibility fix.",
    "Approved package tested on affected workstation.",
    "Standard-user workflow and package version verified."
  ],
  "linux": [
    "Reporting service stops while host remains reachable.",
    "Journal identifies syntax error in changed configuration.",
    "Known-good configuration restored and validated before restart.",
    "Authorized health endpoint and sample report checked."
  ],
  "security": [
    "Employee reports unexpected authentication prompt.",
    "Authorized security team confirms anomalous session.",
    "Security team follows approved containment playbook.",
    "Verified facts, remaining questions and ownership documented."
  ],
  "cloud": [
    "New staging deployment reports errors.",
    "Comparison identifies incompatible configuration.",
    "Approved known-good artifact restored in staging.",
    "Smoke checks and failed-version documentation precede promotion review."
  ]
});
const TIMELINE_ORDERS=freeze([[2,0,3,1],[1,3,0,2],[3,1,2,0],[2,3,1,0],[1,0,3,2],[3,2,0,1]]);
export function startTimeline(id){const index=INCIDENT_CASES.findIndex(c=>c.id===id);return index<0?null:{id,order:[...TIMELINE_ORDERS[index]],placed:[],mistakes:0,feedback:'',done:false}}
export function timelineEvents(s){return s&&Object.hasOwn(INCIDENT_TIMELINES,s.id)?INCIDENT_TIMELINES[s.id]:[]}
export function placeTimeline(s,index){const events=timelineEvents(s);if(!events.length||s.done||!Number.isInteger(index)||!s.order.includes(index)||s.placed.includes(index))return s;if(index!==s.placed.length)return {...s,mistakes:s.mistakes+1,feedback:'Not yet. Consider which event must happen first.'};const placed=[...s.placed,index];return {...s,placed,done:placed.length===events.length,feedback:placed.length===events.length?'Timeline complete.':'Correct. Choose the next event.'}}
export function incidentDebrief(s,timeline=null){const c=INCIDENT_CASES.find(c=>c.id===s?.id);if(!c||!s.done||s.history.length!==c.steps.length)return null;const lines=['KEYSTORIA / INCIDENT COMMAND','FICTIONAL TRAINING DEBRIEF — not a certification',c.area+' — '+c.title,'Impact: '+c.impact,'','First-attempt decisions: '+s.firstTry+' of '+c.steps.length,'Evidence reviewed: '+s.reviewed.length+' of '+(c.steps.length*2),'','Resolved decisions:'];for(const item of s.history)lines.push(item.phase+': '+item.decision+' ('+item.attempts+' attempt'+(item.attempts===1?'':'s')+')');if(timeline?.id===s.id&&timeline.done){lines.push('','Optional timeline: completed; '+timeline.mistakes+' incorrect placement'+(timeline.mistakes===1?'':'s')+'.','Reconstructed sequence:',...timelineEvents(timeline).map((event,i)=>(i+1)+'. '+event))}else lines.push('','Optional timeline: not completed.');lines.push('','All incidents and evidence are fictional. No actions execute on real devices.');return lines.join('\n')+'\n'}
