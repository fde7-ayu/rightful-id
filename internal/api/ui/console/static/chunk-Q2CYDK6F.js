import{a as h,b as k}from"./chunk-WJQIQTDB.js";import{Ee as b,Fe as M,Ia as e,Ie as R,Jb as l,Je as v,Kb as d,Ke as D,Lb as P,Mb as L,Na as m,Pb as O,Qa as I,Qb as A,Rb as S,Se as N,Tf as G,Ze as y,dc as p,eb as C,ec as c,fb as T,gb as f,hb as _,ib as i,jb as o,pg as F,sf as B,tb as E,yg as j}from"./chunk-JJJDZPIN.js";import{h as x}from"./chunk-JDX2CRWC.js";var s=x(F());function w(a,V){if(a&1&&(i(0,"mat-radio-button",4)(1,"span",9),l(2),p(3,"translate"),o()()),a&2){let n=V.$implicit;_("value",n),e(2),d(c(3,2,"PROJECT.PAGES.PRIVATELABEL."+n+".TITLE"))}}var Q=(()=>{class a{constructor(n,r){this.dialogRef=n,this.data=r,this.setting=s.PrivateLabelingSetting.PRIVATE_LABELING_SETTING_UNSPECIFIED,this.settings=[s.PrivateLabelingSetting.PRIVATE_LABELING_SETTING_UNSPECIFIED,s.PrivateLabelingSetting.PRIVATE_LABELING_SETTING_ENFORCE_PROJECT_RESOURCE_OWNER_POLICY,s.PrivateLabelingSetting.PRIVATE_LABELING_SETTING_ALLOW_LOGIN_USER_RESOURCE_OWNER_POLICY],this.setting=r.setting}closeDialog(n){this.dialogRef.close(n)}static{this.\u0275fac=function(r){return new(r||a)(m(b),m(M))}}static{this.\u0275cmp=I({type:a,selectors:[["cnsl-project-private-labeling-dialog"]],standalone:!1,decls:20,vars:18,consts:[["mat-dialog-title","",1,"title"],["mat-dialog-content",""],[1,"desc","cnsl-secondary-text"],[1,"project-radio-group",3,"ngModelChange","ngModel"],[1,"radio-button",3,"value"],[1,"info"],["mat-dialog-actions","",1,"action"],["cdkFocusInitial","","mat-stroked-button","",3,"click"],["cdkFocusInitial","","color","primary","mat-raised-button","",3,"click","disabled"],[1,"label"]],template:function(r,t){r&1&&(i(0,"h1",0),l(1),p(2,"translate"),o(),i(3,"div",1)(4,"p",2),l(5),p(6,"translate"),o(),i(7,"mat-radio-group",3),S("ngModelChange",function(g){return A(t.setting,g)||(t.setting=g),g}),T(8,w,4,4,"mat-radio-button",4,C),o(),i(10,"cnsl-info-section",5),l(11),p(12,"translate"),o()(),i(13,"div",6)(14,"button",7),E("click",function(){return t.closeDialog()}),l(15),p(16,"translate"),o(),i(17,"button",8),E("click",function(){return t.closeDialog(t.setting)}),l(18),p(19,"translate"),o()()),r&2&&(e(),L("",c(2,8,"PROJECT.PAGES.PRIVATELABEL.DIALOG.TITLE")," ",t.data==null?null:t.data.number),e(4),d(c(6,10,"PROJECT.PAGES.PRIVATELABEL.DIALOG.DESCRIPTION")),e(2),O("ngModel",t.setting),e(),f(t.settings),e(3),d(c(12,12,"PROJECT.PAGES.PRIVATELABEL."+t.setting+".DESC")),e(4),P(" ",c(16,14,"ACTIONS.CLOSE")," "),e(2),_("disabled",t.setting===void 0),e(),P(" ",c(19,16,"ACTIONS.OK")," "))},dependencies:[R,D,v,B,N,y,h,k,j,G],styles:[`
.title[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  margin: 0;
}
.desc[_ngcontent-%COMP%] {
  font-size: 0.9rem;
}
.project-radio-group[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: column;
}
.project-radio-group[_ngcontent-%COMP%]   .radio-button[_ngcontent-%COMP%] {
  margin: 0.5rem 0;
}
.project-radio-group[_ngcontent-%COMP%]   .radio-button[_ngcontent-%COMP%]   .label[_ngcontent-%COMP%] {
  white-space: normal;
}
.info[_ngcontent-%COMP%] {
  margin: 1rem 0;
  display: block;
}
.action[_ngcontent-%COMP%] {
  display: flex;
  justify-content: space-between;
}
.action[_ngcontent-%COMP%]   button[_ngcontent-%COMP%] {
  border-radius: 0.5rem;
}`]})}}return a})();export{Q as a};
