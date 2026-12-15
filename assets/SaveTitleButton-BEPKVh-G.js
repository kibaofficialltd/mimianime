import{c as m,r as d,j as t}from"./index-sJCaqHXD.js";import{u as x,s as a}from"./useWatchlist-DOG0zAQG.js";import{C as u}from"./check-DqeDIbq8.js";/**
 * @license lucide-react v0.453.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const h=m("Bookmark",[["path",{d:"m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z",key:"1fy3hk"}]]);function j({item:s}){const{items:l,save:n,remove:i}=x(),[o,c]=d.useState(""),e=l.some(r=>a(r)===a(s));return t.jsxs("div",{className:"mt-2",children:[t.jsxs("button",{type:"button","aria-pressed":e,"aria-label":`${e?"Remove":"Save"} ${s.title} ${e?"from":"to"} watchlist`,onClick:()=>{try{e?i(a(s)):n(s),c("")}catch(r){c(r instanceof Error?r.message:"Could not save title.")}},className:"inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-2 text-xs text-foreground w-full",children:[e?t.jsx(u,{className:"w-3.5 h-3.5"}):t.jsx(h,{className:"w-3.5 h-3.5"}),e?"Saved to Watchlist":"Plan to Watch"]}),o&&t.jsx("p",{role:"alert",className:"text-xs text-red-400 mt-2",children:o})]})}export{j as S};
