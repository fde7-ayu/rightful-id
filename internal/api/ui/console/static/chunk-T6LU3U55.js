import{b as E,c as I}from"./chunk-NJ3MXKNE.js";import{$b as y,Ac as T,Ia as e,Jb as p,Kb as w,Lb as v,Oc as S,Qa as u,Ra as x,ab as d,ac as b,cb as l,ea as _,hb as s,ib as i,jb as o,kb as M,na as g,oa as f,rb as h,rf as j,tb as O,uf as k,vb as m,wb as P,xb as C,xf as D,yf as F}from"./chunk-JJJDZPIN.js";var V=[[["","card-actions",""]],"*"],z=["[card-actions]","*"],B=(n,r)=>({nomargin:n,warn:r}),q=n=>({"bottom-margin":n});function A(n,r){n&1&&(i(0,"mat-icon"),p(1,"keyboard_arrow_down"),o())}function G(n,r){n&1&&(i(0,"mat-icon"),p(1,"keyboard_arrow_up"),o())}function H(n,r){if(n&1){let t=h();i(0,"div",3)(1,"h2",5),p(2),o(),M(3,"span",6),C(4),i(5,"button",7),O("click",function(){g(t);let a=m(2);return f(a.expanded=!a.expanded)}),d(6,A,2,0,"mat-icon"),d(7,G,2,0,"mat-icon"),o()()}if(n&2){let t=m(2);e(2),w(t.title),e(4),l(t.expanded?-1:6),e(),l(t.expanded?7:-1)}}function J(n,r){if(n&1&&(i(0,"p",4),p(1),o()),n&2){let t=m(2);e(),v(" ",t.description," ")}}function K(n,r){if(n&1&&(i(0,"div",1),d(1,H,8,3,"div",3),d(2,J,2,1,"p",4),o()),n&2){let t=m();s("ngClass",y(3,q,t.expanded)),e(),l(t.title?1:-1),e(),l(t.description?2:-1)}}function L(n,r){n&1&&(i(0,"div",2),C(1,1),o())}var X=(()=>{class n{constructor(){this.title="",this.description="",this.expanded=!0,this.warn=!1,this.nomargin=!1}static{this.\u0275fac=function(c){return new(c||n)}}static{this.\u0275cmp=u({type:n,selectors:[["cnsl-card"]],inputs:{title:"title",description:"description",expanded:"expanded",warn:"warn",nomargin:"nomargin"},standalone:!1,ngContentSelectors:z,decls:3,vars:6,consts:[["data-e2e","app-card",1,"card",3,"ngClass"],[1,"header",3,"ngClass"],[1,"card-content"],[1,"row"],[1,"desc","cnsl-secondary-text"],["data-e2e","app-card-title",1,"title"],[1,"fill-space"],["type","button","matTooltip","Expand or collapse","mat-icon-button","",1,"button",3,"click"]],template:function(c,a){c&1&&(P(V),i(0,"div",0),d(1,K,3,5,"div",1),d(2,L,2,0,"div",2),o()),c&2&&(s("ngClass",b(3,B,a.nomargin,a.warn)),e(),l(a.title||a.description?1:-1),e(),l(a.expanded?2:-1))},dependencies:[T,E,j,D],styles:[`
.card[_ngcontent-%COMP%] {
  margin: 1rem 0;
  padding: 1rem 1.5rem;
  border-radius: 0.5rem;
  padding-top: 1rem;
  min-width: 300px;
}
.card.nomargin[_ngcontent-%COMP%] {
  margin: 0;
}
.card[_ngcontent-%COMP%]   .header[_ngcontent-%COMP%] {
  margin-top: 0;
}
.card[_ngcontent-%COMP%]   .header.bottom-margin[_ngcontent-%COMP%] {
  margin-bottom: 1rem;
}
.card[_ngcontent-%COMP%]   .header[_ngcontent-%COMP%]   .row[_ngcontent-%COMP%] {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.card[_ngcontent-%COMP%]   .header[_ngcontent-%COMP%]   .row[_ngcontent-%COMP%]   .title[_ngcontent-%COMP%] {
  margin: 0;
  font-weight: 400;
  font-size: 16px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  text-overflow: ellipsis;
  overflow: hidden;
}
.card[_ngcontent-%COMP%]   .header[_ngcontent-%COMP%]   .row[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.card[_ngcontent-%COMP%]   .header[_ngcontent-%COMP%]   .row[_ngcontent-%COMP%]   .button[_ngcontent-%COMP%] {
  margin-right: -0.5rem;
}
.card[_ngcontent-%COMP%]   .header[_ngcontent-%COMP%]   .desc[_ngcontent-%COMP%] {
  font-size: 14px;
  margin-top: 0.5rem;
}
.card[_ngcontent-%COMP%]   .card-content[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: column;
  width: 100%;
}
@media only screen and (max-width: 500px) {
  .card[_ngcontent-%COMP%] {
    margin: 0.5rem 0;
    padding: 1rem;
  }
}`],changeDetection:0})}}return n})();var an=(()=>{class n{static{this.\u0275fac=function(c){return new(c||n)}}static{this.\u0275mod=x({type:n})}static{this.\u0275inj=_({imports:[S,I,k,F]})}}return n})();export{X as a,an as b};
