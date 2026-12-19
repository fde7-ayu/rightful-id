import{a as xe,b as Oe,c as we,d as be,e as Be}from"./chunk-CXMRQONH.js";import{a as Se}from"./chunk-4XLX36H5.js";import{a as ve,b as F,c as W,d as Te,e as Ae}from"./chunk-VBDBOWRG.js";import{d as De,f as ge}from"./chunk-O2TNDBYG.js";import{c as ke}from"./chunk-NL32LUB7.js";import{c as se}from"./chunk-NJ3MXKNE.js";import{$c as $,Dg as _e,Eb as ee,Ee as b,Eg as Ce,Fe as N,Fg as Ee,Gg as Ie,Ia as o,Ie as R,Jb as l,Je as P,Kb as p,Ke as L,Lb as f,Le as Y,Mb as te,Na as h,Ne as de,Oc as w,Pb as ne,Qa as k,Qb as ie,Ra as y,Rb as oe,Sd as le,Se as ce,Tf as K,Uf as j,Ye as pe,Ze as me,_c as ae,ab as _,ad as re,cb as C,da as G,dc as s,df as fe,ea as g,eb as q,ec as d,fa as X,fb as Q,fc as I,gb as Z,ha as z,hb as u,ib as r,jb as a,kb as x,lf as ue,mf as Me,na as A,oa as S,qg as Ye,rb as O,sf as B,tb as E,uf as H,vb as M,xg as he,yg as ye}from"./chunk-JJJDZPIN.js";import{h as T}from"./chunk-JDX2CRWC.js";var He=T(ve(),1),Ne=T(ve(),1),D=Ne.default||He,Re=new X("MAT_MOMENT_DATE_ADAPTER_OPTIONS",{providedIn:"root",factory:()=>({useUtc:!1})});function Ke(n,m){let e=Array(n);for(let t=0;t<n;t++)e[t]=m(t);return e}var je=(()=>{class n extends ${_options=z(Re,{optional:!0});_localeData;constructor(){super();let e=z(ae,{optional:!0});this.setLocale(e||D.locale())}setLocale(e){super.setLocale(e);let t=D.localeData(e);this._localeData={firstDayOfWeek:t.firstDayOfWeek(),longMonths:t.months(),shortMonths:t.monthsShort(),dates:Ke(31,i=>this.createDate(2017,0,i+1).format("D")),longDaysOfWeek:t.weekdays(),shortDaysOfWeek:t.weekdaysShort(),narrowDaysOfWeek:t.weekdaysMin()}}getYear(e){return this.clone(e).year()}getMonth(e){return this.clone(e).month()}getDate(e){return this.clone(e).date()}getDayOfWeek(e){return this.clone(e).day()}getMonthNames(e){return e=="long"?this._localeData.longMonths:this._localeData.shortMonths}getDateNames(){return this._localeData.dates}getDayOfWeekNames(e){return e=="long"?this._localeData.longDaysOfWeek:e=="short"?this._localeData.shortDaysOfWeek:this._localeData.narrowDaysOfWeek}getYearName(e){return this.clone(e).format("YYYY")}getFirstDayOfWeek(){return this._localeData.firstDayOfWeek}getNumDaysInMonth(e){return this.clone(e).daysInMonth()}clone(e){return e.clone().locale(this.locale)}createDate(e,t,i){let c=this._createMoment({year:e,month:t,date:i}).locale(this.locale);return c.isValid(),c}today(){return this._createMoment().locale(this.locale)}parse(e,t){return e&&typeof e=="string"?this._createMoment(e,t,this.locale):e?this._createMoment(e).locale(this.locale):null}format(e,t){return e=this.clone(e),this.isValid(e),e.format(t)}addCalendarYears(e,t){return this.clone(e).add({years:t})}addCalendarMonths(e,t){return this.clone(e).add({months:t})}addCalendarDays(e,t){return this.clone(e).add({days:t})}toIso8601(e){return this.clone(e).format()}deserialize(e){let t;if(e instanceof Date)t=this._createMoment(e).locale(this.locale);else if(this.isDateInstance(e))return this.clone(e);if(typeof e=="string"){if(!e)return null;t=this._createMoment(e,D.ISO_8601).locale(this.locale)}return t&&this.isValid(t)?this._createMoment(t).locale(this.locale):super.deserialize(e)}isDateInstance(e){return D.isMoment(e)}isValid(e){return this.clone(e).isValid()}invalid(){return D.invalid()}setTime(e,t,i,c){return this.clone(e).set({hours:t,minutes:i,seconds:c,milliseconds:0})}getHours(e){return e.hours()}getMinutes(e){return e.minutes()}getSeconds(e){return e.seconds()}parseTime(e,t){return this.parse(e,t)}addSeconds(e,t){return this.clone(e).add({seconds:t})}_createMoment(e,t,i){let{strict:c,useUtc:v}=this._options||{};return v?D.utc(e,t,i,c):D(e,t,i,c)}static \u0275fac=function(t){return new(t||n)};static \u0275prov=G({token:n,factory:n.\u0275fac})}return n})(),Fe={parse:{dateInput:"l",timeInput:"LT"},display:{dateInput:"l",timeInput:"LT",monthYearLabel:"MMM YYYY",dateA11yLabel:"LL",monthYearA11yLabel:"MMMM YYYY",timeOptionLabel:"LT"}};var Pe=(()=>{class n{static \u0275fac=function(t){return new(t||n)};static \u0275mod=y({type:n});static \u0275inj=g({providers:[We()]})}return n})();function We(n=Fe,m){let e=[{provide:$,useClass:je},{provide:re,useValue:n}];return m&&e.push({provide:Re,useValue:m}),e}var J=T(Ye());function Je(n,m){if(n&1&&(r(0,"mat-option",6),l(1),s(2,"translate"),a()),n&2){let e=m.$implicit;u("value",e),o(),f(" ",d(2,2,"USER.MACHINE.KEYTYPES."+e)," ")}}function Ge(n,m){if(n&1&&(r(0,"span",11),l(1),s(2,"translate"),s(3,"localizedDate"),a()),n&2){let e=M();o(),te(" ",d(2,2,"USER.MACHINE.CHOOSEDATEAFTER"),": ",I(3,4,e.dateControl.errors.matDatepickerMin.min.toDate(),"EEE dd. MMM")," ")}}var Xe=(function(n){return n.MACHINE="MACHINE",n.AUTHNKEY="AUTHNKEY",n})(Xe||{}),ut=(()=>{class n{constructor(e,t){this.dialogRef=e,this.data=t,this.startDate=new Date,this.types=[],this.dateControl=new pe("",[]),this.types=[J.KeyType.KEY_TYPE_JSON],this.type=J.KeyType.KEY_TYPE_JSON;let i=new Date;this.startDate.setDate(i.getDate()+1)}closeDialog(){this.dialogRef.close(!1)}closeDialogWithSuccess(){this.dialogRef.close({type:this.type,date:this.dateControl.value})}static{this.\u0275fac=function(t){return new(t||n)(h(b),h(N))}}static{this.\u0275cmp=k({type:n,selectors:[["cnsl-add-key-dialog"]],standalone:!1,decls:30,vars:26,consts:[["picker",""],["mat-dialog-title","",1,"title"],["mat-dialog-content",""],[1,"desc","cnsl-secondary-text"],[1,"form-field"],[3,"ngModelChange","ngModel"],[3,"value"],[1,"add-key-form-field"],["cnslInput","",3,"matDatepicker","min","formControl"],["cnslSuffix","",2,"top","0",3,"for"],[3,"startAt"],["cnslError",""],["mat-dialog-actions","",1,"action"],["mat-stroked-button","",3,"click"],["color","primary","mat-raised-button","",1,"ok-button",3,"click","disabled"]],template:function(t,i){if(t&1){let c=O();r(0,"span",1),l(1),s(2,"translate"),a(),r(3,"div",2)(4,"p",3),l(5),s(6,"translate"),a(),r(7,"cnsl-form-field",4)(8,"cnsl-label"),l(9),s(10,"translate"),a(),r(11,"mat-select",5),oe("ngModelChange",function(V){return A(c),ie(i.type,V)||(i.type=V),S(V)}),Q(12,Je,3,4,"mat-option",6,q),a()(),r(14,"cnsl-form-field",7)(15,"cnsl-label"),l(16),s(17,"translate"),a(),x(18,"input",8)(19,"mat-datepicker-toggle",9)(20,"mat-datepicker",10,0),_(22,Ge,4,7,"span",11),a()(),r(23,"div",12)(24,"button",13),E("click",function(){return i.closeDialog()}),l(25),s(26,"translate"),a(),r(27,"button",14),E("click",function(){return i.closeDialogWithSuccess()}),l(28),s(29,"translate"),a()()}if(t&2){let c=ee(21);o(),p(d(2,14,"USER.MACHINE.ADD.TITLE")),o(4),p(d(6,16,"USER.MACHINE.ADD.DESCRIPTION")),o(4),p(d(10,18,"USER.MACHINE.TYPE")),o(2),ne("ngModel",i.type),o(),Z(i.types),o(4),f("",d(17,20,"USER.MACHINE.CHOOSEEXPIRY")," (optional)"),o(2),u("matDatepicker",c)("min",i.startDate)("formControl",i.dateControl),o(),u("for",c),o(),u("startAt",i.startDate),o(2),C(i.dateControl&&i.dateControl.errors&&(i.dateControl.errors.matDatepickerMin!=null&&i.dateControl.errors.matDatepickerMin.min)?22:-1),o(3),f(" ",d(26,22,"ACTIONS.CANCEL")," "),o(2),u("disabled",i.type===void 0||i.dateControl.invalid),o(),f(" ",d(29,24,"ACTIONS.ADD")," ")}},dependencies:[B,_e,Ee,Ie,Ce,De,le,de,ce,me,R,L,P,xe,Oe,we,fe,K,F],styles:[`
.title[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  margin-top: 0;
}
.desc[_ngcontent-%COMP%] {
  font-size: 14px;
}
.add-key-form-field[_ngcontent-%COMP%] {
  width: 100%;
  position: relative;
}
.action[_ngcontent-%COMP%] {
  display: flex;
  justify-content: space-between;
}
.action[_ngcontent-%COMP%]   .ok-button[_ngcontent-%COMP%] {
  margin-left: 0.5rem;
}`]})}}return n})();var xt=(()=>{class n{static{this.\u0275fac=function(t){return new(t||n)}}static{this.\u0275mod=y({type:n})}static{this.\u0275inj=g({imports:[w,j,H,ke,ge,se,ue,Y,be,Pe,Me,W]})}}return n})();var Le=T(Be());function qe(n,m){if(n&1&&(r(0,"p",8),l(1),s(2,"timestampToDate"),s(3,"localizedDate"),a()),n&2){let e=M(2);o(),f(" ",I(3,3,d(2,1,e.keyResponse.details.creationDate),"EEE dd. MMM yyyy, HH:mm")," ")}}function Qe(n,m){if(n&1&&(r(0,"div",6)(1,"p",7),l(2),s(3,"translate"),a(),r(4,"p",8),l(5),s(6,"localizedDate"),a()()),n&2){let e=M(2);o(2),p(d(3,2,"USER.MACHINE.EXPIRATIONDATE")),o(3),f(" ",I(6,4,e.expirationDate,"EEE dd. MMM yyyy, HH:mm")," ")}}function Ze(n,m){if(n&1){let e=O();r(0,"div",6)(1,"p",7),l(2),s(3,"translate"),a(),r(4,"p",8),l(5),a(),r(6,"p",8),l(7),a()(),r(8,"div",6)(9,"p",7),l(10),s(11,"translate"),a(),_(12,qe,4,6,"p",8),a(),_(13,Qe,7,7,"div",6),r(14,"button",9),E("click",function(){A(e);let i=M();return S(i.saveFile())}),l(15,"Download"),a()}if(n&2){let e=M();o(2),p(d(3,6,"USER.MACHINE.ID")),o(3),p(e.keyResponse==null?null:e.keyResponse.id),o(2),p(e.keyResponse==null?null:e.keyResponse.keyId),o(3),p(d(11,8,"USER.MACHINE.CREATIONDATE")),o(2),C(e.keyResponse.details&&e.keyResponse.details.creationDate?12:-1),o(),C(e.expirationDate?13:-1)}}var Pt=(()=>{class n{constructor(e,t){if(this.dialogRef=e,this.data=t,this.expirationDate="",this.InfoSectionType=he,this.keyResponse=t.key,this.keyResponse.keyDetails){let i=JSON.parse(atob(this.keyResponse.keyDetails.toString()));this.expirationDate=i.expirationDate}}saveFile(){let e=atob(this.keyResponse.keyDetails.toString()),t=new Blob([e],{type:"text/plain;charset=utf-8"}),i=this.keyResponse.keyId?this.keyResponse.keyId:this.keyResponse.id;(0,Le.saveAs)(t,`${i}.json`)}closeDialog(){this.dialogRef.close(!1)}static{this.\u0275fac=function(t){return new(t||n)(h(b),h(N))}}static{this.\u0275cmp=k({type:n,selectors:[["cnsl-show-key-dialog"]],standalone:!1,decls:13,vars:11,consts:[["mat-dialog-title","",1,"title"],["mat-dialog-content",""],[1,"desc",3,"type"],["mat-dialog-actions","",1,"action"],[1,"fill-space"],["color","primary","mat-raised-button","",1,"ok-button",3,"click"],[1,"row"],[1,"left","cnsl-secondary-text"],[1,"right"],["mat-stroked-button","","color","primary",1,"download-button",3,"click"]],template:function(t,i){t&1&&(r(0,"span",0),l(1),s(2,"translate"),a(),r(3,"div",1)(4,"cnsl-info-section",2),l(5),s(6,"translate"),a(),_(7,Ze,16,10),a(),r(8,"div",3),x(9,"span",4),r(10,"button",5),E("click",function(){return i.closeDialog()}),l(11),s(12,"translate"),a()()),t&2&&(o(),p(d(2,5,"USER.MACHINE.ADDED.TITLE")),o(3),u("type",i.InfoSectionType.WARN),o(),p(d(6,7,"USER.MACHINE.ADDED.DESCRIPTION")),o(2),C(i.keyResponse?7:-1),o(4),f(" ",d(12,9,"ACTIONS.CLOSE")," "))},dependencies:[B,R,L,P,ye,K,F,Te],styles:[`
.title[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  margin-top: 0;
}
.form-field[_ngcontent-%COMP%] {
  width: 100%;
}
.action[_ngcontent-%COMP%] {
  display: flex;
  justify-content: space-between;
}
.action[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.action[_ngcontent-%COMP%]   .ok-button[_ngcontent-%COMP%] {
  margin-left: 0.5rem;
}
.row[_ngcontent-%COMP%] {
  display: flex;
  width: 100%;
  flex-direction: column;
}
.row[_ngcontent-%COMP%]   .left[_ngcontent-%COMP%], 
.row[_ngcontent-%COMP%]   .right[_ngcontent-%COMP%] {
  font-size: 14px;
  flex: 1 0 auto;
}
.row[_ngcontent-%COMP%]   .left[_ngcontent-%COMP%] {
  margin-right: 1rem;
  margin-top: 0;
  margin-bottom: 0.5rem;
}
.row[_ngcontent-%COMP%]   .right[_ngcontent-%COMP%] {
  margin-top: 0;
  margin-bottom: 1rem;
  overflow: auto;
}
.download-button[_ngcontent-%COMP%] {
  margin-bottom: 1rem;
}`]})}}return n})();var zt=(()=>{class n{static{this.\u0275fac=function(t){return new(t||n)}}static{this.\u0275mod=y({type:n})}static{this.\u0275inj=g({imports:[w,j,H,W,Y,Se,Ae]})}}return n})();export{Pe as a,Xe as b,ut as c,xt as d,Pt as e,zt as f};
