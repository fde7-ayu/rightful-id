import{A,Ab as D,Ac as He,Ba as L,Bb as I,Bd as We,C as P,Ca as be,Dd as Ge,De as rt,Ed as Qe,Gb as ee,Ha as ye,Hc as Ke,Ia as h,Ib as Oe,Ja as ve,Jb as c,Ka as Me,L as ce,Ld as qe,Ma as Ce,Na as xe,Nd as Ze,Ng as lt,Oa as ke,Oc as Ve,Pa as Te,Qa as T,Qg as mt,Ra as N,Sa as Z,Ua as we,Vd as $e,W as O,Wa as Ee,Wd as Je,X as q,Xd as et,Y as ue,Yb as Fe,_a as w,a as R,ab as g,ac as Be,cb as f,da as de,dc as Le,e as S,ea as F,ec as Ne,fa as C,fd as je,ga as pe,ha as r,hb as H,hd as Ye,ib as s,jb as l,jd as te,je as tt,kb as u,kd as Xe,l as Q,lb as $,ld as ze,mb as De,me as nt,na as x,oa as k,pa as _e,qe as it,ra as B,rb as Ie,re as ot,s as me,sa as he,sb as Re,sc as V,sd as ne,tb as E,ua as b,ub as Se,ud as Ue,va as ge,vb as d,vc as y,ve as at,wb as J,xa as fe,xb as K,yb as Ae,zb as Pe,ze as st}from"./chunk-JJJDZPIN.js";import{a as G,b as le}from"./chunk-JDX2CRWC.js";var dt=(n,m)=>({"without-margin":n,"no-contrast-mode":m});function pt(n,m){n&1&&(s(0,"div",1)(1,"div",3),u(2,"div",4),s(3,"span"),c(4,"ESC"),l()()())}function _t(n,m){n&1&&(s(0,"div",2)(1,"div",5),u(2,"div",4),s(3,"span"),c(4,"N"),l()()())}function ht(n,m){n&1&&(s(0,"span"),c(1,"\u2318"),l())}function gt(n,m){n&1&&(s(0,"span"),c(1,"crtl"),l())}function ft(n,m){if(n&1&&(s(0,"div",1)(1,"div",5),u(2,"div",4),g(3,ht,2,0,"span")(4,gt,2,0,"span"),l(),c(5," + "),s(6,"div",5),u(7,"div",4),s(8,"span"),c(9,"BS"),l()()()),n&2){let e=d(2);h(3),f(e.isMacLike||e.isIOS?3:4)}}function bt(n,m){n&1&&(s(0,"span"),c(1,"\u2318"),l())}function yt(n,m){n&1&&(s(0,"span"),c(1,"crtl"),l())}function vt(n,m){if(n&1&&(s(0,"div",1)(1,"div",5),u(2,"div",4),g(3,bt,2,0,"span")(4,yt,2,0,"span"),l(),c(5," + "),s(6,"div",5),u(7,"div",4),s(8,"span"),c(9,"\u2193"),l()()()),n&2){let e=d(2);h(3),f(e.isMacLike||e.isIOS?3:4)}}function Mt(n,m){n&1&&(s(0,"span"),c(1,"\u2318"),l())}function Ct(n,m){n&1&&(s(0,"span"),c(1,"crtl"),l())}function xt(n,m){if(n&1&&(s(0,"div",1)(1,"div",5),u(2,"div",4),g(3,Mt,2,0,"span")(4,Ct,2,0,"span"),l(),c(5," + "),s(6,"div",5),u(7,"div",4),s(8,"span"),c(9,"\u2191"),l()()()),n&2){let e=d(2);h(3),f(e.isMacLike||e.isIOS?3:4)}}function kt(n,m){n&1&&(s(0,"div",1)(1,"div",5),u(2,"div",4),s(3,"span"),c(4,"F"),l()()())}function Tt(n,m){if(n&1&&(s(0,"div",0),g(1,pt,5,0,"div",1)(2,_t,5,0,"div",2)(3,ft,10,1,"div",1)(4,vt,10,1,"div",1)(5,xt,10,1,"div",1)(6,kt,5,0,"div",1),l()),n&2){let e,t=d();H("ngClass",Be(2,dt,t.withoutMargin,t.doNotUseContrast)),h(),f((e=t.type)===t.ActionKeysType.CLEAR?1:e===t.ActionKeysType.ADD?2:e===t.ActionKeysType.DELETE?3:e===t.ActionKeysType.DEACTIVATE?4:e===t.ActionKeysType.REACTIVATE?5:e===t.ActionKeysType.FILTER?6:-1)}}var p=(function(n){return n[n.ADD=0]="ADD",n[n.DELETE=1]="DELETE",n[n.DEACTIVATE=2]="DEACTIVATE",n[n.REACTIVATE=3]="REACTIVATE",n[n.FILTER=4]="FILTER",n[n.ORGSWITCHER=5]="ORGSWITCHER",n[n.CLEAR=6]="CLEAR",n})(p||{}),qt=(()=>{class n{handleKeyboardEvent(e){let t=e.target?.tagName;if(["input","textarea"].indexOf(t.toLowerCase())===-1)switch(this.type){case p.CLEAR:e.code==="Escape"&&(e.preventDefault(),this.actionTriggered.emit());break;case p.ORGSWITCHER:e.key==="/"&&this.actionTriggered.emit();break;case p.ADD:e.code==="KeyN"&&this.actionTriggered.emit();break;case p.DELETE:(e.ctrlKey||e.metaKey)&&e.code==="Backspace"&&this.actionTriggered.emit();break;case p.DEACTIVATE:(e.ctrlKey||e.metaKey)&&e.code==="ArrowDown"&&(e.preventDefault(),this.actionTriggered.emit());break;case p.REACTIVATE:(e.ctrlKey||e.metaKey)&&e.code==="ArrowUp"&&(e.preventDefault(),this.actionTriggered.emit());break;case p.FILTER:e.ctrlKey===!1&&e.code==="KeyF"&&this.actionTriggered.emit();break}}constructor(e){this.breakpointObserver=e,this.type=p.ADD,this.withoutMargin=!1,this.doNotUseContrast=!1,this.actionTriggered=new b,this.isHandset$=this.breakpointObserver.observe(Ye.Handset).pipe(me(t=>t.matches)),this.ActionKeysType=p}ngAfterViewInit(){window.focus(),document.activeElement&&document.activeElement.blur()}get isMacLike(){return/(Mac|iPhone|iPod|iPad)/i.test(navigator.userAgent)}get isIOS(){return/(iPhone|iPod|iPad)/i.test(navigator.userAgent)}static{this.\u0275fac=function(t){return new(t||n)(xe(je))}}static{this.\u0275cmp=T({type:n,selectors:[["cnsl-action-keys"]],hostBindings:function(t,i){t&1&&E("keydown",function(a){return i.handleKeyboardEvent(a)},ye)},inputs:{type:"type",withoutMargin:"withoutMargin",doNotUseContrast:"doNotUseContrast"},outputs:{actionTriggered:"actionTriggered"},standalone:!1,decls:2,vars:3,consts:[[1,"action-keys-wrapper",3,"ngClass"],[1,"action-keys-row"],["data-e2e","action-key-add",1,"action-keys-row"],[1,"action-key","esc"],[1,"key-overlay"],[1,"action-key"]],template:function(t,i){t&1&&(g(0,Tt,7,5,"div",0),Le(1,"async")),t&2&&f(i.type!==i.ActionKeysType.ORGSWITCHER&&Ne(1,1,i.isHandset$)===!1?0:-1)},dependencies:[He,Ke],encapsulation:2})}}return n})();var tn=(()=>{class n{static{this.\u0275fac=function(t){return new(t||n)}}static{this.\u0275mod=N({type:n})}static{this.\u0275inj=F({imports:[Ve]})}}return n})();var St=["mat-menu-item",""],At=[[["mat-icon"],["","matMenuItemIcon",""]],"*"],Pt=["mat-icon, [matMenuItemIcon]","*"];function Ot(n,m){n&1&&(_e(),s(0,"svg",2),u(1,"polygon",3),l())}var Ft=["*"];function Bt(n,m){if(n&1){let e=Ie();$(0,"div",0),Se("click",function(){x(e);let i=d();return k(i.closed.emit("click"))})("animationstart",function(i){x(e);let o=d();return k(o._onAnimationStart(i.animationName))})("animationend",function(i){x(e);let o=d();return k(o._onAnimationDone(i.animationName))})("animationcancel",function(i){x(e);let o=d();return k(o._onAnimationDone(i.animationName))}),$(1,"div",1),K(2),De()()}if(n&2){let e=d();Oe(e._classList),ee("mat-menu-panel-animations-disabled",e._animationsDisabled)("mat-menu-panel-exit-animation",e._panelAnimationState==="void")("mat-menu-panel-animating",e._isAnimating()),Re("id",e.panelId),w("aria-label",e.ariaLabel||null)("aria-labelledby",e.ariaLabelledby||null)("aria-describedby",e.ariaDescribedby||null)}}var se=new C("MAT_MENU_PANEL"),ae=(()=>{class n{_elementRef=r(L);_document=r(he);_focusMonitor=r(ne);_parentMenu=r(se,{optional:!0});_changeDetectorRef=r(V);role="menuitem";disabled=!1;disableRipple=!1;_hovered=new S;_focused=new S;_highlighted=!1;_triggersSubmenu=!1;constructor(){r(Ue).load(Ze),this._parentMenu?.addItem?.(this)}focus(e,t){this._focusMonitor&&e?this._focusMonitor.focusVia(this._getHostElement(),e,t):this._getHostElement().focus(t),this._focused.next(this)}ngAfterViewInit(){this._focusMonitor&&this._focusMonitor.monitor(this._elementRef,!1)}ngOnDestroy(){this._focusMonitor&&this._focusMonitor.stopMonitoring(this._elementRef),this._parentMenu&&this._parentMenu.removeItem&&this._parentMenu.removeItem(this),this._hovered.complete(),this._focused.complete()}_getTabIndex(){return this.disabled?"-1":"0"}_getHostElement(){return this._elementRef.nativeElement}_checkDisabled(e){this.disabled&&(e.preventDefault(),e.stopPropagation())}_handleMouseEnter(){this._hovered.next(this)}getLabel(){let e=this._elementRef.nativeElement.cloneNode(!0),t=e.querySelectorAll("mat-icon, .material-icons");for(let i=0;i<t.length;i++)t[i].remove();return e.textContent?.trim()||""}_setHighlighted(e){this._highlighted=e,this._changeDetectorRef.markForCheck()}_setTriggersSubmenu(e){this._triggersSubmenu=e,this._changeDetectorRef.markForCheck()}_hasFocus(){return this._document&&this._document.activeElement===this._getHostElement()}static \u0275fac=function(t){return new(t||n)};static \u0275cmp=T({type:n,selectors:[["","mat-menu-item",""]],hostAttrs:[1,"mat-mdc-menu-item","mat-focus-indicator"],hostVars:8,hostBindings:function(t,i){t&1&&E("click",function(a){return i._checkDisabled(a)})("mouseenter",function(){return i._handleMouseEnter()}),t&2&&(w("role",i.role)("tabindex",i._getTabIndex())("aria-disabled",i.disabled)("disabled",i.disabled||null),ee("mat-mdc-menu-item-highlighted",i._highlighted)("mat-mdc-menu-item-submenu-trigger",i._triggersSubmenu))},inputs:{role:"role",disabled:[2,"disabled","disabled",y],disableRipple:[2,"disableRipple","disableRipple",y]},exportAs:["matMenuItem"],attrs:St,ngContentSelectors:Pt,decls:5,vars:3,consts:[[1,"mat-mdc-menu-item-text"],["matRipple","",1,"mat-mdc-menu-ripple",3,"matRippleDisabled","matRippleTrigger"],["viewBox","0 0 5 10","focusable","false","aria-hidden","true",1,"mat-mdc-menu-submenu-icon"],["points","0,0 5,5 0,10"]],template:function(t,i){t&1&&(J(At),K(0),s(1,"span",0),K(2,1),l(),u(3,"div",1),g(4,Ot,2,0,":svg:svg",2)),t&2&&(h(3),H("matRippleDisabled",i.disableRipple||i.disabled)("matRippleTrigger",i._getHostElement()),h(),f(i._triggersSubmenu?4:-1))},dependencies:[qe],encapsulation:2,changeDetection:0})}return n})();var Lt=new C("MatMenuContent");var Nt=new C("mat-menu-default-options",{providedIn:"root",factory:()=>({overlapTrigger:!1,xPosition:"after",yPosition:"below",backdropClass:"cdk-overlay-transparent-backdrop"})}),oe="_mat-menu-enter",j="_mat-menu-exit",Y=(()=>{class n{_elementRef=r(L);_changeDetectorRef=r(V);_injector=r(B);_keyManager;_xPosition;_yPosition;_firstItemFocusRef;_exitFallbackTimeout;_animationsDisabled=te();_allItems;_directDescendantItems=new be;_classList={};_panelAnimationState="void";_animationDone=new S;_isAnimating=fe(!1);parentMenu;direction;overlayPanelClass;backdropClass;ariaLabel;ariaLabelledby;ariaDescribedby;get xPosition(){return this._xPosition}set xPosition(e){this._xPosition=e,this.setPositionClasses()}get yPosition(){return this._yPosition}set yPosition(e){this._yPosition=e,this.setPositionClasses()}templateRef;items;lazyContent;overlapTrigger=!1;hasBackdrop;set panelClass(e){let t=this._previousPanelClass,i=G({},this._classList);t&&t.length&&t.split(" ").forEach(o=>{i[o]=!1}),this._previousPanelClass=e,e&&e.length&&(e.split(" ").forEach(o=>{i[o]=!0}),this._elementRef.nativeElement.className=""),this._classList=i}_previousPanelClass;get classList(){return this.panelClass}set classList(e){this.panelClass=e}closed=new b;close=this.closed;panelId=r(Qe).getId("mat-menu-panel-");constructor(){let e=r(Nt);this.overlayPanelClass=e.overlayPanelClass||"",this._xPosition=e.xPosition,this._yPosition=e.yPosition,this.backdropClass=e.backdropClass,this.overlapTrigger=e.overlapTrigger,this.hasBackdrop=e.hasBackdrop}ngOnInit(){this.setPositionClasses()}ngAfterContentInit(){this._updateDirectDescendants(),this._keyManager=new Ge(this._directDescendantItems).withWrap().withTypeAhead().withHomeAndEnd(),this._keyManager.tabOut.subscribe(()=>this.closed.emit("tab")),this._directDescendantItems.changes.pipe(O(this._directDescendantItems),q(e=>A(...e.map(t=>t._focused)))).subscribe(e=>this._keyManager.updateActiveItem(e)),this._directDescendantItems.changes.subscribe(e=>{let t=this._keyManager;if(this._panelAnimationState==="enter"&&t.activeItem?._hasFocus()){let i=e.toArray(),o=Math.max(0,Math.min(i.length-1,t.activeItemIndex||0));i[o]&&!i[o].disabled?t.setActiveItem(o):t.setNextItemActive()}})}ngOnDestroy(){this._keyManager?.destroy(),this._directDescendantItems.destroy(),this.closed.complete(),this._firstItemFocusRef?.destroy(),clearTimeout(this._exitFallbackTimeout)}_hovered(){return this._directDescendantItems.changes.pipe(O(this._directDescendantItems),q(t=>A(...t.map(i=>i._hovered))))}addItem(e){}removeItem(e){}_handleKeydown(e){let t=e.keyCode,i=this._keyManager;switch(t){case 27:We(e)||(e.preventDefault(),this.closed.emit("keydown"));break;case 37:this.parentMenu&&this.direction==="ltr"&&this.closed.emit("keydown");break;case 39:this.parentMenu&&this.direction==="rtl"&&this.closed.emit("keydown");break;default:(t===38||t===40)&&i.setFocusOrigin("keyboard"),i.onKeydown(e);return}}focusFirstItem(e="program"){this._firstItemFocusRef?.destroy(),this._firstItemFocusRef=ve(()=>{let t=this._resolvePanel();if(!t||!t.contains(document.activeElement)){let i=this._keyManager;i.setFocusOrigin(e).setFirstItemActive(),!i.activeItem&&t&&t.focus()}},{injector:this._injector})}resetActiveItem(){this._keyManager.setActiveItem(-1)}setElevation(e){}setPositionClasses(e=this.xPosition,t=this.yPosition){this._classList=le(G({},this._classList),{"mat-menu-before":e==="before","mat-menu-after":e==="after","mat-menu-above":t==="above","mat-menu-below":t==="below"}),this._changeDetectorRef.markForCheck()}_onAnimationDone(e){let t=e===j;(t||e===oe)&&(t&&(clearTimeout(this._exitFallbackTimeout),this._exitFallbackTimeout=void 0),this._animationDone.next(t?"void":"enter"),this._isAnimating.set(!1))}_onAnimationStart(e){(e===oe||e===j)&&this._isAnimating.set(!0)}_setIsOpen(e){if(this._panelAnimationState=e?"enter":"void",e){if(this._keyManager.activeItemIndex===0){let t=this._resolvePanel();t&&(t.scrollTop=0)}}else this._animationsDisabled||(this._exitFallbackTimeout=setTimeout(()=>this._onAnimationDone(j),200));this._animationsDisabled&&setTimeout(()=>{this._onAnimationDone(e?oe:j)}),this._changeDetectorRef.markForCheck()}_updateDirectDescendants(){this._allItems.changes.pipe(O(this._allItems)).subscribe(e=>{this._directDescendantItems.reset(e.filter(t=>t._parentMenu===this)),this._directDescendantItems.notifyOnChanges()})}_resolvePanel(){let e=null;return this._directDescendantItems.length&&(e=this._directDescendantItems.first._getHostElement().closest('[role="menu"]')),e}static \u0275fac=function(t){return new(t||n)};static \u0275cmp=T({type:n,selectors:[["mat-menu"]],contentQueries:function(t,i,o){if(t&1&&Ae(o,Lt,5)(o,ae,5)(o,ae,4),t&2){let a;D(a=I())&&(i.lazyContent=a.first),D(a=I())&&(i._allItems=a),D(a=I())&&(i.items=a)}},viewQuery:function(t,i){if(t&1&&Pe(Me,5),t&2){let o;D(o=I())&&(i.templateRef=o.first)}},hostVars:3,hostBindings:function(t,i){t&2&&w("aria-label",null)("aria-labelledby",null)("aria-describedby",null)},inputs:{backdropClass:"backdropClass",ariaLabel:[0,"aria-label","ariaLabel"],ariaLabelledby:[0,"aria-labelledby","ariaLabelledby"],ariaDescribedby:[0,"aria-describedby","ariaDescribedby"],xPosition:"xPosition",yPosition:"yPosition",overlapTrigger:[2,"overlapTrigger","overlapTrigger",y],hasBackdrop:[2,"hasBackdrop","hasBackdrop",e=>e==null?null:y(e)],panelClass:[0,"class","panelClass"],classList:"classList"},outputs:{closed:"closed",close:"close"},exportAs:["matMenu"],features:[Fe([{provide:se,useExisting:n}])],ngContentSelectors:Ft,decls:1,vars:0,consts:[["tabindex","-1","role","menu",1,"mat-mdc-menu-panel",3,"click","animationstart","animationend","animationcancel","id"],[1,"mat-mdc-menu-content"]],template:function(t,i){t&1&&(J(),Ee(0,Bt,3,12,"ng-template"))},styles:[`mat-menu {
  display: none;
}

.mat-mdc-menu-content {
  margin: 0;
  padding: 8px 0;
  outline: 0;
}
.mat-mdc-menu-content,
.mat-mdc-menu-content .mat-mdc-menu-item .mat-mdc-menu-item-text {
  -moz-osx-font-smoothing: grayscale;
  -webkit-font-smoothing: antialiased;
  flex: 1;
  white-space: normal;
  font-family: var(--mat-menu-item-label-text-font, var(--mat-sys-label-large-font));
  line-height: var(--mat-menu-item-label-text-line-height, var(--mat-sys-label-large-line-height));
  font-size: var(--mat-menu-item-label-text-size, var(--mat-sys-label-large-size));
  letter-spacing: var(--mat-menu-item-label-text-tracking, var(--mat-sys-label-large-tracking));
  font-weight: var(--mat-menu-item-label-text-weight, var(--mat-sys-label-large-weight));
}

@keyframes _mat-menu-enter {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes _mat-menu-exit {
  from {
    opacity: 1;
  }
  to {
    opacity: 0;
  }
}
.mat-mdc-menu-panel {
  min-width: 112px;
  max-width: 280px;
  overflow: auto;
  box-sizing: border-box;
  outline: 0;
  animation: _mat-menu-enter 120ms cubic-bezier(0, 0, 0.2, 1);
  border-radius: var(--mat-menu-container-shape, var(--mat-sys-corner-extra-small));
  background-color: var(--mat-menu-container-color, var(--mat-sys-surface-container));
  box-shadow: var(--mat-menu-container-elevation-shadow, 0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14), 0px 1px 5px 0px rgba(0, 0, 0, 0.12));
  will-change: transform, opacity;
}
.mat-mdc-menu-panel.mat-menu-panel-exit-animation {
  animation: _mat-menu-exit 100ms 25ms linear forwards;
}
.mat-mdc-menu-panel.mat-menu-panel-animations-disabled {
  animation: none;
}
.mat-mdc-menu-panel.mat-menu-panel-animating {
  pointer-events: none;
}
.mat-mdc-menu-panel.mat-menu-panel-animating:has(.mat-mdc-menu-content:empty) {
  display: none;
}
@media (forced-colors: active) {
  .mat-mdc-menu-panel {
    outline: solid 1px;
  }
}
.mat-mdc-menu-panel .mat-divider {
  border-top-color: var(--mat-menu-divider-color, var(--mat-sys-surface-variant));
  margin-bottom: var(--mat-menu-divider-bottom-spacing, 8px);
  margin-top: var(--mat-menu-divider-top-spacing, 8px);
}

.mat-mdc-menu-item {
  display: flex;
  position: relative;
  align-items: center;
  justify-content: flex-start;
  overflow: hidden;
  padding: 0;
  cursor: pointer;
  width: 100%;
  text-align: left;
  box-sizing: border-box;
  color: inherit;
  font-size: inherit;
  background: none;
  text-decoration: none;
  margin: 0;
  min-height: 48px;
  padding-left: var(--mat-menu-item-leading-spacing, 12px);
  padding-right: var(--mat-menu-item-trailing-spacing, 12px);
  -webkit-user-select: none;
  user-select: none;
  cursor: pointer;
  outline: none;
  border: none;
  -webkit-tap-highlight-color: transparent;
}
.mat-mdc-menu-item::-moz-focus-inner {
  border: 0;
}
[dir=rtl] .mat-mdc-menu-item {
  padding-left: var(--mat-menu-item-trailing-spacing, 12px);
  padding-right: var(--mat-menu-item-leading-spacing, 12px);
}
.mat-mdc-menu-item:has(.material-icons, mat-icon, [matButtonIcon]) {
  padding-left: var(--mat-menu-item-with-icon-leading-spacing, 12px);
  padding-right: var(--mat-menu-item-with-icon-trailing-spacing, 12px);
}
[dir=rtl] .mat-mdc-menu-item:has(.material-icons, mat-icon, [matButtonIcon]) {
  padding-left: var(--mat-menu-item-with-icon-trailing-spacing, 12px);
  padding-right: var(--mat-menu-item-with-icon-leading-spacing, 12px);
}
.mat-mdc-menu-item, .mat-mdc-menu-item:visited, .mat-mdc-menu-item:link {
  color: var(--mat-menu-item-label-text-color, var(--mat-sys-on-surface));
}
.mat-mdc-menu-item .mat-icon-no-color,
.mat-mdc-menu-item .mat-mdc-menu-submenu-icon {
  color: var(--mat-menu-item-icon-color, var(--mat-sys-on-surface-variant));
}
.mat-mdc-menu-item[disabled] {
  cursor: default;
  opacity: 0.38;
}
.mat-mdc-menu-item[disabled]::after {
  display: block;
  position: absolute;
  content: "";
  top: 0;
  left: 0;
  bottom: 0;
  right: 0;
}
.mat-mdc-menu-item:focus {
  outline: 0;
}
.mat-mdc-menu-item .mat-icon {
  flex-shrink: 0;
  margin-right: var(--mat-menu-item-spacing, 12px);
  height: var(--mat-menu-item-icon-size, 24px);
  width: var(--mat-menu-item-icon-size, 24px);
}
[dir=rtl] .mat-mdc-menu-item {
  text-align: right;
}
[dir=rtl] .mat-mdc-menu-item .mat-icon {
  margin-right: 0;
  margin-left: var(--mat-menu-item-spacing, 12px);
}
.mat-mdc-menu-item:not([disabled]):hover {
  background-color: var(--mat-menu-item-hover-state-layer-color, color-mix(in srgb, var(--mat-sys-on-surface) calc(var(--mat-sys-hover-state-layer-opacity) * 100%), transparent));
}
.mat-mdc-menu-item:not([disabled]).cdk-program-focused, .mat-mdc-menu-item:not([disabled]).cdk-keyboard-focused, .mat-mdc-menu-item:not([disabled]).mat-mdc-menu-item-highlighted {
  background-color: var(--mat-menu-item-focus-state-layer-color, color-mix(in srgb, var(--mat-sys-on-surface) calc(var(--mat-sys-focus-state-layer-opacity) * 100%), transparent));
}
@media (forced-colors: active) {
  .mat-mdc-menu-item {
    margin-top: 1px;
  }
}

.mat-mdc-menu-submenu-icon {
  width: var(--mat-menu-item-icon-size, 24px);
  height: 10px;
  fill: currentColor;
  padding-left: var(--mat-menu-item-spacing, 12px);
}
[dir=rtl] .mat-mdc-menu-submenu-icon {
  padding-right: var(--mat-menu-item-spacing, 12px);
  padding-left: 0;
}
[dir=rtl] .mat-mdc-menu-submenu-icon polygon {
  transform: scaleX(-1);
  transform-origin: center;
}
@media (forced-colors: active) {
  .mat-mdc-menu-submenu-icon {
    fill: CanvasText;
  }
}

.mat-mdc-menu-item .mat-mdc-menu-ripple {
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  position: absolute;
  pointer-events: none;
}
`],encapsulation:2,changeDetection:0})}return n})(),Ht=new C("mat-menu-scroll-strategy",{providedIn:"root",factory:()=>{let n=r(B);return()=>it(n)}});var v=new WeakMap,Kt=(()=>{class n{_canHaveBackdrop;_element=r(L);_viewContainerRef=r(Te);_menuItemInstance=r(ae,{optional:!0,self:!0});_dir=r($e,{optional:!0});_focusMonitor=r(ne);_ngZone=r(ge);_injector=r(B);_scrollStrategy=r(Ht);_changeDetectorRef=r(V);_animationsDisabled=te();_portal;_overlayRef=null;_menuOpen=!1;_closingActionsSubscription=R.EMPTY;_menuCloseSubscription=R.EMPTY;_pendingRemoval;_parentMaterialMenu;_parentInnerPadding;_openedBy=void 0;get _menu(){return this._menuInternal}set _menu(e){e!==this._menuInternal&&(this._menuInternal=e,this._menuCloseSubscription.unsubscribe(),e&&(this._parentMaterialMenu,this._menuCloseSubscription=e.close.subscribe(t=>{this._destroyMenu(t),(t==="click"||t==="tab")&&this._parentMaterialMenu&&this._parentMaterialMenu.closed.emit(t)})),this._menuItemInstance?._setTriggersSubmenu(this._triggersSubmenu()))}_menuInternal=null;constructor(e){this._canHaveBackdrop=e;let t=r(se,{optional:!0});this._parentMaterialMenu=t instanceof Y?t:void 0}ngOnDestroy(){this._menu&&this._ownsMenu(this._menu)&&v.delete(this._menu),this._pendingRemoval?.unsubscribe(),this._menuCloseSubscription.unsubscribe(),this._closingActionsSubscription.unsubscribe(),this._overlayRef&&(this._overlayRef.dispose(),this._overlayRef=null)}get menuOpen(){return this._menuOpen}get dir(){return this._dir&&this._dir.value==="rtl"?"rtl":"ltr"}_triggersSubmenu(){return!!(this._menuItemInstance&&this._parentMaterialMenu&&this._menu)}_closeMenu(){this._menu?.close.emit()}_openMenu(e){if(this._triggerIsAriaDisabled())return;let t=this._menu;if(this._menuOpen||!t)return;this._pendingRemoval?.unsubscribe();let i=v.get(t);v.set(t,this),i&&i!==this&&i._closeMenu();let o=this._createOverlay(t),a=o.getConfig(),_=a.positionStrategy;this._setPosition(t,_),this._canHaveBackdrop?a.hasBackdrop=t.hasBackdrop==null?!this._triggersSubmenu():t.hasBackdrop:a.hasBackdrop=t.hasBackdrop??!1,o.hasAttached()||(o.attach(this._getPortal(t)),t.lazyContent?.attach(this.menuData)),this._closingActionsSubscription=this._menuClosingActions().subscribe(()=>this._closeMenu()),t.parentMenu=this._triggersSubmenu()?this._parentMaterialMenu:void 0,t.direction=this.dir,e&&t.focusFirstItem(this._openedBy||"program"),this._setIsMenuOpen(!0),t instanceof Y&&(t._setIsOpen(!0),t._directDescendantItems.changes.pipe(ue(t.close)).subscribe(()=>{_.withLockedPosition(!1).reapplyLastPosition(),_.withLockedPosition(!0)}))}focus(e,t){this._focusMonitor&&e?this._focusMonitor.focusVia(this._element,e,t):this._element.nativeElement.focus(t)}_destroyMenu(e){let t=this._overlayRef,i=this._menu;!t||!this.menuOpen||(this._closingActionsSubscription.unsubscribe(),this._pendingRemoval?.unsubscribe(),i instanceof Y&&this._ownsMenu(i)?(this._pendingRemoval=i._animationDone.pipe(ce(1)).subscribe(()=>{t.detach(),v.has(i)||i.lazyContent?.detach()}),i._setIsOpen(!1)):(t.detach(),i?.lazyContent?.detach()),i&&this._ownsMenu(i)&&v.delete(i),this.restoreFocus&&(e==="keydown"||!this._openedBy||!this._triggersSubmenu())&&this.focus(this._openedBy),this._openedBy=void 0,this._setIsMenuOpen(!1))}_setIsMenuOpen(e){e!==this._menuOpen&&(this._menuOpen=e,this._menuOpen?this.menuOpened.emit():this.menuClosed.emit(),this._triggersSubmenu()&&this._menuItemInstance._setHighlighted(e),this._changeDetectorRef.markForCheck())}_createOverlay(e){if(!this._overlayRef){let t=this._getOverlayConfig(e);this._subscribeToPositions(e,t.positionStrategy),this._overlayRef=st(this._injector,t),this._overlayRef.keydownEvents().subscribe(i=>{this._menu instanceof Y&&this._menu._handleKeydown(i)})}return this._overlayRef}_getOverlayConfig(e){return new ot({positionStrategy:at(this._injector,this._getOverlayOrigin()).withLockedPosition().withGrowAfterOpen().withTransformOriginOn(".mat-menu-panel, .mat-mdc-menu-panel"),backdropClass:e.backdropClass||"cdk-overlay-transparent-backdrop",panelClass:e.overlayPanelClass,scrollStrategy:this._scrollStrategy(),direction:this._dir||"ltr",disableAnimations:this._animationsDisabled})}_subscribeToPositions(e,t){e.setPositionClasses&&t.positionChanges.subscribe(i=>{this._ngZone.run(()=>{let o=i.connectionPair.overlayX==="start"?"after":"before",a=i.connectionPair.overlayY==="top"?"below":"above";e.setPositionClasses(o,a)})})}_setPosition(e,t){let[i,o]=e.xPosition==="before"?["end","start"]:["start","end"],[a,_]=e.yPosition==="above"?["bottom","top"]:["top","bottom"],[X,z]=[a,_],[U,W]=[i,o],M=0;if(this._triggersSubmenu()){if(W=i=e.xPosition==="before"?"start":"end",o=U=i==="end"?"start":"end",this._parentMaterialMenu){if(this._parentInnerPadding==null){let re=this._parentMaterialMenu.items.first;this._parentInnerPadding=re?re._getHostElement().offsetTop:0}M=a==="bottom"?this._parentInnerPadding:-this._parentInnerPadding}}else e.overlapTrigger||(X=a==="top"?"bottom":"top",z=_==="top"?"bottom":"top");t.withPositions([{originX:i,originY:X,overlayX:U,overlayY:a,offsetY:M},{originX:o,originY:X,overlayX:W,overlayY:a,offsetY:M},{originX:i,originY:z,overlayX:U,overlayY:_,offsetY:-M},{originX:o,originY:z,overlayX:W,overlayY:_,offsetY:-M}])}_menuClosingActions(){let e=this._getOutsideClickStream(this._overlayRef),t=this._overlayRef.detachments(),i=this._parentMaterialMenu?this._parentMaterialMenu.closed:Q(),o=this._parentMaterialMenu?this._parentMaterialMenu._hovered().pipe(P(a=>this._menuOpen&&a!==this._menuItemInstance)):Q();return A(e,i,o,t)}_getPortal(e){return(!this._portal||this._portal.templateRef!==e.templateRef)&&(this._portal=new nt(e.templateRef,this._viewContainerRef)),this._portal}_ownsMenu(e){return v.get(e)===this}_triggerIsAriaDisabled(){return y(this._element.nativeElement.getAttribute("aria-disabled"))}static \u0275fac=function(t){ke()};static \u0275dir=Z({type:n})}return n})(),Pn=(()=>{class n extends Kt{_cleanupTouchstart;_hoverSubscription=R.EMPTY;get _deprecatedMatMenuTriggerFor(){return this.menu}set _deprecatedMatMenuTriggerFor(e){this.menu=e}get menu(){return this._menu}set menu(e){this._menu=e}menuData;restoreFocus=!0;menuOpened=new b;onMenuOpen=this.menuOpened;menuClosed=new b;onMenuClose=this.menuClosed;constructor(){super(!0);let e=r(Ce);this._cleanupTouchstart=e.listen(this._element.nativeElement,"touchstart",t=>{ze(t)||(this._openedBy="touch")},{passive:!0})}triggersSubmenu(){return super._triggersSubmenu()}toggleMenu(){return this.menuOpen?this.closeMenu():this.openMenu()}openMenu(){this._openMenu(!0)}closeMenu(){this._closeMenu()}updatePosition(){this._overlayRef?.updatePosition()}ngAfterContentInit(){this._handleHover()}ngOnDestroy(){super.ngOnDestroy(),this._cleanupTouchstart(),this._hoverSubscription.unsubscribe()}_getOverlayOrigin(){return this._element}_getOutsideClickStream(e){return e.backdropClick()}_handleMousedown(e){Xe(e)||(this._openedBy=e.button===0?"mouse":void 0,this.triggersSubmenu()&&e.preventDefault())}_handleKeydown(e){let t=e.keyCode;(t===13||t===32)&&(this._openedBy="keyboard"),this.triggersSubmenu()&&(t===39&&this.dir==="ltr"||t===37&&this.dir==="rtl")&&(this._openedBy="keyboard",this.openMenu())}_handleClick(e){this.triggersSubmenu()?(e.stopPropagation(),this.openMenu()):this.toggleMenu()}_handleHover(){this.triggersSubmenu()&&this._parentMaterialMenu&&(this._hoverSubscription=this._parentMaterialMenu._hovered().subscribe(e=>{e===this._menuItemInstance&&!e.disabled&&this._parentMaterialMenu?._panelAnimationState!=="void"&&(this._openedBy="mouse",this._openMenu(!1))}))}static \u0275fac=function(t){return new(t||n)};static \u0275dir=Z({type:n,selectors:[["","mat-menu-trigger-for",""],["","matMenuTriggerFor",""]],hostAttrs:[1,"mat-mdc-menu-trigger"],hostVars:3,hostBindings:function(t,i){t&1&&E("click",function(a){return i._handleClick(a)})("mousedown",function(a){return i._handleMousedown(a)})("keydown",function(a){return i._handleKeydown(a)}),t&2&&w("aria-haspopup",i.menu?"menu":null)("aria-expanded",i.menuOpen)("aria-controls",i.menuOpen?i.menu==null?null:i.menu.panelId:null)},inputs:{_deprecatedMatMenuTriggerFor:[0,"mat-menu-trigger-for","_deprecatedMatMenuTriggerFor"],menu:[0,"matMenuTriggerFor","menu"],menuData:[0,"matMenuTriggerData","menuData"],restoreFocus:[0,"matMenuTriggerRestoreFocus","restoreFocus"]},outputs:{menuOpened:"menuOpened",onMenuOpen:"onMenuOpen",menuClosed:"menuClosed",onMenuClose:"onMenuClose"},exportAs:["matMenuTrigger"],features:[we]})}return n})();var On=(()=>{class n{static \u0275fac=function(t){return new(t||n)};static \u0275mod=N({type:n});static \u0275inj=F({imports:[et,rt,Je,tt]})}return n})();var Kn=(()=>{class n{constructor(e){this.fifo=["",""],e.events.pipe(P(t=>t instanceof lt)).subscribe(t=>{this.moveInto(t.url)})}get previousUrls(){return this.fifo}moveInto(e){this.fifo[1]=this.fifo[0],this.fifo[0]=e}static{this.\u0275fac=function(t){return new(t||n)(pe(mt))}}static{this.\u0275prov=de({token:n,factory:n.\u0275fac,providedIn:"root"})}}return n})();export{p as a,qt as b,tn as c,Kn as d,ae as e,Y as f,Pn as g,On as h};
