import{a as Ut,b as Qt}from"./chunk-T6LU3U55.js";import{a as Dt}from"./chunk-ETEO5UA4.js";import{c as At,d as It,e as kt,f as Bt,g as Vt,h as Rt,i as Ft,j as zt,k as Nt,l as $t,m as Lt,n as Ht,q as jt,r as Wt}from"./chunk-IGN5GQOU.js";import{b as bt,c as wt,d as vt,e as Et}from"./chunk-VBDBOWRG.js";import{a as Ot,b as Pt}from"./chunk-B5XAIQQN.js";import{c as St}from"./chunk-NL32LUB7.js";import{b as ot,c as rt}from"./chunk-NJ3MXKNE.js";import{Ab as G,Bb as K,Dg as ht,Ee as Z,Fe as tt,Fg as xt,Gg as yt,Hc as J,Ia as a,Ie as et,Jb as s,Je as nt,Kb as C,Ke as it,Lb as y,Le as at,Na as T,Ne as lt,Oc as X,Pb as B,Qa as O,Qb as V,Ra as j,Rb as R,Se as dt,Te as mt,Tf as v,Uf as gt,Va as P,Vb as F,W as L,Wb as z,We as ct,Ze as st,Zg as Tt,_b as N,_e as pt,ab as g,cb as h,dc as m,ea as H,eb as W,ec as c,fb as U,fc as q,g as $,gb as Q,hb as p,ib as o,jb as l,kb as f,lf as _t,na as u,oa as M,ob as I,pb as k,rb as b,rf as ft,s as D,sf as w,tb as x,ua as A,uf as Ct,vb as _,xf as ut,yf as Mt,zb as Y}from"./chunk-JJJDZPIN.js";import{i as S}from"./chunk-JDX2CRWC.js";var Yt=()=>({standalone:!0});function Xt(t,d){if(t&1&&(o(0,"p",5),s(1),m(2,"timestampToDate"),m(3,"localizedDate"),l()),t&2){let e=_();a(),C(q(3,3,c(2,1,e.ts),"dd. MMM, HH:mm"))}}function Zt(t,d){if(t&1){let e=b();o(0,"form",11),x("ngSubmit",function(){let i=u(e).$index,r=_();return M(r.saveElement(i))}),o(1,"div",12)(2,"cnsl-form-field",13,0)(4,"cnsl-label"),s(5),m(6,"translate"),l(),o(7,"input",14),R("ngModelChange",function(i){let r=u(e).$implicit;return V(r.key,i)||(r.key=i),M(i)}),l()(),o(8,"cnsl-form-field",13,1)(10,"cnsl-label"),s(11),m(12,"translate"),l(),o(13,"input",14),R("ngModelChange",function(i){let r=u(e).$implicit;return V(r.value,i)||(r.value=i),M(i)}),l()(),o(14,"button",15),m(15,"translate"),f(16,"i",16),l(),o(17,"button",17),m(18,"translate"),x("click",function(){let i=u(e).$index,r=_();return M(r.removeEntry(i))}),f(19,"i",18),l()()()}if(t&2){let e=d.$implicit,n=d.$index,i=_();a(2),p("id",z("key",n)),a(3),C(c(6,16,"METADATA.KEY")),a(2),B("ngModel",e.key),p("ngModelOptions",N(24,Yt)),a(),p("id",z("value",n)),a(3),C(c(12,18,"METADATA.VALUE")),a(2),B("ngModel",e.value),p("ngModelOptions",N(25,Yt)),a(),p("matTooltip",F(c(15,20,"ACTIONS.SAVE")))("disabled",!(e.key&&e.value)),a(3),p("matTooltip",F(c(18,22,"ACTIONS.REMOVE")))("disabled",i.metadata.length<2&&n===0&&!e.key)}}var Te=(()=>{class t{constructor(e,n,i){this.toast=e,this.dialogRef=n,this.data=i,this.metadata=[];let r=new TextDecoder;this.metadata=i.metadata.map(({key:Kt,value:E})=>({key:Kt,value:typeof E=="string"?E:r.decode(E)}))}addEntry(){this.metadata.push({key:"",value:""})}removeEntry(e){return S(this,null,function*(){let n=this.metadata[e].key;if(!n){this.metadata.splice(e,1);return}try{yield this.data.removeFcn(n)}catch(i){this.toast.showError(i);return}this.toast.showInfo("METADATA.REMOVESUCCESS",!0),this.metadata.splice(e,1),this.metadata.length===0&&this.addEntry()})}saveElement(e){return S(this,null,function*(){let{key:n,value:i}=this.metadata[e];if(!(!n||!i))try{yield this.data.setFcn(n,i),this.toast.showInfo("METADATA.SETSUCCESS",!0)}catch(r){this.toast.showError(r)}})}closeDialog(){this.dialogRef.close()}static{this.\u0275fac=function(n){return new(n||t)(T(Tt),T(Z),T(tt))}}static{this.\u0275cmp=O({type:t,selectors:[["cnsl-metadata-dialog"]],standalone:!1,decls:20,vars:10,consts:[["key",""],["value",""],[1,"title-row"],["mat-dialog-title","",1,"metadata-title"],[1,"fill-space"],[1,"ts","cnsl-secondary-text"],["mat-dialog-content","",1,"metadata-dialog-content"],["mat-stroked-button","","type","button",3,"click"],[1,"cnsl-action-button"],["mat-dialog-actions","",1,"action"],["cdkFocusInitial","","mat-stroked-button","",1,"ok-button",3,"click"],[3,"ngSubmit"],[1,"content"],[1,"formfield",3,"id"],["cnslInput","",3,"ngModelChange","ngModel","ngModelOptions"],["mat-icon-button","","type","submit","color","primary",1,"set-button",3,"disabled","matTooltip"],[1,"las","la-save"],["mat-icon-button","","type","button","color","warn",1,"rm-button",3,"click","disabled","matTooltip"],[1,"las","la-trash"]],template:function(n,i){n&1&&(o(0,"div",2)(1,"h1",3),s(2),m(3,"translate"),l(),f(4,"span",4),g(5,Xt,4,6,"p",5),l(),o(6,"div",6),U(7,Zt,20,26,"form",null,W),o(9,"button",7),x("click",function(){return i.addEntry()}),o(10,"div",8)(11,"mat-icon"),s(12,"add"),l(),o(13,"span"),s(14),m(15,"translate"),l()()()(),o(16,"div",9)(17,"button",10),x("click",function(){return i.closeDialog()}),s(18),m(19,"translate"),l()()),n&2&&(a(2),C(c(3,4,"METADATA.TITLE")),a(3),h(i.ts?5:-1),a(2),Q(i.metadata),a(7),y(" ",c(15,6,"ACTIONS.ADD")),a(4),y(" ",c(19,8,"ACTIONS.CLOSE")," "))},dependencies:[et,it,nt,w,ft,ht,xt,yt,ot,ut,pt,lt,dt,mt,st,ct,v,bt,vt],styles:[`
.title-row[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
}
.title-row[_ngcontent-%COMP%]   .metadata-title[_ngcontent-%COMP%] {
  font-size: 1.3rem;
  margin: 0;
}
.title-row[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.title-row[_ngcontent-%COMP%]   .ts[_ngcontent-%COMP%] {
  margin: 0;
  font-size: 14px;
}
.title-row[_ngcontent-%COMP%]   .icon-button[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%] {
  font-size: 1.2rem;
}
.metadata-dialog-content[_ngcontent-%COMP%] {
  min-width: 400px;
}
.metadata-dialog-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
  margin: 0 -0.5rem;
}
.metadata-dialog-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%] {
  flex: 1;
  margin: 0 0.5rem;
}
@media only screen and (max-width: 450px) {
  .metadata-dialog-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%] {
    flex-basis: 100%;
  }
}
.metadata-dialog-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .rm-button[_ngcontent-%COMP%], 
.metadata-dialog-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .set-button[_ngcontent-%COMP%] {
  margin-top: 14px;
}
.action[_ngcontent-%COMP%] {
  display: flex;
  justify-content: flex-end;
}
.action[_ngcontent-%COMP%]   .ok-button[_ngcontent-%COMP%] {
  margin-left: 0.5rem;
}
.action[_ngcontent-%COMP%]   button[_ngcontent-%COMP%] {
  border-radius: 0.5rem;
}`]})}}return t})();function te(t,d){t&1&&f(0,"mat-spinner",1)}function ee(t,d){t&1&&(o(0,"th",13),s(1),m(2,"translate"),l()),t&2&&(a(),C(c(2,1,"METADATA.KEY")))}function ne(t,d){if(t&1&&(o(0,"span",15),s(1),l()),t&2){let e=_().$implicit;a(),y(" ",e.key," ")}}function ie(t,d){if(t&1&&(o(0,"td",14),g(1,ne,2,1,"span",15),l()),t&2){let e=d.$implicit;a(),h(e!=null&&e.key?1:-1)}}function ae(t,d){t&1&&(o(0,"th",13),s(1),m(2,"translate"),l()),t&2&&(a(),C(c(2,1,"METADATA.VALUE")))}function oe(t,d){if(t&1&&(o(0,"span",15),s(1),l()),t&2){let e=_().$implicit;a(),y(" ",e.value," ")}}function re(t,d){if(t&1&&(o(0,"td",14),g(1,oe,2,1,"span",15),l()),t&2){let e=d.$implicit;a(),h(e!=null&&e.value?1:-1)}}function le(t,d){t&1&&f(0,"tr",16)}function de(t,d){t&1&&f(0,"tr",17)}function me(t,d){t&1&&(o(0,"div",12),f(1,"i",18),o(2,"span"),s(3),m(4,"translate"),l()()),t&2&&(a(3),C(c(4,1,"USER.MFA.EMPTY")))}function ce(t,d){if(t&1){let e=b();o(0,"cnsl-refresh-table",3),x("refreshed",function(){u(e);let i=_();return M(i.refresh.emit())}),o(1,"button",4),x("click",function(){u(e);let i=_();return M(i.editClicked.emit())}),s(2),m(3,"translate"),l(),o(4,"table",5),I(5,6),P(6,ee,3,3,"th",7)(7,ie,2,1,"td",8),k(),I(8,9),P(9,ae,3,3,"th",7)(10,re,2,1,"td",8),k(),P(11,le,1,0,"tr",10)(12,de,1,0,"tr",11),l(),g(13,me,5,3,"div",12),l()}if(t&2){let e=d,n=_();p("loading",n.loading),a(),p("disabled",n.disabled),a(),y(" ",c(3,7,"ACTIONS.EDIT")," "),a(2),p("dataSource",e),a(7),p("matHeaderRowDef",n.displayedColumns),a(),p("matRowDefColumns",n.displayedColumns),a(),h(!n.loading&&!(!(e==null||e.data==null)&&e.data.length)?13:-1)}}var Ne=(()=>{class t{set metadata(e){this.metadata$.next(e)}constructor(){this.disabled=!1,this.loading=!1,this.editClicked=new A,this.refresh=new A,this.displayedColumns=["key","value"],this.metadata$=new $(1)}ngOnInit(){this.dataSource$=this.metadata$.pipe(D(e=>{let n=new TextDecoder;return e.map(({key:i,value:r})=>({key:i,value:typeof r=="string"?r:n.decode(r)}))}),L([]),D(e=>new Ht(e)))}static{this.\u0275fac=function(n){return new(n||t)}}static{this.\u0275cmp=O({type:t,selectors:[["cnsl-metadata"]],viewQuery:function(n,i){if(n&1&&Y(Dt,5),n&2){let r;G(r=K())&&(i.sort=r.first)}},inputs:{metadata:"metadata",disabled:"disabled",loading:"loading",description:"description"},outputs:{editClicked:"editClicked",refresh:"refresh"},standalone:!1,decls:5,vars:8,consts:[[1,"metadata-details",3,"title","description"],["card-actions","","diameter","20",1,"spinner"],[3,"loading"],[3,"refreshed","loading"],["actions","","mat-raised-button","","color","primary",1,"edit",3,"click","disabled"],["mat-table","",1,"table",3,"dataSource"],["matColumnDef","key"],["mat-header-cell","",4,"matHeaderCellDef"],["mat-cell","",4,"matCellDef"],["matColumnDef","value"],["mat-header-row","",4,"matHeaderRowDef"],["class","highlight","mat-row","",4,"matRowDef","matRowDefColumns"],[1,"no-content-row"],["mat-header-cell",""],["mat-cell",""],[1,"centered"],["mat-header-row",""],["mat-row","",1,"highlight"],[1,"las","la-exclamation"]],template:function(n,i){if(n&1&&(o(0,"cnsl-card",0),m(1,"translate"),g(2,te,1,0,"mat-spinner",1),g(3,ce,14,9,"cnsl-refresh-table",2),m(4,"async"),l()),n&2){let r;p("title",c(1,4,"DESCRIPTIONS.METADATA_TITLE"))("description",i.description),a(2),h(i.loading?2:-1),a(),h((r=c(4,6,i.dataSource$))?3:-1,r)}},dependencies:[Ot,Ut,w,jt,At,kt,Ft,Bt,It,zt,Vt,Rt,Nt,$t,J,v],styles:[`
.metadata-details[_ngcontent-%COMP%] {
  padding-bottom: 1rem;
}
.metadata-details[_ngcontent-%COMP%]   .refresh[_ngcontent-%COMP%] {
  margin-left: 0.5rem;
  font-size: 1.2rem;
}
.metadata-details[_ngcontent-%COMP%]   .refresh[_ngcontent-%COMP%]   i[_ngcontent-%COMP%] {
  font-size: 1.2rem;
}
.metadata-details[_ngcontent-%COMP%]   .edit[_ngcontent-%COMP%] {
  font-size: 14px;
}
.metadata-details[_ngcontent-%COMP%]   .meta-row[_ngcontent-%COMP%] {
  display: flex;
  margin-bottom: 0.5rem;
  align-items: center;
}
.metadata-details[_ngcontent-%COMP%]   .meta-row[_ngcontent-%COMP%]   .first[_ngcontent-%COMP%] {
  flex: 1;
  font-size: 13px;
  margin-right: 0.5rem;
}
.metadata-details[_ngcontent-%COMP%]   .meta-row[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.metadata-details[_ngcontent-%COMP%]   .meta-row[_ngcontent-%COMP%]   .second[_ngcontent-%COMP%] {
  font-size: 13px;
}
.metadata-details[_ngcontent-%COMP%]   .metadata-set[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: column;
  margin-bottom: 0.5rem;
}
.metadata-details[_ngcontent-%COMP%]   .metadata-set[_ngcontent-%COMP%]   .first[_ngcontent-%COMP%] {
  font-size: 14px;
}
.border-t[_ngcontent-%COMP%] {
  border-top: 1px solid rgba(129, 134, 138, 0.2509803922);
}
.edit[_ngcontent-%COMP%] {
  font-size: 14px;
  cursor: pointer;
}
.empty-desc[_ngcontent-%COMP%] {
  margin: 0;
  font-size: 14px;
  margin-bottom: 0.5rem;
}
.refresh-btn[_ngcontent-%COMP%] {
  float: left;
}
.refresh-btn[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%] {
  font-size: 1.2rem;
}`]})}}return t})();var rn=(()=>{class t{static{this.\u0275fac=function(n){return new(n||t)}}static{this.\u0275mod=j({type:t})}static{this.\u0275inj=H({imports:[X,at,Pt,Qt,Ct,gt,St,rt,Mt,_t,wt,Et,Wt,Lt]})}}return t})();export{Te as a,Ne as b,rn as c};
