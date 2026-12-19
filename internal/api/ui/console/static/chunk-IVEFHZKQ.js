import{a as L,b as F}from"./chunk-LGQQC4CT.js";import{c as N}from"./chunk-NL32LUB7.js";import{c as G}from"./chunk-NJ3MXKNE.js";import{Ee as P,Fe as j,Ia as a,Ie as v,Jb as s,Je as w,Kb as S,Ke as A,Lb as u,Le as k,Oc as O,Qa as y,Ra as h,Tf as U,Uf as E,_b as T,ab as b,cb as D,dc as c,ea as f,ec as d,ha as m,hb as R,ib as i,jb as l,kb as I,na as _,oa as C,rb as x,sf as K,tb as r,uf as B,vb as g,xa as M}from"./chunk-JJJDZPIN.js";var W=()=>["select","key","displayname","group"];function z(e,H){if(e&1){let t=x();i(0,"cnsl-project-roles-table",8),r("changedSelection",function(o){_(t);let p=g();return C(p.selectRoles(o))}),l()}if(e&2){let t=g();R("displayedColumns",T(5,W))("projectId",t.data.projectId)("grantId",t.data.grantId??"")("selectedKeys",t.data.selectedRoleKeysList)("showSelectionActionButton",!1)}}var ee=(()=>{class e{constructor(){this.data=m(j),this.dialogRef=m(P),this.selectedRoleKeys=M([...this.data.selectedRoleKeysList])}selectRoles(t){this.selectedRoleKeys.set(t)}closeDialog(){this.dialogRef.close()}closeDialogWithSuccess(){this.dialogRef.close({roles:this.selectedRoleKeys()})}static{this.\u0275fac=function(n){return new(n||e)}}static{this.\u0275cmp=y({type:e,selectors:[["cnsl-user-grant-role-dialog"]],standalone:!1,decls:14,vars:10,consts:[["mat-dialog-title","",1,"title"],["mat-dialog-content",""],[1,"dialog-table-wrapper"],[1,"role-table",3,"displayedColumns","projectId","grantId","selectedKeys","showSelectionActionButton"],["mat-dialog-actions","",1,"action"],["mat-stroked-button","",3,"click"],[1,"fill-space"],["mat-raised-button","","color","primary",1,"ok-button",3,"click"],[1,"role-table",3,"changedSelection","displayedColumns","projectId","grantId","selectedKeys","showSelectionActionButton"]],template:function(n,o){n&1&&(i(0,"span",0),s(1),c(2,"translate"),l(),i(3,"div",1)(4,"div",2),b(5,z,1,6,"cnsl-project-roles-table",3),l()(),i(6,"div",4)(7,"button",5),r("click",function(){return o.closeDialog()}),s(8),c(9,"translate"),l(),I(10,"span",6),i(11,"button",7),r("click",function(){return o.closeDialogWithSuccess()}),s(12),c(13,"translate"),l()()),n&2&&(a(),S(d(2,4,o.data.i18nTitle)),a(4),D(o.data.projectId?5:-1),a(3),u(" ",d(9,6,"ACTIONS.CANCEL")," "),a(4),u(" ",d(13,8,"ACTIONS.CHANGE")," "))},dependencies:[v,A,w,K,L,U],styles:[`
.title[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  margin-top: 0;
}
.dialog-table-wrapper[_ngcontent-%COMP%] {
  max-height: 500px;
  overflow-y: auto;
}
.dialog-table-wrapper[_ngcontent-%COMP%]   .role-table[_ngcontent-%COMP%] {
  display: block;
  width: 100%;
  margin-top: 1rem;
}
.action[_ngcontent-%COMP%] {
  display: flex;
}
.action[_ngcontent-%COMP%]   button[_ngcontent-%COMP%] {
  border-radius: 0.5rem;
}
.action[_ngcontent-%COMP%]   .ok-button[_ngcontent-%COMP%] {
  margin-left: 0.5rem;
}
.action[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}`]})}}return e})();var pe=(()=>{class e{static{this.\u0275fac=function(n){return new(n||e)}}static{this.\u0275mod=h({type:e})}static{this.\u0275inj=f({imports:[O,N,k,B,G,E,F]})}}return e})();export{ee as a,pe as b};
