import{b as o,j as n,B as c,C as d}from"./index-BGlFmiDJ.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=o("ChevronRight",[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]);function a({page:s,totalPages:t,onPageChange:r}){if(t<=1)return null;const e=[];for(let i=1;i<=t;i++)i===1||i===t||i>=s-1&&i<=s+1?e.push(i):e[e.length-1]!=="..."&&e.push("...");return n.jsxs("div",{className:"flex items-center justify-center gap-1",children:[n.jsx(c,{variant:"outline",size:"icon",disabled:s<=1,onClick:()=>r(s-1),children:n.jsx(d,{className:"h-4 w-4"})}),e.map((i,l)=>i==="..."?n.jsx("span",{className:"px-2 text-muted-foreground",children:"..."},`dots-${l}`):n.jsx(c,{variant:i===s?"default":"outline",size:"icon",onClick:()=>r(i),children:i},i)),n.jsx(c,{variant:"outline",size:"icon",disabled:s>=t,onClick:()=>r(s+1),children:n.jsx(h,{className:"h-4 w-4"})})]})}export{a as P};
