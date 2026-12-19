import{Dg as k,Ee as v,Fe as h,Fg as B,Gg as w,Ia as t,Ie as I,Jb as o,Je as S,Kb as g,Ke as N,Lb as f,Mb as M,Na as p,Ne as O,Pb as D,Qa as C,Qb as b,Rb as y,Se as T,Tf as P,Ze as A,dc as l,ec as r,hb as _,ib as i,jb as a,sf as E,tb as c}from"./chunk-JJJDZPIN.js";var V=(()=>{class s{constructor(m,n){this.dialogRef=m,this.data=n,this.name="",this.name=n.name??""}closeDialog(m=""){this.dialogRef.close(m)}static{this.\u0275fac=function(n){return new(n||s)(p(v),p(h))}}static{this.\u0275cmp=C({type:s,selectors:[["cnsl-name-dialog"]],standalone:!1,decls:20,vars:18,consts:[["mat-dialog-title",""],["mat-dialog-content",""],[1,"desc","cnsl-secondary-text"],[1,"formfield"],["data-e2e","name","cnslInput","",3,"ngModelChange","ngModel"],["mat-dialog-actions","",1,"action"],["mat-stroked-button","",3,"click"],["data-e2e","dialog-submit","color","primary","mat-raised-button","",3,"click","disabled"]],template:function(n,e){n&1&&(i(0,"h1",0)(1,"span"),o(2),l(3,"translate"),a()(),i(4,"div",1)(5,"p",2),o(6),l(7,"translate"),a(),i(8,"cnsl-form-field",3)(9,"cnsl-label"),o(10),l(11,"translate"),a(),i(12,"input",4),y("ngModelChange",function(d){return b(e.name,d)||(e.name=d),d}),a()()(),i(13,"div",5)(14,"button",6),c("click",function(){return e.closeDialog()}),o(15),l(16,"translate"),a(),i(17,"button",7),c("click",function(){return e.closeDialog(e.name)}),o(18),l(19,"translate"),a()()),n&2&&(t(2),M("",r(3,8,e.data.titleKey)," ",e.data==null?null:e.data.number),t(4),g(r(7,10,e.data.descKey)),t(4),g(r(11,12,e.data.labelKey)),t(2),D("ngModel",e.name),t(3),f(" ",r(16,14,"ACTIONS.CLOSE")," "),t(2),_("disabled",!e.name),t(),f(" ",r(19,16,"ACTIONS.RENAME")," "))},dependencies:[I,N,S,E,k,B,w,O,T,A,P],styles:[`
h1[_ngcontent-%COMP%] {
  font-size: 1.5rem;
  margin: 0;
}
.desc[_ngcontent-%COMP%] {
  font-size: 14px;
}
.formfield[_ngcontent-%COMP%] {
  width: 100%;
}
.action[_ngcontent-%COMP%] {
  display: flex;
  justify-content: space-between;
}
.action[_ngcontent-%COMP%]   button[_ngcontent-%COMP%] {
  border-radius: 0.5rem;
}`]})}}return s})();export{V as a};
