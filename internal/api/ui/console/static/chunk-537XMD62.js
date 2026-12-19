import{a as se,b as ue}from"./chunk-M7OE7DVN.js";import{a as pe}from"./chunk-WGVC4W4C.js";import{a as fe}from"./chunk-JC262FAH.js";import{f as M,k as re}from"./chunk-THPXABN5.js";import{a as de}from"./chunk-4TN7WXCK.js";import{a as me}from"./chunk-STNTWWW3.js";import{a as Ce}from"./chunk-K3QFQAQX.js";import{d as X}from"./chunk-O2TNDBYG.js";import{a as ge}from"./chunk-Z3VHZCSE.js";import{e as A}from"./chunk-G5VE7N3A.js";import{a as _e}from"./chunk-FQLI7WF2.js";import{a as ae,b as le,c as ce}from"./chunk-NMJ3WFP2.js";import{Dg as ee,Fg as te,Gg as ne,Hc as k,Ia as t,Jb as l,Kb as m,Lb as x,Na as O,Ne as U,Pb as T,Qa as L,Qb as R,Qg as ie,Rb as F,Sd as D,Se as W,Te as j,Tf as Z,Va as B,Vb as G,Ze as q,Zg as oe,_b as w,_e as z,ab as C,bg as we,cb as u,dc as r,eb as b,ec as a,ef as H,fb as y,ff as K,gb as N,hb as d,hf as J,ib as o,jb as i,kb as g,kf as Q,na as E,oa as S,rb as h,sf as Y,tb as P,vb as s,yg as $,zc as V}from"./chunk-JJJDZPIN.js";import{h as he,i as I}from"./chunk-JDX2CRWC.js";var v=he(we());var ve=()=>["iam.write"],Ie=()=>["org.create"],be=()=>({standalone:!0});function ye(n,_){if(n&1){let e=h();o(0,"h1"),l(1),r(2,"translate"),i(),o(3,"form",4),P("ngSubmit",function(){E(e);let c=s(3);return S(c.next())}),o(4,"div",5)(5,"cnsl-form-field",6)(6,"cnsl-label"),l(7),r(8,"translate"),i(),g(9,"input",7),i(),o(10,"cnsl-form-field",6)(11,"cnsl-label"),l(12),r(13,"translate"),i(),g(14,"input",8),i()(),o(15,"div",9)(16,"button",10),l(17),r(18,"translate"),i()()()}if(n&2){let e=s(3);t(),m(a(2,6,"ORG.PAGES.ORGDETAIL_TITLE")),t(2),d("formGroup",e.orgForm),t(4),m(a(8,8,"ORG_DETAIL.DETAIL.NAME")),t(5),m(a(13,10,"ORG_DETAIL.DETAIL.DOMAIN")),t(4),d("disabled",e.orgForm.invalid),t(),x(" ",a(18,12,"ACTIONS.CONTINUE")," ")}}function Ne(n,_){if(n&1&&(o(0,"mat-option",20),l(1),r(2,"translate"),i()),n&2){let e=_.$implicit;d("value",e),t(),x(" ",a(2,2,"GENDERS."+e)," ")}}function Te(n,_){if(n&1&&(o(0,"mat-option",20),l(1),r(2,"translate"),i()),n&2){let e=_.$implicit;d("value",e),t(),x(" ",a(2,2,"LANGUAGES."+e)," ")}}function Re(n,_){if(n&1&&g(0,"cnsl-password-complexity-view",29),n&2){let e=s(6);d("policy",e.policy)("password",e.password)}}function Fe(n,_){n&1&&(o(0,"cnsl-form-field",31)(1,"cnsl-label"),l(2),r(3,"translate"),i(),g(4,"input",32),i()),n&2&&(t(2),m(a(3,1,"USER.PASSWORD.NEW")))}function Ae(n,_){n&1&&(o(0,"cnsl-form-field",31)(1,"cnsl-label"),l(2),r(3,"translate"),i(),g(4,"input",33),i()),n&2&&(t(2),m(a(3,1,"USER.PASSWORD.CONFIRM")))}function Le(n,_){if(n&1&&(o(0,"p",13),l(1),r(2,"translate"),i(),C(3,Re,1,2,"cnsl-password-complexity-view",29),o(4,"form",30),C(5,Fe,5,3,"cnsl-form-field",31),C(6,Ae,5,3,"cnsl-form-field",31),i()),n&2){let e=s(5);t(),m(a(2,5,"USER.CREATE.PASSWORDSECTION")),t(2),u(e.policy?3:-1),t(),d("formGroup",e.pwdForm),t(),u(e.password?5:-1),t(),u(e.confirmPassword?6:-1)}}function Be(n,_){if(n&1){let e=h();o(0,"form",12)(1,"div",5)(2,"p",13),l(3),r(4,"translate"),i(),o(5,"cnsl-form-field",6)(6,"cnsl-label"),l(7),r(8,"translate"),i(),g(9,"input",14),i(),o(10,"cnsl-form-field",6)(11,"cnsl-label"),l(12),r(13,"translate"),i(),g(14,"input",15),i(),o(15,"cnsl-form-field",6)(16,"cnsl-label"),l(17),r(18,"translate"),i(),g(19,"input",16),i(),o(20,"cnsl-form-field",6)(21,"cnsl-label"),l(22),r(23,"translate"),i(),g(24,"input",17),i(),o(25,"cnsl-form-field",6)(26,"cnsl-label"),l(27),r(28,"translate"),i(),g(29,"input",18),i(),o(30,"p",13),l(31),r(32,"translate"),i(),o(33,"cnsl-form-field",6)(34,"cnsl-label"),l(35),r(36,"translate"),i(),o(37,"mat-select",19),y(38,Ne,3,4,"mat-option",20,b),i()(),o(40,"cnsl-form-field",6)(41,"cnsl-label"),l(42),r(43,"translate"),i(),o(44,"mat-select",21),y(45,Te,3,4,"mat-option",20,b),r(47,"async"),i()(),o(48,"div",22)(49,"mat-checkbox",23),l(50),r(51,"translate"),i(),o(52,"mat-checkbox",24),F("ngModelChange",function(c){E(e);let f=s(4);return R(f.usePassword,c)||(f.usePassword=c),S(c)}),P("change",function(){E(e);let c=s(4);return S(c.initPwdValidators())}),l(53),r(54,"translate"),i(),o(55,"cnsl-info-section",25)(56,"span"),l(57),r(58,"translate"),i()()(),C(59,Le,7,7),i(),o(60,"div",9)(61,"button",26),P("click",function(){E(e);let c=s(4);return S(c.previous())}),l(62),r(63,"translate"),i(),g(64,"span",27),o(65,"button",28),P("click",function(){E(e);let c=s(4);return S(c.finish())}),l(66),r(67,"translate"),i()()()}if(n&2){let e=s(4);d("formGroup",e.userForm),t(3),m(a(4,19,"USER.CREATE.NAMEANDEMAILSECTION")),t(4),m(a(8,21,"USER.PROFILE.USERNAME")),t(5),m(a(13,23,"USER.PROFILE.EMAIL")),t(5),m(a(18,25,"USER.PROFILE.FIRSTNAME")),t(5),m(a(23,27,"USER.PROFILE.LASTNAME")),t(5),m(a(28,29,"USER.PROFILE.NICKNAME")),t(4),m(a(32,31,"USER.CREATE.GENDERLANGSECTION")),t(4),m(a(36,33,"USER.PROFILE.GENDER")),t(3),N(e.genders),t(4),m(a(43,35,"USER.PROFILE.PREFERRED_LANGUAGE")),t(3),N(a(47,37,e.langSvc.supported$)),t(5),x(" ",a(51,39,"USER.LOGINMETHODS.EMAIL.ISVERIFIED")," "),t(2),T("ngModel",e.usePassword),d("ngModelOptions",w(49,be)),t(),x(" ",a(54,41,"ORG.PAGES.USEPASSWORD")),t(4),m(a(58,43,"USER.CREATE.INITMAILDESCRIPTION")),t(2),u(e.usePassword&&e.pwdForm?59:-1),t(3),x(" ",a(63,45,"ACTIONS.BACK")," "),t(3),d("disabled",e.orgForm.invalid||e.userForm.invalid||(e.usePassword&&e.pwdForm?e.pwdForm.invalid:!1)),t(),x(" ",a(67,47,"ACTIONS.FINISH")," ")}}function Ge(n,_){if(n&1&&(o(0,"h1"),l(1),r(2,"translate"),i(),o(3,"div",11),C(4,Be,68,50,"form",12),i()),n&2){let e=s(3);t(),m(a(2,2,"ORG.PAGES.ORGDETAILUSER_TITLE")),t(3),u(e.userForm?4:-1)}}function Ve(n,_){if(n&1&&(C(0,ye,19,14),C(1,Ge,5,4)),n&2){let e=s(2);u(e.currentCreateStep===1?0:-1),t(),u(e.currentCreateStep===e.createSteps?1:-1)}}function ke(n,_){if(n&1){let e=h();o(0,"mat-slide-toggle",3),P("change",function(c){E(e);let f=s();return S(f.changeSelf(c))}),F("ngModelChange",function(c){E(e);let f=s();return R(f.forSelf,c)||(f.forSelf=c),S(c)}),l(1),r(2,"translate"),i(),C(3,Ve,2,2)}if(n&2){let e=s();d("disabled",e.currentCreateStep!==1),T("ngModel",e.forSelf),t(),x(" ",a(2,4,"ORG.PAGES.USERSELFACCOUNT")," "),t(2),u(e.forSelf?-1:3)}}function De(n,_){if(n&1){let e=h();o(0,"h1"),l(1),r(2,"translate"),i(),o(3,"form",4),P("ngSubmit",function(){E(e);let c=s(3);return S(c.createOrgForSelf())}),o(4,"div",5)(5,"cnsl-form-field",6)(6,"cnsl-label"),l(7),r(8,"translate"),i(),g(9,"input",34),i()(),o(10,"div",9)(11,"button",35),l(12),r(13,"translate"),i()()()}if(n&2){let e=s(3);t(),m(a(2,5,"ORG.PAGES.ORGDETAIL_TITLE_WITHOUT_DOMAIN")),t(2),d("formGroup",e.orgForm),t(4),m(a(8,7,"ORG_DETAIL.DETAIL.NAME")),t(4),d("disabled",e.orgForm.invalid),t(),x(" ",a(13,9,"ACTIONS.CREATE")," ")}}function Ue(n,_){if(n&1&&(o(0,"div"),C(1,De,14,11),i()),n&2){let e=s(2);t(),u(e.currentCreateStep===1?1:-1)}}function We(n,_){if(n&1&&C(0,Ue,2,1,"div"),n&2){let e=s();u(e.forSelf?0:-1)}}var gt=(()=>{class n{constructor(e,p,c,f,Oe,xe,Ee,Se,Me){this.router=e,this.toast=p,this.location=c,this.fb=f,this.newMgmtService=Oe,this.passwordComplexityValidatorFactory=xe,this.langSvc=Ee,this.newOrganizationService=Se,this.orgForm=this.fb.group({name:["",[M]],domain:[""]}),this.genders=[v.Gender.GENDER_FEMALE,v.Gender.GENDER_MALE,v.Gender.GENDER_UNSPECIFIED],this.usePassword=!1,this.forSelf=!0,this.setupOrgMutation=A(this.newOrganizationService.setupOrgMutationOptions),this.addOrgMutation=A(this.newOrganizationService.addOrgMutationOptions),this.createSteps=2,this.currentCreateStep=1;let Pe=new le({type:ae.INSTANCE,name:"Instance",routerLink:["/instance"]});Me.setBreadcrumb([Pe]),this.initForm()}finish(){return I(this,null,function*(){let e={org:{name:this.name?.value,domain:this.domain?.value},user:{case:"human",value:{email:{email:this.email?.value,isEmailVerified:this.isVerified?.value},userName:this.userName?.value,profile:{firstName:this.firstName?.value,lastName:this.lastName?.value,nickName:this.nickName?.value,gender:this.gender?.value,preferredLanguage:this.preferredLanguage?.value},password:this.usePassword&&this.password?this.password.value:void 0}}};try{yield this.setupOrgMutation.mutateAsync(e),yield this.router.navigate(["/orgs"])}catch(p){this.toast.showError(p)}})}next(){this.currentCreateStep++}previous(){this.currentCreateStep--}initForm(){this.userForm=this.fb.group({userName:["",[M]],firstName:["",[M]],lastName:["",[M]],email:["",[M]],isVerified:[!1,[]],gender:[""],nickName:[""],preferredLanguage:[""]})}initPwdValidators(){this.usePassword?this.newMgmtService.getDefaultPasswordComplexityPolicy().then(e=>{this.pwdForm=this.fb.group({password:["",this.passwordComplexityValidatorFactory.buildValidators(e.policy)],confirmPassword:["",[M,re()]]})}):this.pwdForm=this.fb.group({password:["",[]],confirmPassword:["",[]]})}changeSelf(e){e.checked?(this.createSteps=1,this.orgForm=this.fb.group({name:["",[M]]})):(this.createSteps=2,this.orgForm=this.fb.group({name:["",[M]],domain:[""]}))}createOrgForSelf(){return I(this,null,function*(){if(this.name?.value)try{yield this.addOrgMutation.mutateAsync(this.name.value),yield this.router.navigate(["/orgs"])}catch(e){this.toast.showError(e)}})}get name(){return this.orgForm.get("name")}get domain(){return this.orgForm.get("domain")}get userName(){return this.userForm?.get("userName")??null}get firstName(){return this.userForm?.get("firstName")??null}get lastName(){return this.userForm?.get("lastName")??null}get email(){return this.userForm?.get("email")??null}get isVerified(){return this.userForm?.get("isVerified")??null}get nickName(){return this.userForm?.get("nickName")??null}get preferredLanguage(){return this.userForm?.get("preferredLanguage")??null}get gender(){return this.userForm?.get("gender")??null}get password(){return this.pwdForm?.get("password")??null}get confirmPassword(){return this.pwdForm?.get("confirmPassword")??null}close(){this.location.back()}static{this.\u0275fac=function(p){return new(p||n)(O(ie),O(oe),O(V),O(Q),O(me),O(se),O(pe),O(de),O(ce))}}static{this.\u0275cmp=L({type:n,selectors:[["cnsl-org-create"]],standalone:!1,decls:5,vars:10,consts:[[3,"closed","title","createSteps","currentCreateStep"],[1,"org-create-main-content"],["cnslHasRole","",3,"hasRole"],["color","primary",1,"example-margin",3,"change","ngModelChange","disabled","ngModel"],[3,"ngSubmit","formGroup"],[1,"content"],[1,"formfield"],["cnslInput","","formControlName","name"],["cnslInput","","formControlName","domain"],[1,"org-create-btn-container"],["color","primary","mat-raised-button","","cdkFocusInitial","","type","submit",1,"big-button",3,"disabled"],[1,"user"],[1,"form",3,"formGroup"],[1,"section","cnsl-secondary-text"],["cnslInput","","formControlName","userName","required",""],["cnslInput","","formControlName","email","required",""],["cnslInput","","formControlName","firstName","required",""],["cnslInput","","formControlName","lastName","required",""],["cnslInput","","formControlName","nickName"],["formControlName","gender"],[3,"value"],["formControlName","preferredLanguage"],[1,"email-is-verified"],["formControlName","isVerified",1,"block-checkbox"],[1,"block-checkbox",3,"ngModelChange","change","ngModel","ngModelOptions"],[1,"full-width","desc"],["color","primary","type","button","mat-stroked-button","",1,"small-button",3,"click"],[1,"fill-space"],["color","primary","mat-raised-button","",1,"big-button",3,"click","disabled"],[1,"complexity-view",3,"policy","password"],[1,"pwd-form",3,"formGroup"],[1,"pwd"],["cnslInput","","autocomplete","off","name","firstpassword","formControlName","password","type","password"],["cnslInput","","autocomplete","off","name","confirmPassword","formControlName","confirmPassword","type","password"],["cnslInput","","formControlName","name","data-e2e","org-name-input"],["color","primary","mat-raised-button","","cdkFocusInitial","","type","submit","data-e2e","create-org-button",1,"big-button",3,"disabled"]],template:function(p,c){p&1&&(o(0,"cnsl-create-layout",0),r(1,"translate"),P("closed",function(){return c.close()}),o(2,"div",1),B(3,ke,4,6,"ng-template",2)(4,We,1,1,"ng-template",2),i()()),p&2&&(d("title",G(a(1,6,"ORG.PAGES.CREATE")))("createSteps",c.createSteps)("currentCreateStep",c.currentCreateStep),t(3),d("hasRole",w(8,ve)),t(),d("hasRole",w(9,Ie)))},dependencies:[z,U,W,j,J,q,K,H,$,ee,te,ne,Y,X,D,_e,ge,Ce,ue,fe,k,Z],styles:[`
h1[_ngcontent-%COMP%] {
  font-weight: 500;
}
.org-create-main-content[_ngcontent-%COMP%] {
  max-width: 35rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  margin: 0 -0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%] {
  flex: 1 1 33%;
  margin: 0 0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .margin-right[_ngcontent-%COMP%] {
  margin-right: 0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%] {
  flex: 1;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%] {
  padding-top: 1rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .btn-container[_ngcontent-%COMP%] {
  display: flex;
  justify-content: flex-end;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .btn-container[_ngcontent-%COMP%]   .continue-button[_ngcontent-%COMP%] {
  margin-top: 3rem;
  display: block;
  height: 3.5rem;
  padding: 0 4rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  margin: 0 -0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .section[_ngcontent-%COMP%] {
  padding: 0.5rem;
  flex-basis: 100%;
  font-size: 0.9rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .content.nowrap[_ngcontent-%COMP%] {
  flex-wrap: nowrap;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%] {
  flex: 1 0 33%;
  margin: 0 0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .email-is-verified[_ngcontent-%COMP%] {
  flex-basis: 100%;
  margin: 1.5rem 0.5rem 0 0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .content[_ngcontent-%COMP%]   .email-is-verified[_ngcontent-%COMP%]   .block-checkbox[_ngcontent-%COMP%] {
  display: block;
  margin: 0.25rem 0;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .pwd-form[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}
.org-create-main-content[_ngcontent-%COMP%]   .user[_ngcontent-%COMP%]   .form[_ngcontent-%COMP%]   .pwd-form[_ngcontent-%COMP%]   .pwd[_ngcontent-%COMP%] {
  flex: 1;
  margin: 0 0.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .column[_ngcontent-%COMP%] {
  display: flex;
  flex-direction: column;
}
.org-create-main-content[_ngcontent-%COMP%]   .column[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%] {
  width: 400px;
}
.org-create-main-content[_ngcontent-%COMP%]   .column[_ngcontent-%COMP%]   .formfield[_ngcontent-%COMP%]   input[_ngcontent-%COMP%] {
  font-size: 1.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .column[_ngcontent-%COMP%]   .formfield.autocomplete[_ngcontent-%COMP%] {
  margin-top: 1rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .org-create-btn-container[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
  margin-top: 3rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .org-create-btn-container[_ngcontent-%COMP%]   .small-button[_ngcontent-%COMP%] {
  display: block;
}
.org-create-main-content[_ngcontent-%COMP%]   .org-create-btn-container[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.org-create-main-content[_ngcontent-%COMP%]   .org-create-btn-container[_ngcontent-%COMP%]   .big-button[_ngcontent-%COMP%] {
  display: block;
  padding: 0 4rem;
  height: 3.5rem;
}
.org-create-main-content[_ngcontent-%COMP%]   .complexity-view[_ngcontent-%COMP%] {
  width: 100%;
  margin: 0 0.5rem;
}`]})}}return n})();export{gt as a};
