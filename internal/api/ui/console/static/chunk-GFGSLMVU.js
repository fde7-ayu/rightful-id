import{a as $e,b as Ge}from"./chunk-VZIGU5T3.js";import{a as Vt}from"./chunk-LASWYJN5.js";import{b as Be}from"./chunk-T6LU3U55.js";import{a as Dt,b as Ae}from"./chunk-6ZZH2LNJ.js";import{a as f}from"./chunk-YIKLJRYM.js";import{b as he}from"./chunk-3LB4YS64.js";import{c as Te}from"./chunk-ETEO5UA4.js";import{a as Fe,b as Je}from"./chunk-UH6KT2IS.js";import{c as je,d as Ee,e as xe,f as Oe,g as Me,h as ve,i as ye,j as Se,k as we,l as Ie,m as be,n as Re,o as At,p as Ne,q as Le,r as ke}from"./chunk-IGN5GQOU.js";import{b as Rt,c as De}from"./chunk-PGI6Y4JF.js";import{b as wt,c as fe,d as It,e as Pe}from"./chunk-VBDBOWRG.js";import{a as yt,b as St}from"./chunk-K3QFQAQX.js";import{a as ct,d as ie,f as oe}from"./chunk-O2TNDBYG.js";import{a as vt,b as ue}from"./chunk-Z3VHZCSE.js";import"./chunk-XMJHZVKH.js";import"./chunk-G5VE7N3A.js";import{a as Ce,b as ge}from"./chunk-B5XAIQQN.js";import"./chunk-VF6EZKW7.js";import{c as bt}from"./chunk-NL32LUB7.js";import{a as me,c as _e}from"./chunk-NMJ3WFP2.js";import{a as Z}from"./chunk-SBHN3K5O.js";import{b as W,c as ft}from"./chunk-NJ3MXKNE.js";import{$b as S,$f as rn,Ab as Kt,Ac as Ct,Bb as Ut,Bf as K,Cf as U,Dg as le,Ea as Ht,Eb as rt,Ff as w,Fg as pe,Gc as Zt,Ge as ut,Hc as H,Hf as Jt,Hg as Ot,Ia as r,If as B,Jb as u,Kb as j,Kf as Tt,L as mt,Lb as b,Ld as Xt,Mb as at,Mf as jt,Na as T,Nf as Et,Oc as gt,Og as st,Qa as N,Qg as G,Ra as Y,Rg as de,Sd as te,Sf as ce,Tf as $,Ua as Wt,Uf as xt,Ug as lt,Va as y,Vb as F,Xd as ee,Y as et,Zg as Mt,_b as Q,ab as C,ac as R,cb as g,dc as d,e as dt,ea as z,eb as nt,ec as m,f as A,fb as it,fc as J,gb as ot,gc as Ft,hb as _,hg as se,ib as c,ig as Bt,jb as s,jg as $t,kb as h,lf as ne,na as E,oa as x,ob as L,pb as k,pg as Gt,rb as O,rf as q,sf as re,ta as Qt,tb as P,ua as _t,uf as Pt,vb as l,xf as ht,yf as ae,zb as qt}from"./chunk-JJJDZPIN.js";import{h as pt,i as V}from"./chunk-JDX2CRWC.js";var Ve=pt(rn()),D=pt(Gt());function cn(e,a){if(e&1&&(c(0,"mat-option",7),u(1),d(2,"translate"),s()),e&2){let t=a.$implicit;_("value",t),r(),b(" ",m(2,2,"FILTER.METHODS."+t)," ")}}function sn(e,a){if(e&1){let t=O();c(0,"div",4)(1,"cnsl-form-field",5)(2,"mat-select",6),P("selectionChange",function(i){let o=E(t),p=l();return x(p.setMethod(o,i))}),it(3,cn,3,4,"mat-option",7,nt),s()(),c(5,"cnsl-form-field",8)(6,"input",9),P("change",function(i){let o=E(t),p=l();return x(p.setValue(p.SubQuery.NAME,o,i))}),s()()()}if(e&2){let t=a,n=l();r(2),_("value",t.getMethod()),r(),ot(n.methods),r(3),_("value",t.getName())}}var X=(function(e){return e[e.NAME=0]="NAME",e})(X||{}),ze=(()=>{class e extends Dt{constructor(t,n,i){super(t,n,i),this.SubQuery=X,this.searchQueries=[],this.states=[D.ProjectState.PROJECT_STATE_ACTIVE,D.ProjectState.PROJECT_STATE_INACTIVE]}ngOnInit(){this.route.queryParams.pipe(mt(1)).subscribe(t=>{let{filter:n}=t;if(n){let p=JSON.parse(n).map(M=>{if(M.nameQuery){let I=new D.ProjectNameQuery,v=new D.ProjectQuery;return I.setName(M.nameQuery.name),I.setMethod(M.nameQuery.method),v.setNameQuery(I),v}else return});this.searchQueries=p.filter(M=>M!==void 0),this.filterChanged.emit(this.searchQueries?this.searchQueries:[])}})}changeCheckbox(t,n){if(n.checked){if(t===X.NAME){let i=new D.ProjectNameQuery;i.setMethod(Ve.TextQueryMethod.TEXT_QUERY_METHOD_CONTAINS_IGNORE_CASE),i.setName("");let o=new D.ProjectQuery;o.setNameQuery(i),this.searchQueries.push(o)}}else if(t===X.NAME){let i=this.searchQueries.findIndex(o=>o.toObject().nameQuery!==void 0);i>-1&&this.searchQueries.splice(i,1)}}setValue(t,n,i){let o=i?.target?.value??i.value;t===X.NAME&&(n.setName(o),this.filterChanged.emit(this.searchQueries?this.searchQueries:[]))}getSubFilter(t){if(t===X.NAME){let n=this.searchQueries.find(i=>i.toObject().nameQuery!==void 0);return n?n.getNameQuery():void 0}}setMethod(t,n){t.setMethod(n.value),this.filterChanged.emit(this.searchQueries?this.searchQueries:[])}emitFilter(){this.filterChanged.emit(this.searchQueries?this.searchQueries:[]),this.showFilter=!1,this.filterOpen.emit(!1)}resetFilter(){this.searchQueries=[],this.emitFilter()}get filterCounter(){return this.searchQueries.length}static{this.\u0275fac=function(n){return new(n||e)(T(G),T(st),T(Qt))}}static{this.\u0275cmp=N({type:e,selectors:[["cnsl-filter-project"]],standalone:!1,features:[Wt],decls:7,vars:6,consts:[[3,"resetted","trigger","queryCount"],["id","filtercomp",1,"filter-row"],[1,"email-query"],["id","name",1,"cb",3,"change","checked"],[1,"subquery"],[1,"filter-select-method"],[3,"selectionChange","value"],[3,"value"],[1,"filter-input-value"],["cnslInput","","name","value",3,"change","value"]],template:function(n,i){if(n&1&&(c(0,"cnsl-filter",0),P("resetted",function(){return i.resetFilter()})("trigger",function(){return i.emitFilter()}),c(1,"div",1)(2,"div",2)(3,"mat-checkbox",3),P("change",function(p){return i.changeCheckbox(i.SubQuery.NAME,p)}),u(4),d(5,"translate"),s(),C(6,sn,7,2,"div",4),s()()()),n&2){let o;_("queryCount",i.searchQueries.length),r(3),_("checked",i.getSubFilter(i.SubQuery.NAME)),r(),b("",m(5,4,"FILTER.PROJECTNAME")," "),r(2),g((o=i.getSubFilter(i.SubQuery.NAME))?6:-1,o)}},dependencies:[Dt,le,pe,ie,te,yt,$],encapsulation:2})}}return e})();var Ye=(()=>{class e{static{this.\u0275fac=function(n){return new(n||e)}}static{this.\u0275mod=Y({type:e})}static{this.\u0275inj=z({imports:[gt,Ae,bt,oe,St,Pt,ft,xt,lt]})}}return e})();var Ke=pt(Gt());var Ue=e=>({inactive:e}),Ze=(e,a)=>({active:e,inactive:a}),Nt=e=>({key:e}),fn=()=>["project.create"],Pn=e=>({selected:e});function hn(e,a){e&1&&(c(0,"div",3),h(1,"mat-spinner",9),s())}function Tn(e,a){if(e&1&&(c(0,"span",12),u(1),d(2,"translate"),d(3,"timestampToDate"),d(4,"localizedDate"),s()),e&2){let t=l().$implicit;r(),at("",m(2,2,"PROJECT.PAGES.LASTMODIFIED")," ",J(4,6,m(3,4,t.details.changeDate),"EEE dd. MMM, HH:mm"))}}function jn(e,a){if(e&1&&(c(0,"span",14),u(1),s()),e&2){let t=l().$implicit;r(),j(t.name)}}function En(e,a){if(e&1&&(c(0,"span",14),u(1),s()),e&2){let t=l().$implicit;r(),j(t.projectName)}}function xn(e,a){if(e&1&&(c(0,"span",16),u(1),d(2,"translate"),d(3,"timestampToDate"),d(4,"localizedDate"),s()),e&2){let t=l().$implicit;r(),at("",m(2,2,"PROJECT.PAGES.CREATEDON")," ",J(4,6,m(3,4,t.details.creationDate),"EEE dd. MMM, HH:mm"))}}function On(e,a){if(e&1){let t=O();c(0,"div",10),P("click",function(i){let o=E(t).$implicit,p=l(),M=l();return x(M.navigateToProject(p,o,i))}),c(1,"div",11),C(2,Tn,5,9,"span",12),c(3,"div",13),C(4,jn,2,1,"span",14),C(5,En,2,1,"span",14),h(6,"div",15),s(),C(7,xn,5,9,"span",16),h(8,"span",17),s(),h(9,"template",18)(10,"template",18),s()}if(e&2){let t=a.$implicit,n=l(2),i=rt(3),o=rt(5);_("ngClass",S(10,Ue,t.state!==n.ProjectState.PROJECT_STATE_ACTIVE)),r(2),g(t.details&&t.details.changeDate?2:-1),r(2),g(t.name?4:-1),r(),g(t.projectName?5:-1),r(),_("ngClass",R(12,Ze,t.state===n.ProjectState.PROJECT_STATE_ACTIVE,t.state===n.ProjectState.PROJECT_STATE_INACTIVE)),r(),g(t.details&&t.details.creationDate?7:-1),r(2),_("ngTemplateOutlet",i)("ngTemplateOutletContext",S(15,Nt,t)),r(),_("ngTemplateOutlet",o)("ngTemplateOutletContext",S(17,Nt,t))}}function Mn(e,a){if(e&1&&(c(0,"span",12),u(1),d(2,"translate"),d(3,"timestampToDate"),d(4,"localizedDate"),s()),e&2){let t=l().$implicit;r(),at("",m(2,2,"PROJECT.PAGES.LASTMODIFIED")," ",J(4,6,m(3,4,t.details.changeDate),"EEE dd. MMM, HH:mm"))}}function vn(e,a){if(e&1&&(c(0,"span",14),u(1),s()),e&2){let t=l().$implicit;r(),j(t.name)}}function yn(e,a){if(e&1&&(c(0,"span",14),u(1),s()),e&2){let t=l().$implicit;r(),j(t.projectName)}}function Sn(e,a){if(e&1&&(c(0,"span",20),u(1),s()),e&2){let t=l().$implicit;r(),j(t.projectOwnerName)}}function wn(e,a){if(e&1&&(c(0,"span",21),u(1),d(2,"translate"),d(3,"timestampToDate"),d(4,"localizedDate"),s()),e&2){let t=l().$implicit;r(),at("",m(2,2,"PROJECT.PAGES.CREATEDON")," ",J(4,6,m(3,4,t.details.creationDate),"EEE dd. MMM, HH:mm"))}}function In(e,a){if(e&1&&h(0,"template",18),e&2){let t=l().$implicit;l(2);let n=rt(3);_("ngTemplateOutlet",n)("ngTemplateOutletContext",S(2,Nt,t))}}function bn(e,a){if(e&1){let t=O();c(0,"div",19),P("click",function(i){let o=E(t).$implicit,p=l(),M=l();return x(M.navigateToProject(p,o,i))}),c(1,"div",11),C(2,Mn,5,9,"span",12),c(3,"div",13),C(4,vn,2,1,"span",14),C(5,yn,2,1,"span",14),h(6,"div",15),s(),C(7,Sn,2,1,"span",20),C(8,wn,5,9,"span",21),h(9,"span",17),s(),C(10,In,1,4,"template",18),h(11,"template",18),s()}if(e&2){let t=a.$implicit,n=l(),i=l(),o=rt(5);_("ngClass",S(10,Ue,t.state!==i.ProjectState.PROJECT_STATE_ACTIVE)),r(2),g(t.details&&t.details.changeDate?2:-1),r(2),g(t.name?4:-1),r(),g(t.projectName?5:-1),r(),_("ngClass",R(12,Ze,t.state===i.ProjectState.PROJECT_STATE_ACTIVE,t.state===i.ProjectState.PROJECT_STATE_INACTIVE)),r(),g(t.projectOwnerName?7:-1),r(),g(t.details&&t.details.creationDate?8:-1),r(2),g(n===i.ProjectType.PROJECTTYPE_OWNED?10:-1),r(),_("ngTemplateOutlet",o)("ngTemplateOutletContext",S(15,Nt,t))}}function Rn(e,a){e&1&&(c(0,"p",7),u(1),d(2,"translate"),s()),e&2&&(r(),b(" ",m(2,1,"PROJECT.PAGES.NOITEMS")," "))}function Dn(e,a){if(e&1){let t=O();c(0,"div",22),P("click",function(){E(t);let i=l(3);return x(i.addItem())}),c(1,"mat-icon",23),u(2,"add"),s(),c(3,"span"),u(4),d(5,"translate"),s(),c(6,"cnsl-action-keys",24),P("actionTriggered",function(){E(t);let i=l(3);return x(i.addItem())}),s()()}e&2&&(r(4),j(m(5,3,"PROJECT.PAGES.ADDNEW")),r(2),_("doNotUseContrast",!0)("withoutMargin",!0))}function An(e,a){e&1&&y(0,Dn,7,5,"ng-template",8),e&2&&_("hasRole",Q(1,fn))}function Nn(e,a){if(e&1&&(c(0,"div",2),C(1,hn,2,0,"div",3),d(2,"async"),c(3,"div",4),it(4,On,11,19,"div",5,nt),s(),c(6,"div",4),it(7,bn,12,17,"div",6,nt),C(9,Rn,3,3,"p",7),d(10,"async"),C(11,An,1,2,null,8),s()()),e&2){let t=l();r(),g(m(2,3,t.loading$)?1:-1),r(3),ot(t.selection.selected),r(3),ot(t.notPinned),r(2),g(m(10,5,t.loading$)===!1&&t.projectList.length===0?9:-1),r(2),g(a===t.ProjectType.PROJECTTYPE_OWNED?11:-1)}}function Ln(e,a){if(e&1){let t=O();c(0,"button",26),d(1,"translate"),P("click",function(i){E(t);let o=l().key,p=l();return x(p.deleteProject(i,o))}),h(2,"i",27),s()}e&2&&_("matTooltip",F(m(1,2,"ACTIONS.DELETE")))}function kn(e,a){if(e&1&&C(0,Ln,3,4,"button",25),e&2){let t=a.key,n=l();g(t.id!==n.zitadelProjectId?0:-1)}}function Fn(e,a){e&1&&h(0,"mat-icon",29)}function Jn(e,a){e&1&&h(0,"mat-icon",30)}function Bn(e,a){if(e&1){let t=O();c(0,"button",28),d(1,"translate"),P("click",function(i){let o=E(t).key,p=l();return x(p.toggle(o,i))}),C(2,Fn,1,0,"mat-icon",29),C(3,Jn,1,0,"mat-icon",30),s()}if(e&2){let t=a.key,n=l();_("matTooltip",F(m(1,5,"ACTIONS.PIN")))("ngClass",S(7,Pn,n.selection.isSelected(t))),r(2),g(n.selection.isSelected(t)?2:-1),r(),g(n.selection.isSelected(t)?-1:3)}}var Xe=(()=>{class e{constructor(t,n,i,o,p){this.router=t,this.dialog=n,this.storage=i,this.mgmtService=o,this.toast=p,this.projectList=[],this.totalResult=0,this.projectType$=new A(f.PROJECTTYPE_OWNED),this.emitAddProject=new _t,this.notPinned=[],this.loadingSubject=new A(!1),this.loading$=this.loadingSubject.asObservable(),this.selection=new ct(!0,[]),this.ProjectState=Ke.ProjectState,this.ProjectType=f,this.zitadelProjectId="",this.destroy$=new dt}listenForSelectionChanges(){this.selection.changed.pipe(et(this.destroy$)).subscribe(t=>{this.projectType$.value===f.PROJECTTYPE_OWNED?this.setPrefixedItem("pinned-projects",JSON.stringify(this.selection.selected.map(n=>n.id))).then(()=>{t.added.forEach(n=>{let i=this.notPinned.findIndex(o=>o.id===n.id);this.notPinned.splice(i,1)}),this.notPinned.push(...t.removed)}):this.projectType$.value===f.PROJECTTYPE_GRANTED&&this.setPrefixedItem("pinned-granted-projects",JSON.stringify(this.selection.selected.map(n=>n.projectId))).then(()=>{t.added.forEach(n=>{let i=this.notPinned.findIndex(o=>o.projectId===n.projectId);this.notPinned.splice(i,1)}),this.notPinned.push(...t.removed)})})}ngOnInit(){this.projectType$.pipe(et(this.destroy$)).subscribe(t=>{this.getData(t).then(()=>{this.notPinned=Object.assign([],this.projectList),this.reorganizeItems(t)})})}ngOnDestroy(){this.destroy$.next(),this.destroy$.complete()}getData(t,n,i){return V(this,null,function*(){switch(this.loadingSubject.next(!0),t){case f.PROJECTTYPE_OWNED:return this.mgmtService.listProjects(n,i).then(o=>{this.projectList=o.resultList,o.details?.totalResult?this.totalResult=o.details.totalResult:this.totalResult=0,this.totalResult>10,o.details?.viewTimestamp&&(this.viewTimestamp=o.details?.viewTimestamp),this.loadingSubject.next(!1)}).catch(o=>{this.toast.showError(o),this.loadingSubject.next(!1)});case f.PROJECTTYPE_GRANTED:return this.mgmtService.listGrantedProjects(n,i).then(o=>{this.projectList=o.resultList,o.details?.totalResult?this.totalResult=o.details.totalResult:this.totalResult=0,this.totalResult>10,o.details?.viewTimestamp&&(this.viewTimestamp=o.details?.viewTimestamp),this.loadingSubject.next(!1)}).catch(o=>{console.error(o),this.toast.showError(o),this.loadingSubject.next(!1)})}})}addItem(){this.emitAddProject.emit()}reorganizeItems(t){switch(this.selection=new ct(!0,[]),this.listenForSelectionChanges(),t){case f.PROJECTTYPE_OWNED:this.getPrefixedItem("pinned-projects").then(n=>{if(n){let i=JSON.parse(n),o=this.projectList.filter(p=>!!i.includes(p.id));this.selection.select(...o)}});break;case f.PROJECTTYPE_GRANTED:this.getPrefixedItem("pinned-granted-projects").then(n=>{if(n){let i=JSON.parse(n),o=this.projectList.filter(p=>!!i.includes(p.projectId));this.selection.select(...o)}});break}}getPrefixedItem(t){return V(this,null,function*(){let n=this.storage.getItem(Bt.organizationId,$t.session);return localStorage.getItem(`${n}:${t}`)})}setPrefixedItem(t,n){return V(this,null,function*(){let i=this.storage.getItem(Bt.organizationId,$t.session);return localStorage.setItem(`${i}:${t}`,n)})}navigateToProject(t,n,i){i&&i.srcElement&&i.srcElement.localName!=="button"&&(t===f.PROJECTTYPE_OWNED?this.router.navigate(["/projects",n.id]):t===f.PROJECTTYPE_GRANTED&&this.router.navigate(["/granted-projects",n.projectId,"grant",n.grantId]))}toggle(t,n){n.stopPropagation(),this.selection.toggle(t)}deleteProject(t,n){t.stopPropagation(),this.dialog.open(Ot,{data:{confirmKey:"ACTIONS.DELETE",cancelKey:"ACTIONS.CANCEL",titleKey:"PROJECT.PAGES.DIALOG.DELETE.TITLE",descriptionKey:"PROJECT.PAGES.DIALOG.DELETE.DESCRIPTION",confirmationKey:"PROJECT.PAGES.DIALOG.DELETE.TYPENAME",confirmation:n.name},width:"400px"}).afterClosed().subscribe(o=>{o&&n.id!==this.zitadelProjectId&&this.mgmtService.removeProject(n.id).then(()=>{this.toast.showInfo("PROJECT.TOAST.DELETED",!0);let p=this.projectList.findIndex(v=>v.id===n.id);p>-1&&this.projectList.splice(p,1);let M=this.selection.selected.findIndex(v=>v.id===n.id);M>-1&&this.selection.selected.splice(M,1);let I=this.notPinned.findIndex(v=>v.id===n.id);I>-1&&this.notPinned.splice(I,1)}).catch(p=>{this.toast.showError(p)})})}static{this.\u0275fac=function(n){return new(n||e)(T(G),T(ut),T(se),T(Z),T(Mt))}}static{this.\u0275cmp=N({type:e,selectors:[["cnsl-project-grid"]],inputs:{projectType$:"projectType$",zitadelProjectId:"zitadelProjectId"},outputs:{emitAddProject:"emitAddProject"},standalone:!1,decls:6,vars:3,consts:[["deleteButton",""],["toggleButton",""],[1,"grid-main-container"],[1,"loading-sp-wrapper"],[1,"owned-project-grid-container"],["matRipple","",1,"item","card",3,"ngClass"],["matRipple","","data-e2e","grid-card",1,"item","card",3,"ngClass"],[1,"n-items","cnsl-secondary-text"],["cnslHasRole","",3,"hasRole"],["diameter","25","color","primary",1,"spinner"],["matRipple","",1,"item","card",3,"click","ngClass"],[1,"text-part"],[1,"top","cnsl-secondary-text"],[1,"name-row"],[1,"name"],[1,"state-dot",3,"ngClass"],[1,"created"],[1,"fill-space"],[3,"ngTemplateOutlet","ngTemplateOutletContext"],["matRipple","","data-e2e","grid-card",1,"item","card",3,"click","ngClass"],[1,"owning-org"],[1,"created","cnsl-secondary-text"],["matRipple","",1,"add-project-button","card",3,"click"],[1,"icon"],[3,"actionTriggered","doNotUseContrast","withoutMargin"],["color","warn","mat-icon-button","","data-e2e","delete-project-button",1,"delete-button",3,"matTooltip"],["color","warn","mat-icon-button","","data-e2e","delete-project-button",1,"delete-button",3,"click","matTooltip"],[1,"las","la-trash"],["mat-icon-button","",1,"edit-button",3,"click","matTooltip","ngClass"],["svgIcon","mdi_pin"],["svgIcon","mdi_pin_outline"]],template:function(n,i){if(n&1&&(C(0,Nn,12,7,"div",2),d(1,"async"),y(2,kn,1,1,"ng-template",null,0,Ft)(4,Bn,4,9,"ng-template",null,1,Ft)),n&2){let o;g((o=m(1,1,i.projectType$))?0:-1,o)}},dependencies:[Ct,Zt,vt,W,q,Ce,ht,Rt,Xt,H,$,It,wt],styles:[`
.view-toggle[_ngcontent-%COMP%] {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  padding-bottom: 0.5rem;
}
.view-toggle[_ngcontent-%COMP%]   .anim-list[_ngcontent-%COMP%] {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.view-toggle[_ngcontent-%COMP%]   button.left-button[_ngcontent-%COMP%] {
  margin-right: 1rem;
}
.grid-main-container[_ngcontent-%COMP%] {
  position: relative;
}
.grid-main-container[_ngcontent-%COMP%]   .loading-sp-wrapper[_ngcontent-%COMP%] {
  display: block;
  margin: 1rem 0.5rem 0 0.5rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%] {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -1rem;
  box-sizing: border-box;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%] {
  padding: 0 1rem;
  flex-basis: 100%;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%] {
  position: relative;
  z-index: 100;
  margin: 1rem;
  flex-basis: 270px;
  display: flex;
  text-decoration: none;
  cursor: pointer;
  padding-top: 0;
  padding-right: 0;
  padding-bottom: 0;
  padding-left: 1rem;
  border-radius: 0.5rem;
  box-sizing: border-box;
  min-height: 166px;
  transition: box-shadow 0.1s ease-in;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   img[_ngcontent-%COMP%] {
  height: 50px;
  width: 50px;
  margin: 1rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%] {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 70px;
  padding: 0.5rem 1rem 0 0;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .top[_ngcontent-%COMP%] {
  font-size: 0.8rem;
  margin-bottom: 0;
  margin-top: 0.5rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .name-row[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
  margin: 1rem 0 0.5rem 0;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .name-row[_ngcontent-%COMP%]   .name[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  margin-right: 0.5rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .name-row[_ngcontent-%COMP%]   .state-dot[_ngcontent-%COMP%] {
  height: 8px;
  width: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .name-row[_ngcontent-%COMP%]   .state-dot.active[_ngcontent-%COMP%] {
  background-color: var(--success);
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .name-row[_ngcontent-%COMP%]   .state-dot.inactive[_ngcontent-%COMP%] {
  background-color: var(--warn);
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .description[_ngcontent-%COMP%] {
  font-size: 0.8rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .owning-org[_ngcontent-%COMP%] {
  font-size: 0.8rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .created[_ngcontent-%COMP%] {
  font-size: 0.8rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .organization[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
  margin-top: 1rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .organization[_ngcontent-%COMP%]   .org_avatar[_ngcontent-%COMP%] {
  height: 25px;
  width: 25px;
  border-radius: 50%;
  margin: 0;
  margin-right: 1rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   .fill-space[_ngcontent-%COMP%] {
  flex: 1;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .text-part[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] {
  margin: 2px 0;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .delete-button[_ngcontent-%COMP%] {
  opacity: 0;
  -webkit-user-select: none;
  user-select: none;
  position: absolute;
  bottom: 0;
  right: 30px;
  margin: 0;
  margin-bottom: 0.25rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .delete-button[_ngcontent-%COMP%]:not(:hover) {
  color: #8795a1;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .edit-button[_ngcontent-%COMP%] {
  opacity: 0;
  -webkit-user-select: none;
  user-select: none;
  position: absolute;
  bottom: 0;
  right: 0;
  margin: 0;
  margin-bottom: 0.25rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .edit-button[_ngcontent-%COMP%]:not(:hover) {
  color: var(--grey);
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]   .edit-button.selected[_ngcontent-%COMP%] {
  opacity: 1;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]:hover {
  box-shadow: 0 5px 10px rgba(0, 0, 0, 0.12);
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]:hover   .delete-button[_ngcontent-%COMP%], 
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%]:hover   .edit-button[_ngcontent-%COMP%] {
  opacity: 1;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item.selected[_ngcontent-%COMP%]   .delete-button[_ngcontent-%COMP%], 
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item.selected[_ngcontent-%COMP%]   .edit-button[_ngcontent-%COMP%] {
  opacity: 1;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item.selected[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%] {
  opacity: 1;
}
@media only screen and (max-width: 450px) {
  .grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .item[_ngcontent-%COMP%] {
    flex-basis: 100%;
  }
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .add-project-button[_ngcontent-%COMP%] {
  z-index: 100;
  flex-basis: 270px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  min-height: 166px;
  border-radius: 0.5rem;
  margin: 1rem;
  box-sizing: border-box;
  transition: box-shadow 0.1s ease-in;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .add-project-button[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%] {
  display: flex;
  justify-content: center;
  align-self: center;
  margin-bottom: 1rem;
  height: 2.5rem;
  line-height: 2.5rem;
  font-size: 2.5rem;
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .add-project-button[_ngcontent-%COMP%]:hover {
  box-shadow: 0 5px 10px rgba(0, 0, 0, 0.12);
}
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .add-project-button[_ngcontent-%COMP%]:hover   .icon.disabled[_ngcontent-%COMP%], 
.grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .add-project-button[_ngcontent-%COMP%]:hover   span.disabled[_ngcontent-%COMP%] {
  color: gray;
}
@media only screen and (max-width: 450px) {
  .grid-main-container[_ngcontent-%COMP%]   .owned-project-grid-container[_ngcontent-%COMP%]   .add-project-button[_ngcontent-%COMP%] {
    flex-basis: 100%;
  }
}
.n-items[_ngcontent-%COMP%] {
  padding: 0 1rem;
  font-size: 0.8rem;
  flex-basis: 100%;
}`],data:{animation:[K("cardAnimation",[B("* => *",[jt("@animate",Et("100ms",Tt()),{optional:!0})])]),K("animate",[B(":enter",[U(".2s ease-in",Jt([w({opacity:0,transform:"translateY(-50%)",offset:0}),w({opacity:.5,transform:"translateY(-10px) scale(1.1)",offset:.3}),w({opacity:1,transform:"translateY(0)",offset:1})]))]),B(":leave",[U(".2s ease-out",Jt([w({opacity:1,transform:"scale(1.1)",offset:0}),w({opacity:.5,transform:"scale(.5)",offset:.3}),w({opacity:0,transform:"scale(0)",offset:1})]))])])]}})}}return e})();var tn=pt(Gt());var Gn=()=>["project.create"],Vn=()=>[10,20,50,100],zn=()=>["/projects","create"],Lt=e=>["/projects",e],kt=(e,a)=>["/granted-projects",e,"grant",a],Yn=(e,a)=>({active:e,inactive:a});function Qn(e,a){if(e&1){let t=O();c(0,"cnsl-filter-project",21),P("filterChanged",function(i){E(t);let o=l(),p=l();return x(p.applySearchQuery(o,i))})("filterOpen",function(i){E(t);let o=l(2);return x(o.filterOpen=i)}),s()}}function Hn(e,a){if(e&1){let t=O();c(0,"a",22)(1,"div",23)(2,"mat-icon",24),u(3,"add"),s(),c(4,"span"),u(5),d(6,"translate"),s(),c(7,"cnsl-action-keys",25),P("actionTriggered",function(){E(t);let i=l(3);return x(i.gotoRouterLink(["/projects","create"]))}),s()()()}e&2&&(_("routerLink",Q(4,zn)),r(5),j(m(6,2,"ACTIONS.NEW")))}function Wn(e,a){if(e&1&&C(0,Hn,8,5,"a",22),e&2){let t=l(),n=l();g(t===n.ProjectType.PROJECTTYPE_OWNED?0:-1)}}function qn(e,a){if(e&1){let t=O();c(0,"th",26)(1,"div",27)(2,"mat-checkbox",28),P("change",function(i){E(t);let o=l(2);return x(i?o.masterToggle():null)}),s()()()}if(e&2){let t=l(2);r(2),_("checked",t.selection.hasValue()&&t.isAllSelected())("indeterminate",t.selection.hasValue()&&!t.isAllSelected())}}function Kn(e,a){if(e&1){let t=O();c(0,"td",29)(1,"div",27)(2,"mat-checkbox",30),P("click",function(i){return i.stopPropagation()})("change",function(i){let o=E(t).$implicit,p=l(2);return x(i?p.selection.toggle(o):null)}),s()()()}if(e&2){let t=a.$implicit,n=l(2);r(2),_("checked",n.selection.isSelected(t))}}function Un(e,a){e&1&&(c(0,"th",26),u(1),d(2,"translate"),s()),e&2&&(r(),j(m(2,1,"PROJECT.NAME")))}function Zn(e,a){if(e&1&&(c(0,"span"),u(1),s()),e&2){let t=l().$implicit;r(),j(t.name)}}function Xn(e,a){if(e&1&&(c(0,"span"),u(1),s()),e&2){let t=l().$implicit;r(),j(t.projectName)}}function ti(e,a){if(e&1&&(c(0,"td",31),C(1,Zn,2,1,"span"),C(2,Xn,2,1,"span"),s()),e&2){let t=a.$implicit,n=l(),i=l();_("routerLink",n===i.ProjectType.PROJECTTYPE_OWNED?S(3,Lt,t.id):R(5,kt,t.projectId,t.grantId)),r(),g(t.name?1:-1),r(),g(t.projectName?2:-1)}}function ei(e,a){e&1&&(c(0,"th",26),u(1),d(2,"translate"),s()),e&2&&(r(),j(m(2,1,"PROJECT.TABLE.RESOURCEOWNER")))}function ni(e,a){if(e&1&&(c(0,"td",32),u(1),s()),e&2){let t=a.$implicit;r(),b(" ",t.projectOwnerName," ")}}function ii(e,a){e&1&&(c(0,"th",26),u(1),d(2,"translate"),s()),e&2&&(r(),j(m(2,1,"PROJECT.TABLE.STATE")))}function oi(e,a){if(e&1&&(c(0,"span",33),u(1),d(2,"translate"),s()),e&2){let t=l().$implicit,n=l(2);_("ngClass",R(4,Yn,t.state===n.ProjectState.PROJECT_STATE_ACTIVE,t.state===n.ProjectState.PROJECT_STATE_INACTIVE)),r(),j(m(2,2,"PROJECT.STATE."+t.state))}}function ri(e,a){if(e&1&&(c(0,"td",31),C(1,oi,3,7,"span",33),s()),e&2){let t=a.$implicit,n=l(),i=l();_("routerLink",n===i.ProjectType.PROJECTTYPE_OWNED?S(2,Lt,t.id):R(4,kt,t.projectId,t.grantId)),r(),g(t.state?1:-1)}}function ai(e,a){e&1&&(c(0,"th",26),u(1),d(2,"translate"),s()),e&2&&(r(),j(m(2,1,"PROJECT.TABLE.CREATIONDATE")))}function ci(e,a){if(e&1&&(c(0,"span"),u(1),d(2,"timestampToDate"),d(3,"localizedDate"),s()),e&2){let t=l().$implicit;r(),j(J(3,3,m(2,1,t.details.creationDate),"EEE dd. MMM, HH:mm"))}}function si(e,a){if(e&1&&(c(0,"td",31),C(1,ci,4,6,"span"),s()),e&2){let t=a.$implicit,n=l(),i=l();_("routerLink",n===i.ProjectType.PROJECTTYPE_OWNED?S(2,Lt,t.id):R(4,kt,t.projectId,t.grantId)),r(),g(t.details.creationDate?1:-1)}}function li(e,a){e&1&&(c(0,"th",26),u(1),d(2,"translate"),s()),e&2&&(r(),j(m(2,1,"PROJECT.TABLE.CHANGEDATE")))}function pi(e,a){if(e&1&&(c(0,"span"),u(1),d(2,"timestampToDate"),d(3,"localizedDate"),s()),e&2){let t=l().$implicit;r(),j(J(3,3,m(2,1,t.details.changeDate),"EEE dd. MMM, HH:mm"))}}function di(e,a){if(e&1&&(c(0,"td",31),C(1,pi,4,6,"span"),s()),e&2){let t=a.$implicit,n=l(),i=l();_("routerLink",n===i.ProjectType.PROJECTTYPE_OWNED?S(2,Lt,t.id):R(4,kt,t.projectId,t.grantId)),r(),g(t.details.changeDate?1:-1)}}function mi(e,a){e&1&&h(0,"th",26)}function _i(e,a){if(e&1){let t=O();c(0,"button",35),d(1,"translate"),P("click",function(){E(t);let i=l().$implicit,o=l(2);return x(o.deleteProject(i.id,i.name))}),h(2,"i",36),s()}e&2&&_("matTooltip",F(m(1,2,"ACTIONS.DELETE")))}function Ci(e,a){if(e&1&&(c(0,"td",29)(1,"cnsl-table-actions"),C(2,_i,3,4,"button",34),s()()),e&2){let t=a.$implicit,n=l(2);r(2),g(t.id!==n.zitadelProjectId?2:-1)}}function gi(e,a){e&1&&h(0,"tr",37)}function ui(e,a){e&1&&h(0,"tr",38)}function fi(e,a){e&1&&(c(0,"div",19),h(1,"i",39),c(2,"span"),u(3),d(4,"translate"),s()()),e&2&&(r(3),j(m(4,1,"PROJECT.TABLE.EMPTY")))}function Pi(e,a){if(e&1){let t=O();c(0,"div",0)(1,"cnsl-refresh-table",1),d(2,"async"),P("refreshed",function(){let i=E(t),o=l();return x(o.refreshPage(i))}),C(3,Qn,1,0,"cnsl-filter-project",2),y(4,Wn,1,1,"ng-template",3),c(5,"div",4)(6,"table",5),L(7,6),y(8,qn,3,2,"th",7)(9,Kn,3,1,"td",8),k(),L(10,9),y(11,Un,3,3,"th",7)(12,ti,3,8,"td",10),k(),L(13,11),y(14,ei,3,3,"th",7)(15,ni,2,1,"td",12),k(),L(16,13),y(17,ii,3,3,"th",7)(18,ri,2,7,"td",10),k(),L(19,14),y(20,ai,3,3,"th",7)(21,si,2,7,"td",10),k(),L(22,15),y(23,li,3,3,"th",7)(24,di,2,7,"td",10),k(),L(25,16),y(26,mi,1,0,"th",7)(27,Ci,3,1,"td",8),k(),y(28,gi,1,0,"tr",17)(29,ui,1,0,"tr",18),s()(),C(30,fi,5,3,"div",19),d(31,"async"),c(32,"cnsl-paginator",20),P("page",function(){let i=E(t),o=l();return x(o.changePage(i))}),s()()()}if(e&2){let t=l();r(),_("hideRefresh",!0)("timestamp",t.viewTimestamp)("selection",t.selection)("loading",m(2,14,t.loading$)),r(2),g(t.selection.hasValue()?-1:3),r(),_("hasRole",Q(18,Gn)),r(2),_("dataSource",t.dataSource),r(22),_("matHeaderRowDef",t.displayedColumns),r(),_("matRowDefColumns",t.displayedColumns),r(),g(m(31,16,t.loading$)===!1&&!t.dataSource.data.length?30:-1),r(2),_("timestamp",t.viewTimestamp)("length",t.totalResult)("pageSize",20)("pageSizeOptions",Q(19,Vn))}}var en=(()=>{class e{constructor(t,n,i,o,p){this.translate=t,this.mgmtService=n,this.toast=i,this.dialog=o,this.router=p,this.totalResult=0,this.dataSource=new Re,this.emitAddProject=new _t,this.projectType$=new A(f.PROJECTTYPE_OWNED),this.projectList=[],this.displayedColumns=["name","state","creationDate","changeDate","actions"],this.selection=new ct(!0,[]),this.loadingSubject=new A(!1),this.loading$=this.loadingSubject.asObservable(),this.grid=!0,this.filterOpen=!1,this.zitadelProjectId="",this.ProjectState=tn.ProjectState,this.ProjectType=f,this.destroy$=new dt,this.INITIAL_PAGE_SIZE=20}gotoRouterLink(t){this.router.navigate(t)}ngOnInit(){this.projectType$.pipe(et(this.destroy$)).subscribe(t=>{switch(t){case f.PROJECTTYPE_OWNED:this.displayedColumns=["name","state","creationDate","changeDate","actions"];break;case f.PROJECTTYPE_GRANTED:this.displayedColumns=["name","projectOwnerName","state","creationDate","changeDate"];break}this.getData(t,this.INITIAL_PAGE_SIZE,0)})}ngOnDestroy(){this.destroy$.next(),this.destroy$.complete()}isAllSelected(){let t=this.selection.selected.length,n=this.dataSource.data.length;return t===n}masterToggle(){this.isAllSelected()?this.selection.clear():this.dataSource.data.forEach(t=>this.selection.select(t))}changePage(t){this.getData(t,this.paginator.pageSize,this.paginator.pageSize*this.paginator.pageIndex)}addProject(){this.emitAddProject.emit()}applySearchQuery(t,n){this.selection.clear(),this.getData(t,this.paginator.pageSize,this.paginator.pageSize*this.paginator.pageIndex,n)}getData(t,n,i,o){return V(this,null,function*(){switch(this.loadingSubject.next(!0),t){case f.PROJECTTYPE_OWNED:this.mgmtService.listProjects(n,i,o).then(p=>{this.projectList=p.resultList,p.details?.totalResult?this.totalResult=p.details.totalResult:this.totalResult=0,p.details?.viewTimestamp&&(this.viewTimestamp=p.details?.viewTimestamp),this.dataSource.data=this.projectList,this.loadingSubject.next(!1)}).catch(p=>{this.toast.showError(p),this.loadingSubject.next(!1)});break;case f.PROJECTTYPE_GRANTED:this.mgmtService.listGrantedProjects(n,i,o).then(p=>{this.projectList=p.resultList,p.details?.totalResult?this.totalResult=p.details.totalResult:this.totalResult=0,p.details?.viewTimestamp&&(this.viewTimestamp=p.details?.viewTimestamp),this.dataSource.data=this.projectList,this.loadingSubject.next(!1)}).catch(p=>{this.toast.showError(p),this.loadingSubject.next(!1)});break}})}reactivateSelectedProjects(){let t=this.selection.selected.map(n=>{n.id&&this.mgmtService.reactivateProject(n.id)});Promise.all(t).then(()=>{this.toast.showInfo("PROJECT.TOAST.REACTIVATED",!0)}).catch(n=>{this.toast.showError(n)})}deactivateSelectedProjects(){let t=this.selection.selected.map(n=>{n.id&&this.mgmtService.deactivateProject(n.id)});Promise.all(t).then(()=>{this.toast.showInfo("PROJECT.TOAST.DEACTIVATED",!0)}).catch(n=>{this.toast.showError(n)})}refreshPage(t){this.selection.clear(),this.getData(t,this.paginator.pageSize,this.paginator.pageIndex*this.paginator.pageSize)}deleteProject(t,n){this.dialog.open(Ot,{data:{confirmKey:"ACTIONS.DELETE",cancelKey:"ACTIONS.CANCEL",titleKey:"PROJECT.PAGES.DIALOG.DELETE.TITLE",descriptionKey:"PROJECT.PAGES.DIALOG.DELETE.DESCRIPTION",confirmationKey:"PROJECT.PAGES.DIALOG.DELETE.TYPENAME",confirmation:n},width:"400px"}).afterClosed().subscribe(o=>{this.zitadelProjectId&&o&&t!==this.zitadelProjectId&&this.mgmtService.removeProject(t).then(()=>{this.toast.showInfo("PROJECT.TOAST.DELETED",!0),setTimeout(()=>{this.refreshPage(f.PROJECTTYPE_OWNED)},1e3)}).catch(p=>{this.toast.showError(p)})})}static{this.\u0275fac=function(n){return new(n||e)(T(ce),T(Z),T(Mt),T(ut),T(G))}}static{this.\u0275cmp=N({type:e,selectors:[["cnsl-project-list"]],viewQuery:function(n,i){if(n&1&&qt(At,5),n&2){let o;Kt(o=Ut())&&(i.paginator=o.first)}},inputs:{projectType$:"projectType$",zitadelProjectId:"zitadelProjectId"},outputs:{emitAddProject:"emitAddProject"},standalone:!1,decls:2,vars:3,consts:[[1,"projects-table-wrapper"],[3,"refreshed","hideRefresh","timestamp","selection","loading"],["actions",""],["actions","","cnslHasRole","",3,"hasRole"],[1,"table-wrapper"],["mat-table","",1,"table",3,"dataSource"],["matColumnDef","select"],["mat-header-cell","",4,"matHeaderCellDef"],["mat-cell","",4,"matCellDef"],["matColumnDef","name"],["class","pointer","mat-cell","",3,"routerLink",4,"matCellDef"],["matColumnDef","projectOwnerName"],["class","pointer","mat-cell","",4,"matCellDef"],["matColumnDef","state"],["matColumnDef","creationDate"],["matColumnDef","changeDate"],["matColumnDef","actions","stickyEnd",""],["mat-header-row","",4,"matHeaderRowDef"],["class","highlight","mat-row","",4,"matRowDef","matRowDefColumns"],[1,"no-content-row"],[1,"paginator",3,"page","timestamp","length","pageSize","pageSizeOptions"],["actions","",3,"filterChanged","filterOpen"],["color","primary","mat-raised-button","",3,"routerLink"],[1,"cnsl-action-button"],[1,"icon"],[3,"actionTriggered"],["mat-header-cell",""],[1,"selection"],["color","primary",3,"change","checked","indeterminate"],["mat-cell",""],["color","primary",3,"click","change","checked"],["mat-cell","",1,"pointer",3,"routerLink"],["mat-cell","",1,"pointer"],[1,"state",3,"ngClass"],["actions","","color","warn","mat-icon-button","","data-e2e","delete-project-button",3,"matTooltip"],["actions","","color","warn","mat-icon-button","","data-e2e","delete-project-button",3,"click","matTooltip"],[1,"las","la-trash"],["mat-header-row",""],["mat-row","",1,"highlight"],[1,"las","la-exclamation"]],template:function(n,i){if(n&1&&(C(0,Pi,33,20,"div",0),d(1,"async")),n&2){let o;g((o=m(1,1,i.projectType$))?0:-1,o)}},dependencies:[Ct,de,vt,je,xe,ye,Oe,Ee,Se,Me,ve,we,Ie,At,W,re,q,yt,ht,ze,Rt,Fe,Le,H,$,It,wt],styles:[`
h1[_ngcontent-%COMP%] {
  margin-top: 0;
}
.view-toggle[_ngcontent-%COMP%] {
  width: 100%;
  display: flex;
  justify-content: flex-end;
}
.view-toggle[_ngcontent-%COMP%]   .icon-button[_ngcontent-%COMP%] {
  display: block;
  border-radius: 0.5rem;
}
.projects-table-wrapper[_ngcontent-%COMP%] {
  padding-top: 0.5rem;
}`],data:{animation:[K("list",[B(":enter",[jt("@animate",Et(80,Tt()))])]),K("animate",[B(":enter",[w({opacity:0,transform:"translateY(-100%)"}),U("100ms",w({opacity:1,transform:"translateY(0)"}))]),B(":leave",[w({opacity:1,transform:"translateY(0)"}),U("100ms",w({opacity:0,transform:"translateY(100%)"}))])])]}})}}return e})();function Ti(e,a){e&1&&h(0,"i",11)}function ji(e,a){e&1&&h(0,"i",12)}function Ei(e,a){if(e&1){let t=O();c(0,"cnsl-project-grid",15),P("emitAddProject",function(){E(t);let i=l();return x(i.addProject())}),s()}if(e&2){let t=l();_("projectType$",t.projectType$)("zitadelProjectId",t.zitadelProjectId)}}function xi(e,a){if(e&1&&h(0,"cnsl-project-list",14),e&2){let t=l();_("projectType$",t.projectType$)("zitadelProjectId",t.zitadelProjectId)}}var nn=(()=>{class e{constructor(t,n,i,o,p){this.route=t,this.router=n,this.activatedRoute=i,this.mgmtService=o,this.zitadelProjectId="",this.projectType$=new A(f.PROJECTTYPE_OWNED),this.projectType=f.PROJECTTYPE_OWNED,this.ProjectType=f,this.grid=!0,this.activatedRoute.queryParams.pipe(mt(1)).subscribe(I=>{let v=I.type;v&&v==="owned"?this.setType(f.PROJECTTYPE_OWNED):v&&v==="granted"&&this.setType(f.PROJECTTYPE_GRANTED)}),o.getIAM().then(I=>{this.zitadelProjectId=I.iamProjectId});let M={type:me.ORG,routerLink:["/org"]};p.setBreadcrumb([M])}addProject(){this.router.navigate(["/projects","create"])}setType(t){this.projectType$.next(t),this.router.navigate([],{relativeTo:this.route,queryParams:{type:t===f.PROJECTTYPE_OWNED?"owned":t===f.PROJECTTYPE_GRANTED?"granted":"owned"},replaceUrl:!0,queryParamsHandling:"merge",skipLocationChange:!1})}static{this.\u0275fac=function(n){return new(n||e)(T(st),T(G),T(st),T(Z),T(_e))}}static{this.\u0275cmp=N({type:e,selectors:[["cnsl-projects"]],standalone:!1,decls:31,vars:35,consts:[[1,"max-width-container"],[1,"enlarged-container"],[1,"project-title-row"],["mat-icon-button","","href","https://zitadel.com/docs/guides/manage/console/projects-overview","rel","noreferrer","target","_blank"],[1,"icon"],[1,"sub","cnsl-secondary-text","max-width-description",3,"innerHTML"],[1,"projects-controls"],[1,"project-toggle-group"],[3,"clicked","label","count","active"],[1,"fill-space"],["mat-icon-button","","data-e2e","toggle-grid",1,"grid-btn",3,"click"],[1,"show","list","view","las","la-th-list"],[1,"las","la-border-all"],[1,"sub","cnsl-secondary-text","max-width-description"],[3,"projectType$","zitadelProjectId"],[3,"emitAddProject","projectType$","zitadelProjectId"]],template:function(n,i){n&1&&(c(0,"div",0)(1,"div",1)(2,"div",2)(3,"h1"),u(4),d(5,"translate"),s(),c(6,"a",3)(7,"mat-icon",4),u(8,"info_outline"),s()()(),h(9,"p",5),d(10,"translate"),c(11,"div",6)(12,"div",7)(13,"cnsl-nav-toggle",8),d(14,"translate"),d(15,"async"),d(16,"async"),P("clicked",function(){return i.setType(i.ProjectType.PROJECTTYPE_OWNED)}),s(),c(17,"cnsl-nav-toggle",8),d(18,"translate"),d(19,"async"),d(20,"async"),P("clicked",function(){return i.setType(i.ProjectType.PROJECTTYPE_GRANTED)}),s()(),h(21,"span",9),c(22,"button",10),P("click",function(){return i.grid=!i.grid}),C(23,Ti,1,0,"i",11),C(24,ji,1,0,"i",12),s()(),c(25,"p",13),u(26),d(27,"async"),d(28,"translate"),s(),C(29,Ei,1,2,"cnsl-project-grid",14),C(30,xi,1,2,"cnsl-project-list",14),s()()),n&2&&(r(4),j(m(5,15,"DESCRIPTIONS.PROJECTS.TITLE")),r(5),_("innerHTML",m(10,17,"DESCRIPTIONS.PROJECTS.DESCRIPTION"),Ht),r(4),_("label",F(m(14,19,"DESCRIPTIONS.PROJECTS.OWNED.TITLE")))("count",m(15,21,i.mgmtService.ownedProjectsCount))("active",m(16,23,i.projectType$)===i.ProjectType.PROJECTTYPE_OWNED),r(4),_("label",F(m(18,25,"DESCRIPTIONS.PROJECTS.GRANTED.TITLE")))("count",m(19,27,i.mgmtService.grantedProjectsCount))("active",m(20,29,i.projectType$)===i.ProjectType.PROJECTTYPE_GRANTED),r(6),g(i.grid?23:-1),r(),g(i.grid?-1:24),r(2),b(" ",m(28,33,m(27,31,i.projectType$)===i.ProjectType.PROJECTTYPE_OWNED?"DESCRIPTIONS.PROJECTS.OWNED.DESCRIPTION":"DESCRIPTIONS.PROJECTS.GRANTED.DESCRIPTION")," "),r(3),g(i.grid?29:-1),r(),g(i.grid?-1:30))},dependencies:[W,q,$e,en,Xe,H,$],styles:[`
.project-title-row[_ngcontent-%COMP%] {
  display: flex;
  align-items: center;
}
.project-title-row[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {
  margin: 0;
}
.project-title-row[_ngcontent-%COMP%]   a[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%] {
  font-size: 1.2rem;
  height: 1.2rem;
  width: 1.2rem;
}
.sub[_ngcontent-%COMP%] {
  margin-bottom: 1.5rem;
  font-size: 14px;
}`]})}}return e})();var Oi=[{path:"",component:nn,data:{animation:"HomePage"}},{path:"create",loadChildren:()=>import("./chunk-4FMDHQXK.js"),canActivate:[Vt],data:{animation:"AddPage",roles:["project.create"]}},{path:"app-create",canActivate:[Vt],data:{animation:"AddPage",roles:["project.app.write"]},loadChildren:()=>import("./chunk-APQ56GQM.js")},{path:":projectid",loadChildren:()=>import("./chunk-HIDEOTDK.js")}],on=(()=>{class e{static{this.\u0275fac=function(n){return new(n||e)}}static{this.\u0275mod=Y({type:e})}static{this.\u0275inj=z({imports:[lt.forChild(Oi),lt]})}}return e})();var sr=(()=>{class e{static{this.\u0275fac=function(n){return new(n||e)}}static{this.\u0275mod=Y({type:e})}static{this.\u0275inj=z({imports:[gt,on,xt,ne,ue,be,Ne,bt,ft,Pt,ge,St,Be,ae,Ye,De,Je,Te,he,Pe,fe,ke,ee,Ge]})}}return e})();export{sr as default};
