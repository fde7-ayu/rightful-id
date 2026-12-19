import{a as X}from"./chunk-UGRPOPJU.js";import{a as Q}from"./chunk-FQLI7WF2.js";import{c as Y}from"./chunk-NL32LUB7.js";import{a as H,c as K}from"./chunk-NMJ3WFP2.js";import{a as U}from"./chunk-SBHN3K5O.js";import{c as I}from"./chunk-NJ3MXKNE.js";import{Ad as T,Dg as J,Fg as q,Gg as W,Ia as r,Jb as g,Kb as M,Lb as j,Na as a,Ne as N,Oc as E,Pb as _,Qa as P,Qb as y,Qg as V,Ra as u,Rb as S,Se as R,Te as w,Tf as D,Uf as G,Ug as h,Vb as b,We as A,Ze as F,Zg as z,_b as O,_e as B,dc as s,ea as d,ec as p,hb as f,ib as i,jb as c,lf as x,sf as k,sg as it,tb as C,uf as L,zc as v}from"./chunk-JJJDZPIN.js";import{h as nt}from"./chunk-JDX2CRWC.js";var $=nt(it());var rt=()=>({standalone:!0}),tt=(()=>{class t{constructor(o,e,n,l,m){this.router=o,this.toast=e,this.mgmtService=n,this._location=l,this.project=new $.AddProjectRequest().toObject();let ot={type:H.ORG,routerLink:["/org"]};m.setBreadcrumb([ot])}saveProject(){this.mgmtService.addProject(this.project).then(o=>{this.toast.showInfo("PROJECT.TOAST.CREATED",!0),this.router.navigate(["projects",o.id],{queryParams:{new:!0}})}).catch(o=>{this.toast.showError(o)})}close(){this._location.back()}static{this.\u0275fac=function(e){return new(e||t)(a(V),a(z),a(U),a(v),a(K))}}static{this.\u0275cmp=P({type:t,selectors:[["cnsl-project-create"]],standalone:!1,decls:15,vars:19,consts:[[3,"closed","title","createSteps","currentCreateStep"],["cdkFocusRegionStart","",3,"ngSubmit"],[1,"column"],["hintLabel","The name is required!",1,"formfield"],["cnslInput","","cdkFocusInitial","","autofocus","",3,"ngModelChange","ngModel","ngModelOptions"],["color","primary","mat-raised-button","","cdkFocusInitial","","type","submit","data-e2e","continue-button",1,"continue-button",3,"disabled"]],template:function(e,n){e&1&&(i(0,"cnsl-create-layout",0),s(1,"translate"),C("closed",function(){return n.close()}),i(2,"h1"),g(3),s(4,"translate"),c(),i(5,"form",1),C("ngSubmit",function(){return n.saveProject()}),i(6,"div",2)(7,"cnsl-form-field",3)(8,"cnsl-label"),g(9),s(10,"translate"),c(),i(11,"input",4),S("ngModelChange",function(m){return y(n.project.name,m)||(n.project.name=m),m}),c()()(),i(12,"button",5),g(13),s(14,"translate"),c()()()),e&2&&(f("title",b(p(1,10,"PROJECT.PAGES.CREATE")))("createSteps",1)("currentCreateStep",1),r(3),M(p(4,12,"PROJECT.PAGES.CREATE_DESC")),r(6),M(p(10,14,"PROJECT.NAME")),r(2),_("ngModel",n.project.name),f("ngModelOptions",O(18,rt)),r(),f("disabled",!n.project.name),r(),j(" ",p(14,16,"ACTIONS.CONTINUE")," "))},dependencies:[B,N,R,w,F,A,Q,J,q,W,k,D],styles:[`
h1[_ngcontent-%COMP%] {
  font-weight: 500;
}
.margin-right[_ngcontent-%COMP%] {
  margin-right: 0.5rem;
}
.column[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: column;
}
.column[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%] {
  max-width: 400px;
  display: block;
}
.column[_ngcontent-%COMP%]   .formfield.autocomplete[_ngcontent-%COMP%] {
  margin-top: 1rem;
}
.column[_ngcontent-%COMP%]   .slider[_ngcontent-%COMP%] {
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-size: 0.8rem;
}
.column[_ngcontent-%COMP%]   .access-token[_ngcontent-%COMP%] {
  width: 400px;
}
.continue-button[_ngcontent-%COMP%] {
  margin-top: 3rem;
  display: block;
  height: 3.5rem;
  padding: 0 4rem;
}`]})}}return t})();var at=[{path:"",component:tt,data:{animation:"AddPage"}}],et=(()=>{class t{static{this.\u0275fac=function(e){return new(e||t)}}static{this.\u0275mod=u({type:t})}static{this.\u0275inj=d({imports:[h.forChild(at),h]})}}return t})();var Bt=(()=>{class t{static{this.\u0275fac=function(e){return new(e||t)}}static{this.\u0275mod=u({type:t})}static{this.\u0275inj=d({imports:[T,et,E,x,X,Y,L,I,G]})}}return t})();export{Bt as default};
