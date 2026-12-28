import{b as t,j as e,T as d}from"./index-BGlFmiDJ.js";import{R as m}from"./risk-badge-9Xl0W5by.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const i=t("Info",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const c=t("ShieldAlert",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M12 16h.01",key:"1drbdi"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l=t("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]),o={SAFE:e.jsx(l,{className:"h-4 w-4 text-safe"}),LOW:e.jsx(i,{className:"h-4 w-4 text-low"}),MEDIUM:e.jsx(d,{className:"h-4 w-4 text-medium"}),HIGH:e.jsx(c,{className:"h-4 w-4 text-high"}),CRITICAL:e.jsx(c,{className:"h-4 w-4 text-critical"})};function h({signals:a}){return a.length===0?e.jsx("p",{className:"text-sm text-muted-foreground",children:"No signals detected."}):e.jsx("ul",{className:"space-y-2",children:a.map((s,r)=>e.jsxs("li",{className:"flex items-start gap-3 rounded-md border p-3",children:[e.jsx("div",{className:"mt-0.5",children:o[s.severity]}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"text-sm font-medium",children:s.type}),e.jsx(m,{risk:s.severity}),e.jsxs("span",{className:"ml-auto text-xs text-muted-foreground font-mono",children:["+",s.score]})]}),e.jsx("p",{className:"mt-0.5 text-sm text-muted-foreground",children:s.description})]})]},r))})}export{l as S,c as a,h as b};
