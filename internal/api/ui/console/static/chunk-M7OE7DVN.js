import{a as M,b as S,c as R,d as V,f as E,j as T}from"./chunk-THPXABN5.js";import{a as b}from"./chunk-B5XAIQQN.js";import{$b as h,Ia as e,Jb as m,Kb as P,Lb as C,Nb as _,Qa as f,Tf as O,_b as y,ab as l,cb as a,da as x,dc as u,ec as w,fc as v,hb as g,ib as s,jb as p,kb as d,vb as c}from"./chunk-JJJDZPIN.js";var en=(()=>{class i{constructor(){}buildValidators(n){let t=[E];return n?.minLength&&t.push(T(Number(n.minLength))),n?.hasLowercase&&t.push(V),n?.hasUppercase&&t.push(R),n?.hasNumber&&t.push(S),n?.hasSymbol&&t.push(M),t}static{this.\u0275fac=function(t){return new(t||i)}}static{this.\u0275prov=x({token:i,factory:i.\u0275fac,providedIn:"root"})}}return i})();var I=()=>({value:70}),N=i=>({value:i});function B(i,o){i&1&&d(0,"i",3)}function U(i,o){if(i&1&&(s(0,"div",5),d(1,"mat-progress-spinner",6),p()),i&2){let n=c(3);e(),g("color",o?"warn":"valid")("value",(n.password==null||n.password.value==null?null:n.password.value.length)/n.minLength*100)}}function A(i,o){i&1&&d(0,"i",2)}function D(i,o){if(i&1&&l(0,U,2,2,"div",5)(1,A,1,0,"i",2),i&2){let n,t=c(2);a((n=t.password&&t.password.errors&&t.password.errors.minlength||(t.password==null||t.password.value==null?null:t.password.value.length)===0)?0:1,n)}}function F(i,o){if(i&1&&(s(0,"div",1),l(1,B,1,0,"i",3)(2,D,2,1),s(3,"span",4),m(4),u(5,"translate"),p()()),i&2){let n=c();e(),a((n.password==null||n.password.value==null?null:n.password.value.length)===0?1:2),e(3),_("",v(5,4,"USER.PASSWORD.MINLENGTHERROR",h(7,N,n.minLength))," (",n.password==null||n.password.value==null?null:n.password.value.length,"/",n.minLength,") ")}}function G(i,o){i&1&&d(0,"i",3)}function z(i,o){i&1&&d(0,"i",2)}function W(i,o){if(i&1&&(s(0,"div",1),l(1,G,1,0,"i",3),l(2,z,1,0,"i",2),s(3,"span",4),m(4),u(5,"translate"),p()()),i&2){let n=c();e(),a(n.password!=null&&n.password.pristine||!(n.password==null||n.password.errors==null)&&n.password.errors.errorssymbolerror?1:-1),e(),a(n.password!=null&&n.password.dirty&&!(!(n.password==null||n.password.errors==null)&&n.password.errors.errorssymbolerror)?2:-1),e(2),C(" ",w(5,3,"ERRORS.SYMBOLERROR"))}}function j(i,o){i&1&&d(0,"i",3)}function k(i,o){i&1&&d(0,"i",2)}function H(i,o){if(i&1&&(s(0,"div",1),l(1,j,1,0,"i",3),l(2,k,1,0,"i",2),s(3,"span",4),m(4),u(5,"translate"),p()()),i&2){let n=c();e(),a(n.password!=null&&n.password.pristine||!(n.password==null||n.password.errors==null)&&n.password.errors.errorsnumbererror?1:-1),e(),a(n.password!=null&&n.password.dirty&&!(!(n.password==null||n.password.errors==null)&&n.password.errors.errorsnumbererror)?2:-1),e(2),C(" ",w(5,3,"ERRORS.NUMBERERROR"))}}function X(i,o){i&1&&d(0,"i",3)}function Y(i,o){i&1&&d(0,"i",2)}function q(i,o){if(i&1&&(s(0,"div",1),l(1,X,1,0,"i",3),l(2,Y,1,0,"i",2),s(3,"span",4),m(4),u(5,"translate"),p()()),i&2){let n=c();e(),a(n.password!=null&&n.password.pristine||!(n.password==null||n.password.errors==null)&&n.password.errors.errorsuppercasemissing?1:-1),e(),a(n.password!=null&&n.password.dirty&&!(!(n.password==null||n.password.errors==null)&&n.password.errors.errorsuppercasemissing)?2:-1),e(2),C(" ",w(5,3,"ERRORS.UPPERCASEMISSING"))}}function J(i,o){i&1&&d(0,"i",3)}function K(i,o){i&1&&d(0,"i",2)}function Q(i,o){if(i&1&&(s(0,"div",1),l(1,J,1,0,"i",3),l(2,K,1,0,"i",2),s(3,"span",4),m(4),u(5,"translate"),p()()),i&2){let n=c();e(),a(n.password!=null&&n.password.pristine||!(n.password==null||n.password.errors==null)&&n.password.errors.errorslowercasemissing?1:-1),e(),a(n.password!=null&&n.password.dirty&&!(!(n.password==null||n.password.errors==null)&&n.password.errors.errorslowercasemissing)?2:-1),e(2),P(w(5,3,"ERRORS.LOWERCASEMISSING"))}}function Z(i,o){i&1&&d(0,"i",2)}function $(i,o){i&1&&d(0,"i",3)}var an=(()=>{class i{constructor(){this.password=null}get minLength(){return Number(this.policy.minLength)}static{this.\u0275fac=function(t){return new(t||i)}}static{this.\u0275cmp=f({type:i,selectors:[["cnsl-password-complexity-view"]],inputs:{password:"password",policy:"policy"},standalone:!1,decls:12,vars:14,consts:[[1,"validation-col"],[1,"val"],[1,"las","la-check","green"],[1,"las","la-times","red"],[1,"cnsl-secondary-text"],[1,"complexity-sp-wrapper"],["diameter","20","mode","determinate",1,"complexity-spinner",3,"color","value"]],template:function(t,r){t&1&&(s(0,"div",0),l(1,F,6,9,"div",1),l(2,W,6,5,"div",1),l(3,H,6,5,"div",1),l(4,q,6,5,"div",1),l(5,Q,6,5,"div",1),s(6,"div",1),l(7,Z,1,0,"i",2),l(8,$,1,0,"i",3),s(9,"span",4),m(10),u(11,"translate"),p()()()),t&2&&(e(),a(r.policy.minLength?1:-1),e(),a(r.policy.hasSymbol?2:-1),e(),a(r.policy.hasNumber?3:-1),e(),a(r.policy.hasUppercase?4:-1),e(),a(r.policy.hasLowercase?5:-1),e(2),a((r.password==null||r.password.value==null?null:r.password.value.length)===0||(r.password==null||r.password.value==null?null:r.password.value.length)<=70?7:-1),e(),a((r.password==null||r.password.value==null?null:r.password.value.length)>70?8:-1),e(2),_("",v(11,10,"USER.PASSWORD.MAXLENGTHERROR",y(13,I))," (",r.password==null||r.password.value==null?null:r.password.value.length,"/",70,") "))},dependencies:[b,O],styles:[`
.validation-col[_ngcontent-%COMP%] {
  display: flex;
  flex-wrap: wrap;
  padding: 1rem 0;
  width: 100%;
}
.validation-col.between[_ngcontent-%COMP%] {
  margin: 0 0.5rem;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
  flex-basis: 50%;
  padding: 2px 0;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] {
  font-size: 14px;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   .complexity-sp-wrapper[_ngcontent-%COMP%] {
  height: 20px;
  width: 20px;
  margin-right: 1rem;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   .complexity-sp-wrapper[_ngcontent-%COMP%]   i[_ngcontent-%COMP%] {
  font-size: 0.9rem;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translateX(-50%) translateY(-50%);
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   .complexity-sp-wrapper[_ngcontent-%COMP%]   .complexity-spinner[color=valid][_ngcontent-%COMP%] {
  color: #56a392;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   i[_ngcontent-%COMP%] {
  margin-right: 1rem;
  font-size: 20px;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   i.green[_ngcontent-%COMP%] {
  color: #56a392;
}
.validation-col[_ngcontent-%COMP%]   .val[_ngcontent-%COMP%]   i.red[_ngcontent-%COMP%] {
  color: var(--warn);
}`]})}}return i})();export{en as a,an as b};
