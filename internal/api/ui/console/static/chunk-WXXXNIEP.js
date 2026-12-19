import{a as B}from"./chunk-VF6EZKW7.js";import{Cc as z,Eb as c,Fa as h,Ia as r,Jb as S,Kb as y,Na as I,Oc as b,Qa as O,Ra as f,Rg as j,Tf as R,Uf as U,Ug as M,Va as s,Vb as T,_b as v,dc as u,ea as d,ec as _,gc as x,hb as i,ib as a,jb as C,kb as l,ob as E,pb as P,sf as L,uf as k,vb as m,xf as N,yf as w}from"./chunk-JJJDZPIN.js";import"./chunk-JDX2CRWC.js";var Y=()=>["/users/me"];function $(t,o){if(t&1&&l(0,"img",12),t&2){let n=m(2);i("src",n.labelpolicy.logoUrlDark,h)}}function q(t,o){if(t&1&&l(0,"img",12),t&2){let n=m(3);i("src",n.labelpolicy.logoUrl,h)}}function J(t,o){if(t&1&&s(0,q,1,1,"img",11),t&2){let n=m(2),e=c(5);i("ngIf",n.labelpolicy.logoUrl)("ngIfElse",e)}}function K(t,o){if(t&1&&(E(0),s(1,$,1,1,"img",11)(2,J,1,2,"ng-template",null,1,x),P()),t&2){let n=c(3),e=m();r(),i("ngIf",e.dark&&e.labelpolicy.logoUrlDark)("ngIfElse",n)}}function H(t,o){t&1&&l(0,"img",14)}function Q(t,o){t&1&&l(0,"img",15)}function V(t,o){if(t&1&&s(0,H,1,0,"img",13)(1,Q,1,0,"ng-template",null,2,x),t&2){let n=c(2),e=m();i("ngIf",e.dark)("ngIfElse",n)}}var D="labelPolicyOnSignout",G=(()=>{class t{constructor(n){this.dark=!0,this.queryParams={state:""};let e=localStorage.getItem("theme");this.dark=e==="dark-theme"?!0:e!=="light-theme";let p=localStorage.getItem(D);if(!p){n.labelPolicyLoading$.next(!1);return}let g=JSON.parse(p);localStorage.removeItem(D),g&&(this.labelpolicy=g,n.labelPolicyLoading$.next(!1))}static{this.\u0275fac=function(e){return new(e||t)(I(B))}}static{this.\u0275cmp=O({type:t,selectors:[["cnsl-signedout"]],standalone:!1,decls:16,vars:14,consts:[["zitadelLogo",""],["lighttheme",""],["zitadellighttheme",""],[1,"signed-out-wrap"],[1,"block"],[1,"signed-out-header"],[4,"ngIf","ngIfElse"],[1,"cnsl-secondary-text"],["color","primary","mat-raised-button","",3,"matTooltip","routerLink"],[1,"cnsl-action-button"],[1,"las","la-sign-in-alt"],["alt","logo",3,"src",4,"ngIf","ngIfElse"],["alt","logo",3,"src"],["alt","zitadel logo","src","./assets/images/zitadel-logo-light.svg",4,"ngIf","ngIfElse"],["alt","zitadel logo","src","./assets/images/zitadel-logo-light.svg"],["alt","zitadel logo","src","./assets/images/zitadel-logo-dark.svg"]],template:function(e,p){if(e&1&&(a(0,"div",3)(1,"div",4)(2,"div",5),s(3,K,4,2,"ng-container",6)(4,V,3,2,"ng-template",null,0,x),a(6,"p",7),S(7),u(8,"translate"),C(),a(9,"a",8),u(10,"translate"),a(11,"div",9),l(12,"i",10),a(13,"span"),S(14),u(15,"translate"),C()()()()()()),e&2){let g=c(5);r(3),i("ngIf",p.labelpolicy)("ngIfElse",g),r(4),y(_(8,7,"USER.SIGNEDOUT")),r(2),i("matTooltip",T(_(10,9,"ACTIONS.LOGIN")))("routerLink",v(13,Y)),r(5),y(_(15,11,"USER.SIGNEDOUT_BTN"))}},dependencies:[z,j,L,N,R],styles:[`
.signed-out-wrap[_ngcontent-%COMP%] {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.signed-out-wrap[_ngcontent-%COMP%]   .signed-out-header[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 50px;
}
.signed-out-wrap[_ngcontent-%COMP%]   .signed-out-header[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {
  font-size: 3rem;
}
.signed-out-wrap[_ngcontent-%COMP%]   .signed-out-header[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] {
  text-align: center;
  font-size: 14px;
  margin: 2rem 0 3rem 0;
}
.signed-out-wrap[_ngcontent-%COMP%]   .signed-out-header[_ngcontent-%COMP%]   img[_ngcontent-%COMP%] {
  height: 140px;
  object-fit: contain;
  object-position: center;
  max-width: 170px;
}`]})}}return t})();var W=[{path:"",component:G}],F=(()=>{class t{static{this.\u0275fac=function(e){return new(e||t)}}static{this.\u0275mod=f({type:t})}static{this.\u0275inj=d({imports:[M.forChild(W),M]})}}return t})();var ut=(()=>{class t{static{this.\u0275fac=function(e){return new(e||t)}}static{this.\u0275mod=f({type:t})}static{this.\u0275inj=d({imports:[b,F,k,w,U]})}}return t})();export{ut as default};
