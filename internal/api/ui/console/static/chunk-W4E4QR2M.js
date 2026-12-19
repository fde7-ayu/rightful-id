import{f as w}from"./chunk-THPXABN5.js";import{a as _t}from"./chunk-UGRPOPJU.js";import{a as bt}from"./chunk-FQLI7WF2.js";import{c as ht}from"./chunk-NL32LUB7.js";import{a as gt}from"./chunk-SBHN3K5O.js";import{c as Y}from"./chunk-NJ3MXKNE.js";import{Bf as P,Cf as I,Dg as ct,Ff as g,Fg as dt,Gg as ut,Ia as i,If as h,Jb as c,Kb as y,Kf as at,Lb as v,Mf as mt,Na as p,Ne as $,Nf as lt,Oc as J,Og as ft,Qa as x,Qg as Ct,Ra as _,Se as q,Te as U,Tf as pt,Uf as st,Ug as j,Vb as M,We as K,Ye as d,Zg as yt,_e as W,a as O,ab as A,cb as N,cf as z,dc as m,ea as b,eb as D,ec as l,ef as H,fb as k,ff as Q,gb as F,hb as s,ib as a,jb as r,kb as f,kf as X,lf as Z,mf as tt,na as S,oa as T,ob as B,pb as L,rb as G,rf as et,sf as nt,sg as wt,tb as C,uf as ot,vb as E,xf as it,yf as rt,zc as V}from"./chunk-JJJDZPIN.js";import{h as jt}from"./chunk-JDX2CRWC.js";var Et=jt(wt());function Ot(t,R){if(t&1){let e=G();a(0,"button",12),m(1,"translate"),C("click",function(){S(e);let o=E().$index,u=E();return T(u.removeEntry(o))}),f(2,"i",13),r()}t&2&&s("matTooltip",M(l(1,2,"ACTIONS.REMOVE")))}function St(t,R){if(t&1&&(a(0,"div",2),B(1,5),a(2,"div",6)(3,"cnsl-form-field",7)(4,"cnsl-label"),c(5),m(6,"translate"),r(),f(7,"input",8),r(),a(8,"cnsl-form-field",7)(9,"cnsl-label"),c(10),m(11,"translate"),r(),f(12,"input",9),r(),a(13,"cnsl-form-field",7)(14,"cnsl-label"),c(15),m(16,"translate"),r(),f(17,"input",10),r()(),A(18,Ot,3,4,"button",11),L(),r()),t&2){let e=R.$implicit,n=R.$index;s("@animate",void 0),i(),s("formGroup",e),i(4),y(l(6,6,"PROJECT.ROLE.KEY")),i(5),y(l(11,8,"PROJECT.ROLE.DISPLAY_NAME")),i(5),y(l(16,10,"PROJECT.ROLE.GROUP")),i(3),N(n!==0?18:-1)}}var vt=(()=>{class t{constructor(e,n,o,u,Pt,It){this.router=e,this.route=n,this.toast=o,this.mgmtService=u,this.fb=Pt,this._location=It,this.subscription=new O,this.projectId="",this.formGroup=this.fb.group({key:new d("",[w]),displayName:new d(""),group:new d("")}),this.formArray=new z([this.formGroup])}addEntry(){let e=this.fb.group({key:new d("",[w]),displayName:new d(""),group:new d("")});this.formArray.push(e)}removeEntry(e){this.formArray.removeAt(e)}ngOnInit(){this.subscription=this.route.params.subscribe(e=>this.getData(e))}ngOnDestroy(){this.subscription.unsubscribe()}getData({projectid:e}){this.projectId=e}addRole(){let e=this.formArray.value.map(n=>{let o=new Et.BulkAddProjectRolesRequest.Role;return o.setKey(n.key),o.setDisplayName(n.displayName),o.setGroup(n.group),o});this.mgmtService.bulkAddProjectRoles(this.projectId,e).then(()=>{this.toast.showInfo("PROJECT.TOAST.ROLESCREATED",!0),this.router.navigate(["projects",this.projectId],{queryParams:{id:"roles",new:!0}})}).catch(n=>{this.toast.showError(n)})}close(){this._location.back()}static{this.\u0275fac=function(n){return new(n||t)(p(Ct),p(ft),p(yt),p(gt),p(X),p(V))}}static{this.\u0275cmp=x({type:t,selectors:[["cnsl-project-role-create"]],standalone:!1,decls:14,vars:17,consts:[[3,"closed","title","createSteps","currentCreateStep"],[3,"ngSubmit"],[1,"newrole-content"],["color","primary","type","button","data-e2e","new-project-role-button","mat-stroked-button","",1,"add-line-btn",3,"click"],["color","primary","mat-raised-button","","type","submit","data-e2e","save-button",1,"continue-button",3,"disabled"],[3,"formGroup"],[1,"newrole"],[1,"formfield"],["cnslInput","","formControlName","key","data-e2e","role-key-input"],["cnslInput","","formControlName","displayName","data-e2e","role-display-name-input"],["cnslInput","","formControlName","group","data-e2e","role-group-input"],["mat-icon-button","","type","button","color","warn",3,"matTooltip"],["mat-icon-button","","type","button","color","warn",3,"click","matTooltip"],[1,"las","la-trash"]],template:function(n,o){n&1&&(a(0,"cnsl-create-layout",0),m(1,"translate"),C("closed",function(){return o.close()}),a(2,"h1"),c(3),m(4,"translate"),r(),a(5,"form",1),C("ngSubmit",function(){return o.addRole()}),k(6,St,19,12,"div",2,D),a(8,"button",3),C("click",function(){return o.addEntry()}),c(9),m(10,"translate"),r(),a(11,"button",4),c(12),m(13,"translate"),r()()()),n&2&&(s("title",M(l(1,9,"PROJECT.ROLE.ADDTITLE")))("createSteps",1)("currentCreateStep",1),i(3),y(l(4,11,"PROJECT.ROLE.ADDDESCRIPTION")),i(2),s("@list",void 0),i(),F(o.formArray.controls),i(3),v(" ",l(10,13,"PROJECT.ROLE.ADDNEWLINE")," "),i(2),s("disabled",o.formArray.invalid),i(),v(" ",l(13,15,"ACTIONS.SAVE")," "))},dependencies:[W,$,q,U,K,Q,H,ct,dt,ut,bt,nt,et,it,pt],styles:[`
.add-line-btn[_ngcontent-%COMP%] {
  margin-bottom: 1rem;
  border-radius: 0.5rem;
}
.newrole-content[_ngcontent-%COMP%] {
  padding-top: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1254901961);
  margin-bottom: 1rem;
  display: flex;
}
.newrole-content[_ngcontent-%COMP%]   .newrole[_ngcontent-%COMP%] {
  display: grid;
  grid-template-columns: 1fr;
  flex: 1;
}
@media only screen and (min-width: 1000px) {
  .newrole-content[_ngcontent-%COMP%]   .newrole[_ngcontent-%COMP%] {
    grid-template-columns: 1fr 1fr 1fr;
    grid-gap: 1rem;
  }
}
.newrole-content[_ngcontent-%COMP%]   button[_ngcontent-%COMP%] {
  align-self: flex-end;
  margin-bottom: 1rem;
}
.continue-button[_ngcontent-%COMP%] {
  margin-top: 3rem;
  display: block;
  height: 3.5rem;
  padding: 0 4rem;
}
@media only screen and (max-width: 450px) {
  .continue-button[_ngcontent-%COMP%] {
    margin-top: 1rem;
    margin-bottom: 2rem;
  }
}`],data:{animation:[P("list",[h(":enter",[mt("@animate",lt(80,at()))])]),P("animate",[h(":enter",[g({opacity:0,transform:"translateY(-100%)"}),I("100ms",g({opacity:1,transform:"translateY(0)"}))]),h(":leave",[g({opacity:1,transform:"translateY(0)"}),I("100ms",g({opacity:0,transform:"translateY(100%)"}))])])]}})}}return t})();var Tt=[{path:"",component:vt,data:{animation:"AddPage"}}],Mt=(()=>{class t{static{this.\u0275fac=function(n){return new(n||t)}}static{this.\u0275mod=_({type:t})}static{this.\u0275inj=b({imports:[j.forChild(Tt),j]})}}return t})();var pe=(()=>{class t{static{this.\u0275fac=function(n){return new(n||t)}}static{this.\u0275mod=_({type:t})}static{this.\u0275inj=b({imports:[Mt,J,Z,tt,ht,_t,ot,Y,rt,st]})}}return t})();export{pe as default};
