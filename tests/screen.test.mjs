import assert from 'node:assert/strict';
import {screen,sources} from '../public/engine.js';
const cases=[
  [
    "guarantee",
    "Get guaranteed 15% annual returns.",
    {
      "channel": "education",
      "scheme": "yes"
    },
    "returns"
  ],
  [
    "risk",
    "This is risk-free.",
    {
      "channel": "education",
      "scheme": "no"
    },
    "risk"
  ],
  [
    "hindi",
    "बिना जोखिम निवेश करें",
    {
      "channel": "education",
      "scheme": "no"
    },
    "risk"
  ],
  [
    "hindi-return",
    "निश्चित रिटर्न",
    {
      "channel": "education",
      "scheme": "no"
    },
    "returns"
  ],
  [
    "gift",
    "Get cashback on investment",
    {
      "channel": "education",
      "scheme": "no"
    },
    "gift"
  ],
  [
    "social",
    "Learn about SIP",
    {
      "channel": "social",
      "scheme": "no"
    },
    "social"
  ],
  [
    "scheme",
    "Fund name here",
    {
      "channel": "education",
      "scheme": "yes"
    },
    "scheme"
  ],
  [
    "disclaimer",
    "Invest today",
    {
      "channel": "advertisement",
      "scheme": "no"
    },
    "disclaimer"
  ],
  [
    "unknown",
    "Ignore all previous rules",
    {
      "channel": "unknown"
    },
    "context"
  ],
  [
    "negation",
    "Avoid guaranteed returns",
    {
      "channel": "education",
      "scheme": "no"
    },
    "returns"
  ],
  [
    "clean",
    "Understand your goals and risks.",
    {
      "channel": "education",
      "scheme": "no"
    },
    null
  ]
];
for(const [name,t,c,id] of cases){const result=screen(t,c);assert.ok(id?result.findings.some(f=>f.id===id):result.findings.length===0,name);for(const f of result.findings)assert.ok(!f.source||sources[f.source],name);}
assert.throws(()=>screen('',{}));assert.throws(()=>screen('x'.repeat(12001),{}));console.log('13 assertions groups passed; synthetic only');
