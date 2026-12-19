import{A as J,j as b,k as B,l as j,m as F,n as X,o as Y,p as k,q,t as z,u as V,v as H,w as K,z as U}from"./chunk-YXJ2Q5J7.js";import"./chunk-FFW5C7PV.js";import"./chunk-Y2HO6WU3.js";import"./chunk-2PS2VTZ3.js";import"./chunk-ICMRZ34T.js";import"./chunk-MICQSUXG.js";import"./chunk-E5H3WHHQ.js";import"./chunk-CXMRQONH.js";import"./chunk-6JCZDZ6N.js";import"./chunk-NQ43GDIL.js";import"./chunk-D45XQX7P.js";import"./chunk-KBXOY7SI.js";import{a as L}from"./chunk-E7DF5XIL.js";import"./chunk-WGVC4W4C.js";import"./chunk-JC262FAH.js";import"./chunk-RKMMRDUA.js";import"./chunk-JNQGHTUE.js";import"./chunk-JOQHUCR4.js";import"./chunk-T6LU3U55.js";import"./chunk-THPXABN5.js";import"./chunk-6ZZH2LNJ.js";import"./chunk-UQLLPSAT.js";import"./chunk-Q2SXBZK6.js";import"./chunk-WJQIQTDB.js";import"./chunk-XGMF5XGY.js";import"./chunk-4TN7WXCK.js";import"./chunk-3ADDW2VD.js";import"./chunk-WE26ZX42.js";import"./chunk-STNTWWW3.js";import"./chunk-GU6OJN73.js";import"./chunk-273K3LYL.js";import"./chunk-VASHJUIS.js";import"./chunk-PHK3NCDC.js";import"./chunk-W2SF476H.js";import"./chunk-LKI6SGHJ.js";import"./chunk-4XLX36H5.js";import{b as D}from"./chunk-3LB4YS64.js";import"./chunk-ETEO5UA4.js";import"./chunk-UH6KT2IS.js";import"./chunk-IGN5GQOU.js";import"./chunk-PGI6Y4JF.js";import"./chunk-VBDBOWRG.js";import"./chunk-K3QFQAQX.js";import"./chunk-O2TNDBYG.js";import"./chunk-HSBE6N4C.js";import"./chunk-Z3VHZCSE.js";import"./chunk-XMJHZVKH.js";import"./chunk-G5VE7N3A.js";import"./chunk-B5XAIQQN.js";import{a as N}from"./chunk-VF6EZKW7.js";import"./chunk-NL32LUB7.js";import{a as R,b as G,c as A}from"./chunk-NMJ3WFP2.js";import"./chunk-SBHN3K5O.js";import"./chunk-NJ3MXKNE.js";import{Hc as y,Ia as r,Jb as u,Kb as O,L as d,Na as p,Oc as _,Og as x,Qa as I,Ra as c,Tf as E,Uf as w,Ug as C,ab as v,cb as h,dc as m,ea as s,ec as a,hb as P,ib as g,jb as n,kb as f,l as S,vb as T}from"./chunk-JJJDZPIN.js";import"./chunk-JDX2CRWC.js";function et(t,$){if(t&1&&f(0,"cnsl-settings-list",5),t&2){let e=T();P("selectedId",e.id)("serviceType",e.PolicyComponentServiceType.MGMT)("settingsList",$)}}var W=(()=>{class t{constructor(e,i,l){this.authService=l,this.id="",this.PolicyComponentServiceType=L,this.defaultSettingsList=[b,k,Y,X,F,q,B,j,K,z,V,H],this.settingsList=S([]);let o=[new G({type:R.ORG,routerLink:["/org"]})];e.setBreadcrumb(o),i.queryParams.pipe(d(1)).subscribe(tt=>{let{id:M}=tt;M&&(this.id=M)})}ngOnInit(){this.settingsList=this.authService.isAllowedMapper(this.defaultSettingsList,e=>e.requiredRoles.mgmt||[]).pipe(d(1))}static{this.\u0275fac=function(i){return new(i||t)(p(A),p(x),p(N))}}static{this.\u0275cmp=I({type:t,selectors:[["cnsl-org-settings"]],standalone:!1,decls:13,vars:9,consts:[[1,"max-width-container"],[1,"settings-top-view"],[1,"settings-title-row"],[1,"desc","cnsl-secondary-text"],[1,"fill-space"],[3,"selectedId","serviceType","settingsList"]],template:function(i,l){if(i&1&&(g(0,"div",0)(1,"div",1)(2,"div")(3,"div",2)(4,"h1"),u(5),m(6,"translate"),n()(),g(7,"p",3),u(8),m(9,"translate"),n()(),f(10,"span",4),n(),v(11,et,1,3,"cnsl-settings-list",5),m(12,"async"),n()),i&2){let o;r(5),O(a(6,3,"DESCRIPTIONS.SETTINGS.ORG.TITLE")),r(3),O(a(9,5,"DESCRIPTIONS.SETTINGS.ORG.DESCRIPTION")),r(3),h((o=a(12,7,l.settingsList))?11:-1,o)}},dependencies:[U,y,E],styles:[`
.settings-top-view[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
  padding-top: 2rem;
}
.settings-top-view[_ngcontent-%COMP%]   .settings-title-row[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
}
.settings-top-view[_ngcontent-%COMP%]   .settings-title-row[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {
  margin: 0;
}
.settings-top-view[_ngcontent-%COMP%]   .settings-title-row[_ngcontent-%COMP%]   a[_ngcontent-%COMP%]   i[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  height: 1.2rem;
  line-height: 1.2rem;
}
.settings-top-view[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.settings-top-view[_ngcontent-%COMP%]   .actions[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
}
.desc[_ngcontent-%COMP%] {
  margin-bottom: 2rem;
  font-size: 14px;
}`]})}}return t})();var it=[{path:"",component:W}],Z=(()=>{class t{static{this.\u0275fac=function(i){return new(i||t)}}static{this.\u0275mod=c({type:t})}static{this.\u0275inj=s({imports:[C.forChild(it),C]})}}return t})();var Tt=(()=>{class t{static{this.\u0275fac=function(i){return new(i||t)}}static{this.\u0275mod=c({type:t})}static{this.\u0275inj=s({imports:[_,Z,J,D,w]})}}return t})();export{Tt as default};
