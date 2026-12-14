import{s as Fn,a as It,d as Nt,f as Dt,c as yt,M as no,o as Po,b as Un,e as In,U as oo,S as ss,g as is,h as as,i as rs,j as ls}from"./solarMath-DO8x_J-s.js";import{C as cs,V as P,M as Pt,T as Ct,Q as ht,S as so,a as re,R as us,P as ds,b as pe,c as hs,d as Nn,e as Ro,L as ms,f as jt,F as Lo,g as We,h as fe,i as nt,j as Le,k as ps,l as fs,D as Fo,m as ut,I as Io,n as gs,O as Gn,o as Hn,p as vs,B as it,q as xs,r as No,N as ys,s as Ss,t as ws,u as bt,v as dn,w as je,x as Ts,y as Oo,z as Vn,A as Tn,E as zo,G as ye,H as Rt,J as Ae,K as Ms,U as mt,W as bs,X as U,Y as _s,Z as jn,_ as Es,$ as Wn,a0 as Me,a1 as ko,a2 as Bo,a3 as As,a4 as Cs,a5 as Ds,a6 as Ps,a7 as Uo,a8 as Rs,a9 as io,aa as ao,ab as ro,ac as lo,ad as On,ae as Ls,af as Fs,ag as Is,ah as Ns,ai as Re,aj as Yt,ak as tt,al as Ee,am as Os,an as $e,ao as Mn,ap as Jt,aq as co,ar as Tt,as as ot,at as Go,au as Ho,av as zs,aw as en,ax as tn,ay as uo,az as ho,aA as ks,aB as Bs,aC as Us,aD as Gs,aE as Hs,aF as Vs,aG as Xt,aH as js,aI as Ws,aJ as Ks,aK as Ys,aL as Xs,aM as Vo,aN as qs,aO as $s,aP as Zs,aQ as pt,aR as un,aS as Ot,aT as jo,aU as Wo,aV as Qs,aW as St,aX as hn,aY as mn,aZ as Js,a_ as ei,a$ as ti,b0 as ni,b1 as oi,b2 as mo,b3 as si,b4 as ii,b5 as ai,b6 as po,b7 as ri,b8 as li}from"./three-COioG7m_.js";import{C as pn,B as ci,a as ui,b as di,L as Ko,p as Yo,c as hi,d as mi,P as pi,i as fi}from"./chart-BWLGSx8i.js";const fo={type:"change"},Kn={type:"start"},Xo={type:"end"},nn=new us,go=new ds,gi=Math.cos(70*pe.DEG2RAD),we=new P,Ie=2*Math.PI,le={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},bn=1e-6;class vi extends cs{constructor(e,t=null){super(e,t),this.state=le.NONE,this.enabled=!0,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Pt.ROTATE,MIDDLE:Pt.DOLLY,RIGHT:Pt.PAN},this.touches={ONE:Ct.ROTATE,TWO:Ct.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new ht,this._lastTargetPosition=new P,this._quat=new ht().setFromUnitVectors(e.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new so,this._sphericalDelta=new so,this._scale=1,this._panOffset=new P,this._rotateStart=new re,this._rotateEnd=new re,this._rotateDelta=new re,this._panStart=new re,this._panEnd=new re,this._panDelta=new re,this._dollyStart=new re,this._dollyEnd=new re,this._dollyDelta=new re,this._dollyDirection=new P,this._mouse=new re,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=yi.bind(this),this._onPointerDown=xi.bind(this),this._onPointerUp=Si.bind(this),this._onContextMenu=Ai.bind(this),this._onMouseWheel=Mi.bind(this),this._onKeyDown=bi.bind(this),this._onTouchStart=_i.bind(this),this._onTouchMove=Ei.bind(this),this._onMouseDown=wi.bind(this),this._onMouseMove=Ti.bind(this),this._interceptControlDown=Ci.bind(this),this._interceptControlUp=Di.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(fo),this.update(),this.state=le.NONE}update(e=null){const t=this.object.position;we.copy(t).sub(this.target),we.applyQuaternion(this._quat),this._spherical.setFromVector3(we),this.autoRotate&&this.state===le.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let o=this.minAzimuthAngle,n=this.maxAzimuthAngle;isFinite(o)&&isFinite(n)&&(o<-Math.PI?o+=Ie:o>Math.PI&&(o-=Ie),n<-Math.PI?n+=Ie:n>Math.PI&&(n-=Ie),o<=n?this._spherical.theta=Math.max(o,Math.min(n,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(o+n)/2?Math.max(o,this._spherical.theta):Math.min(n,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let s=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{const i=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),s=i!=this._spherical.radius}if(we.setFromSpherical(this._spherical),we.applyQuaternion(this._quatInverse),t.copy(this.target).add(we),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let i=null;if(this.object.isPerspectiveCamera){const r=we.length();i=this._clampDistance(r*this._scale);const c=r-i;this.object.position.addScaledVector(this._dollyDirection,c),this.object.updateMatrixWorld(),s=!!c}else if(this.object.isOrthographicCamera){const r=new P(this._mouse.x,this._mouse.y,0);r.unproject(this.object);const c=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),s=c!==this.object.zoom;const u=new P(this._mouse.x,this._mouse.y,0);u.unproject(this.object),this.object.position.sub(u).add(r),this.object.updateMatrixWorld(),i=we.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;i!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(i).add(this.object.position):(nn.origin.copy(this.object.position),nn.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(nn.direction))<gi?this.object.lookAt(this.target):(go.setFromNormalAndCoplanarPoint(this.object.up,this.target),nn.intersectPlane(go,this.target))))}else if(this.object.isOrthographicCamera){const i=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),i!==this.object.zoom&&(this.object.updateProjectionMatrix(),s=!0)}return this._scale=1,this._performCursorZoom=!1,s||this._lastPosition.distanceToSquared(this.object.position)>bn||8*(1-this._lastQuaternion.dot(this.object.quaternion))>bn||this._lastTargetPosition.distanceToSquared(this.target)>bn?(this.dispatchEvent(fo),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ie/60*this.autoRotateSpeed*e:Ie/60/60*this.autoRotateSpeed}_getZoomScale(e){const t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){we.setFromMatrixColumn(t,0),we.multiplyScalar(-e),this._panOffset.add(we)}_panUp(e,t){this.screenSpacePanning===!0?we.setFromMatrixColumn(t,1):(we.setFromMatrixColumn(t,0),we.crossVectors(this.object.up,we)),we.multiplyScalar(e),this._panOffset.add(we)}_pan(e,t){const o=this.domElement;if(this.object.isPerspectiveCamera){const n=this.object.position;we.copy(n).sub(this.target);let s=we.length();s*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*s/o.clientHeight,this.object.matrix),this._panUp(2*t*s/o.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/o.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/o.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;const o=this.domElement.getBoundingClientRect(),n=e-o.left,s=t-o.top,i=o.width,r=o.height;this._mouse.x=n/i*2-1,this._mouse.y=-(s/r)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(Ie*this._rotateDelta.x/t.clientHeight),this._rotateUp(Ie*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Ie*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Ie*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Ie*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Ie*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),o=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._rotateStart.set(o,n)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),o=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._panStart.set(o,n)}}_handleTouchStartDolly(e){const t=this._getSecondPointerPosition(e),o=e.pageX-t.x,n=e.pageY-t.y,s=Math.sqrt(o*o+n*n);this._dollyStart.set(0,s)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{const o=this._getSecondPointerPosition(e),n=.5*(e.pageX+o.x),s=.5*(e.pageY+o.y);this._rotateEnd.set(n,s)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);const t=this.domElement;this._rotateLeft(Ie*this._rotateDelta.x/t.clientHeight),this._rotateUp(Ie*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{const t=this._getSecondPointerPosition(e),o=.5*(e.pageX+t.x),n=.5*(e.pageY+t.y);this._panEnd.set(o,n)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){const t=this._getSecondPointerPosition(e),o=e.pageX-t.x,n=e.pageY-t.y,s=Math.sqrt(o*o+n*n);this._dollyEnd.set(0,s),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);const i=(e.pageX+t.x)*.5,r=(e.pageY+t.y)*.5;this._updateZoomParameters(i,r)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new re,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){const t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){const t=e.deltaMode,o={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:o.deltaY*=16;break;case 2:o.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(o.deltaY*=10),o}}function xi(a){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(a.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(a)&&(this._addPointer(a),a.pointerType==="touch"?this._onTouchStart(a):this._onMouseDown(a)))}function yi(a){this.enabled!==!1&&(a.pointerType==="touch"?this._onTouchMove(a):this._onMouseMove(a))}function Si(a){switch(this._removePointer(a),this._pointers.length){case 0:this.domElement.releasePointerCapture(a.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Xo),this.state=le.NONE;break;case 1:const e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function wi(a){let e;switch(a.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Pt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(a),this.state=le.DOLLY;break;case Pt.ROTATE:if(a.ctrlKey||a.metaKey||a.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(a),this.state=le.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(a),this.state=le.ROTATE}break;case Pt.PAN:if(a.ctrlKey||a.metaKey||a.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(a),this.state=le.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(a),this.state=le.PAN}break;default:this.state=le.NONE}this.state!==le.NONE&&this.dispatchEvent(Kn)}function Ti(a){switch(this.state){case le.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(a);break;case le.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(a);break;case le.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(a);break}}function Mi(a){this.enabled===!1||this.enableZoom===!1||this.state!==le.NONE||(a.preventDefault(),this.dispatchEvent(Kn),this._handleMouseWheel(this._customWheelEvent(a)),this.dispatchEvent(Xo))}function bi(a){this.enabled!==!1&&this._handleKeyDown(a)}function _i(a){switch(this._trackPointer(a),this._pointers.length){case 1:switch(this.touches.ONE){case Ct.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(a),this.state=le.TOUCH_ROTATE;break;case Ct.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(a),this.state=le.TOUCH_PAN;break;default:this.state=le.NONE}break;case 2:switch(this.touches.TWO){case Ct.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(a),this.state=le.TOUCH_DOLLY_PAN;break;case Ct.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(a),this.state=le.TOUCH_DOLLY_ROTATE;break;default:this.state=le.NONE}break;default:this.state=le.NONE}this.state!==le.NONE&&this.dispatchEvent(Kn)}function Ei(a){switch(this._trackPointer(a),this.state){case le.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(a),this.update();break;case le.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(a),this.update();break;case le.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(a),this.update();break;case le.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(a),this.update();break;default:this.state=le.NONE}}function Ai(a){this.enabled!==!1&&a.preventDefault()}function Ci(a){a.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Di(a){a.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function vo(a,e){if(e===hs)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),a;if(e===Nn||e===Ro){let t=a.getIndex();if(t===null){const i=[],r=a.getAttribute("position");if(r!==void 0){for(let c=0;c<r.count;c++)i.push(c);a.setIndex(i),t=a.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),a}const o=t.count-2,n=[];if(e===Nn)for(let i=1;i<=o;i++)n.push(t.getX(0)),n.push(t.getX(i)),n.push(t.getX(i+1));else for(let i=0;i<o;i++)i%2===0?(n.push(t.getX(i)),n.push(t.getX(i+1)),n.push(t.getX(i+2))):(n.push(t.getX(i+2)),n.push(t.getX(i+1)),n.push(t.getX(i)));n.length/3!==o&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.");const s=a.clone();return s.setIndex(n),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),a}class Pi extends ms{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new Ni(t)}),this.register(function(t){return new Oi(t)}),this.register(function(t){return new Wi(t)}),this.register(function(t){return new Ki(t)}),this.register(function(t){return new Yi(t)}),this.register(function(t){return new ki(t)}),this.register(function(t){return new Bi(t)}),this.register(function(t){return new Ui(t)}),this.register(function(t){return new Gi(t)}),this.register(function(t){return new Ii(t)}),this.register(function(t){return new Hi(t)}),this.register(function(t){return new zi(t)}),this.register(function(t){return new ji(t)}),this.register(function(t){return new Vi(t)}),this.register(function(t){return new Li(t)}),this.register(function(t){return new Xi(t)}),this.register(function(t){return new qi(t)})}load(e,t,o,n){const s=this;let i;if(this.resourcePath!=="")i=this.resourcePath;else if(this.path!==""){const u=jt.extractUrlBase(e);i=jt.resolveURL(u,this.path)}else i=jt.extractUrlBase(e);this.manager.itemStart(e);const r=function(u){n?n(u):console.error(u),s.manager.itemError(e),s.manager.itemEnd(e)},c=new Lo(this.manager);c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(u){try{s.parse(u,i,function(l){t(l),s.manager.itemEnd(e)},r)}catch(l){r(l)}},o,r)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,o,n){let s;const i={},r={},c=new TextDecoder;if(typeof e=="string")s=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===qo){try{i[X.KHR_BINARY_GLTF]=new $i(e)}catch(d){n&&n(d);return}s=JSON.parse(i[X.KHR_BINARY_GLTF].content)}else s=JSON.parse(c.decode(e));else s=e;if(s.asset===void 0||s.asset.version[0]<2){n&&n(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}const u=new ca(s,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});u.fileLoader.setRequestHeader(this.requestHeader);for(let l=0;l<this.pluginCallbacks.length;l++){const d=this.pluginCallbacks[l](u);d.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),r[d.name]=d,i[d.name]=!0}if(s.extensionsUsed)for(let l=0;l<s.extensionsUsed.length;++l){const d=s.extensionsUsed[l],h=s.extensionsRequired||[];switch(d){case X.KHR_MATERIALS_UNLIT:i[d]=new Fi;break;case X.KHR_DRACO_MESH_COMPRESSION:i[d]=new Zi(s,this.dracoLoader);break;case X.KHR_TEXTURE_TRANSFORM:i[d]=new Qi;break;case X.KHR_MESH_QUANTIZATION:i[d]=new Ji;break;default:h.indexOf(d)>=0&&r[d]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+d+'".')}}u.setExtensions(i),u.setPlugins(r),u.parse(o,n)}parseAsync(e,t){const o=this;return new Promise(function(n,s){o.parse(e,t,n,s)})}}function Ri(){let a={};return{get:function(e){return a[e]},add:function(e,t){a[e]=t},remove:function(e){delete a[e]},removeAll:function(){a={}}}}const X={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"};class Li{constructor(e){this.parser=e,this.name=X.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){const e=this.parser,t=this.parser.json.nodes||[];for(let o=0,n=t.length;o<n;o++){const s=t[o];s.extensions&&s.extensions[this.name]&&s.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,s.extensions[this.name].light)}}_loadLight(e){const t=this.parser,o="light:"+e;let n=t.cache.get(o);if(n)return n;const s=t.json,c=((s.extensions&&s.extensions[this.name]||{}).lights||[])[e];let u;const l=new fe(16777215);c.color!==void 0&&l.setRGB(c.color[0],c.color[1],c.color[2],nt);const d=c.range!==void 0?c.range:0;switch(c.type){case"directional":u=new Fo(l),u.target.position.set(0,0,-1),u.add(u.target);break;case"point":u=new fs(l),u.distance=d;break;case"spot":u=new ps(l),u.distance=d,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,u.angle=c.spot.outerConeAngle,u.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,u.target.position.set(0,0,-1),u.add(u.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return u.position.set(0,0,0),st(u,c),c.intensity!==void 0&&(u.intensity=c.intensity),u.name=t.createUniqueName(c.name||"light_"+e),n=Promise.resolve(u),t.cache.add(o,n),n}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){const t=this,o=this.parser,s=o.json.nodes[e],r=(s.extensions&&s.extensions[this.name]||{}).light;return r===void 0?null:this._loadLight(r).then(function(c){return o._getNodeRef(t.cache,r,c)})}}class Fi{constructor(){this.name=X.KHR_MATERIALS_UNLIT}getMaterialType(){return Ae}extendParams(e,t,o){const n=[];e.color=new fe(1,1,1),e.opacity=1;const s=t.pbrMetallicRoughness;if(s){if(Array.isArray(s.baseColorFactor)){const i=s.baseColorFactor;e.color.setRGB(i[0],i[1],i[2],nt),e.opacity=i[3]}s.baseColorTexture!==void 0&&n.push(o.assignTexture(e,"map",s.baseColorTexture,Le))}return Promise.all(n)}}class Ii{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){const n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=n.extensions[this.name].emissiveStrength;return s!==void 0&&(t.emissiveIntensity=s),Promise.resolve()}}class Ni{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];if(i.clearcoatFactor!==void 0&&(t.clearcoat=i.clearcoatFactor),i.clearcoatTexture!==void 0&&s.push(o.assignTexture(t,"clearcoatMap",i.clearcoatTexture)),i.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=i.clearcoatRoughnessFactor),i.clearcoatRoughnessTexture!==void 0&&s.push(o.assignTexture(t,"clearcoatRoughnessMap",i.clearcoatRoughnessTexture)),i.clearcoatNormalTexture!==void 0&&(s.push(o.assignTexture(t,"clearcoatNormalMap",i.clearcoatNormalTexture)),i.clearcoatNormalTexture.scale!==void 0)){const r=i.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new re(r,r)}return Promise.all(s)}}class Oi{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_DISPERSION}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=n.extensions[this.name];return t.dispersion=s.dispersion!==void 0?s.dispersion:0,Promise.resolve()}}class zi{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];return i.iridescenceFactor!==void 0&&(t.iridescence=i.iridescenceFactor),i.iridescenceTexture!==void 0&&s.push(o.assignTexture(t,"iridescenceMap",i.iridescenceTexture)),i.iridescenceIor!==void 0&&(t.iridescenceIOR=i.iridescenceIor),t.iridescenceThicknessRange===void 0&&(t.iridescenceThicknessRange=[100,400]),i.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessRange[0]=i.iridescenceThicknessMinimum),i.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessRange[1]=i.iridescenceThicknessMaximum),i.iridescenceThicknessTexture!==void 0&&s.push(o.assignTexture(t,"iridescenceThicknessMap",i.iridescenceThicknessTexture)),Promise.all(s)}}class ki{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_SHEEN}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[];t.sheenColor=new fe(0,0,0),t.sheenRoughness=0,t.sheen=1;const i=n.extensions[this.name];if(i.sheenColorFactor!==void 0){const r=i.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],nt)}return i.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=i.sheenRoughnessFactor),i.sheenColorTexture!==void 0&&s.push(o.assignTexture(t,"sheenColorMap",i.sheenColorTexture,Le)),i.sheenRoughnessTexture!==void 0&&s.push(o.assignTexture(t,"sheenRoughnessMap",i.sheenRoughnessTexture)),Promise.all(s)}}class Bi{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];return i.transmissionFactor!==void 0&&(t.transmission=i.transmissionFactor),i.transmissionTexture!==void 0&&s.push(o.assignTexture(t,"transmissionMap",i.transmissionTexture)),Promise.all(s)}}class Ui{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_VOLUME}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];t.thickness=i.thicknessFactor!==void 0?i.thicknessFactor:0,i.thicknessTexture!==void 0&&s.push(o.assignTexture(t,"thicknessMap",i.thicknessTexture)),t.attenuationDistance=i.attenuationDistance||1/0;const r=i.attenuationColor||[1,1,1];return t.attenuationColor=new fe().setRGB(r[0],r[1],r[2],nt),Promise.all(s)}}class Gi{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_IOR}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const n=this.parser.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=n.extensions[this.name];return t.ior=s.ior!==void 0?s.ior:1.5,Promise.resolve()}}class Hi{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_SPECULAR}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];t.specularIntensity=i.specularFactor!==void 0?i.specularFactor:1,i.specularTexture!==void 0&&s.push(o.assignTexture(t,"specularIntensityMap",i.specularTexture));const r=i.specularColorFactor||[1,1,1];return t.specularColor=new fe().setRGB(r[0],r[1],r[2],nt),i.specularColorTexture!==void 0&&s.push(o.assignTexture(t,"specularColorMap",i.specularColorTexture,Le)),Promise.all(s)}}class Vi{constructor(e){this.parser=e,this.name=X.EXT_MATERIALS_BUMP}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];return t.bumpScale=i.bumpFactor!==void 0?i.bumpFactor:1,i.bumpTexture!==void 0&&s.push(o.assignTexture(t,"bumpMap",i.bumpTexture)),Promise.all(s)}}class ji{constructor(e){this.parser=e,this.name=X.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){const o=this.parser.json.materials[e];return!o.extensions||!o.extensions[this.name]?null:We}extendMaterialParams(e,t){const o=this.parser,n=o.json.materials[e];if(!n.extensions||!n.extensions[this.name])return Promise.resolve();const s=[],i=n.extensions[this.name];return i.anisotropyStrength!==void 0&&(t.anisotropy=i.anisotropyStrength),i.anisotropyRotation!==void 0&&(t.anisotropyRotation=i.anisotropyRotation),i.anisotropyTexture!==void 0&&s.push(o.assignTexture(t,"anisotropyMap",i.anisotropyTexture)),Promise.all(s)}}class Wi{constructor(e){this.parser=e,this.name=X.KHR_TEXTURE_BASISU}loadTexture(e){const t=this.parser,o=t.json,n=o.textures[e];if(!n.extensions||!n.extensions[this.name])return null;const s=n.extensions[this.name],i=t.options.ktx2Loader;if(!i){if(o.extensionsRequired&&o.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,s.source,i)}}class Ki{constructor(e){this.parser=e,this.name=X.EXT_TEXTURE_WEBP,this.isSupported=null}loadTexture(e){const t=this.name,o=this.parser,n=o.json,s=n.textures[e];if(!s.extensions||!s.extensions[t])return null;const i=s.extensions[t],r=n.images[i.source];let c=o.textureLoader;if(r.uri){const u=o.options.manager.getHandler(r.uri);u!==null&&(c=u)}return this.detectSupport().then(function(u){if(u)return o.loadTextureImage(e,i.source,c);if(n.extensionsRequired&&n.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: WebP required by asset but unsupported.");return o.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class Yi{constructor(e){this.parser=e,this.name=X.EXT_TEXTURE_AVIF,this.isSupported=null}loadTexture(e){const t=this.name,o=this.parser,n=o.json,s=n.textures[e];if(!s.extensions||!s.extensions[t])return null;const i=s.extensions[t],r=n.images[i.source];let c=o.textureLoader;if(r.uri){const u=o.options.manager.getHandler(r.uri);u!==null&&(c=u)}return this.detectSupport().then(function(u){if(u)return o.loadTextureImage(e,i.source,c);if(n.extensionsRequired&&n.extensionsRequired.indexOf(t)>=0)throw new Error("THREE.GLTFLoader: AVIF required by asset but unsupported.");return o.loadTexture(e)})}detectSupport(){return this.isSupported||(this.isSupported=new Promise(function(e){const t=new Image;t.src="data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=",t.onload=t.onerror=function(){e(t.height===1)}})),this.isSupported}}class Xi{constructor(e){this.name=X.EXT_MESHOPT_COMPRESSION,this.parser=e}loadBufferView(e){const t=this.parser.json,o=t.bufferViews[e];if(o.extensions&&o.extensions[this.name]){const n=o.extensions[this.name],s=this.parser.getDependency("buffer",n.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return s.then(function(r){const c=n.byteOffset||0,u=n.byteLength||0,l=n.count,d=n.byteStride,h=new Uint8Array(r,c,u);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(l,d,h,n.mode,n.filter).then(function(m){return m.buffer}):i.ready.then(function(){const m=new ArrayBuffer(l*d);return i.decodeGltfBuffer(new Uint8Array(m),l,d,h,n.mode,n.filter),m})})}else return null}}class qi{constructor(e){this.name=X.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){const t=this.parser.json,o=t.nodes[e];if(!o.extensions||!o.extensions[this.name]||o.mesh===void 0)return null;const n=t.meshes[o.mesh];for(const u of n.primitives)if(u.mode!==Ve.TRIANGLES&&u.mode!==Ve.TRIANGLE_STRIP&&u.mode!==Ve.TRIANGLE_FAN&&u.mode!==void 0)return null;const i=o.extensions[this.name].attributes,r=[],c={};for(const u in i)r.push(this.parser.getDependency("accessor",i[u]).then(l=>(c[u]=l,c[u])));return r.length<1?null:(r.push(this.parser.createNodeMesh(e)),Promise.all(r).then(u=>{const l=u.pop(),d=l.isGroup?l.children:[l],h=u[0].count,m=[];for(const p of d){const S=new ut,g=new P,_=new ht,C=new P(1,1,1),w=new Io(p.geometry,p.material,h);for(let M=0;M<h;M++)c.TRANSLATION&&g.fromBufferAttribute(c.TRANSLATION,M),c.ROTATION&&_.fromBufferAttribute(c.ROTATION,M),c.SCALE&&C.fromBufferAttribute(c.SCALE,M),w.setMatrixAt(M,S.compose(g,_,C));for(const M in c)if(M==="_COLOR_0"){const z=c[M];w.instanceColor=new gs(z.array,z.itemSize,z.normalized)}else M!=="TRANSLATION"&&M!=="ROTATION"&&M!=="SCALE"&&p.geometry.setAttribute(M,c[M]);Gn.prototype.copy.call(w,p),this.parser.assignFinalMaterial(w),m.push(w)}return l.isGroup?(l.clear(),l.add(...m),l):m[0]}))}}const qo="glTF",Ht=12,xo={JSON:1313821514,BIN:5130562};class $i{constructor(e){this.name=X.KHR_BINARY_GLTF,this.content=null,this.body=null;const t=new DataView(e,0,Ht),o=new TextDecoder;if(this.header={magic:o.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==qo)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");const n=this.header.length-Ht,s=new DataView(e,Ht);let i=0;for(;i<n;){const r=s.getUint32(i,!0);i+=4;const c=s.getUint32(i,!0);if(i+=4,c===xo.JSON){const u=new Uint8Array(e,Ht+i,r);this.content=o.decode(u)}else if(c===xo.BIN){const u=Ht+i;this.body=e.slice(u,u+r)}i+=r}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}}class Zi{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=X.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){const o=this.json,n=this.dracoLoader,s=e.extensions[this.name].bufferView,i=e.extensions[this.name].attributes,r={},c={},u={};for(const l in i){const d=zn[l]||l.toLowerCase();r[d]=i[l]}for(const l in e.attributes){const d=zn[l]||l.toLowerCase();if(i[l]!==void 0){const h=o.accessors[e.attributes[l]],m=Lt[h.componentType];u[d]=m.name,c[d]=h.normalized===!0}}return t.getDependency("bufferView",s).then(function(l){return new Promise(function(d,h){n.decodeDracoFile(l,function(m){for(const p in m.attributes){const S=m.attributes[p],g=c[p];g!==void 0&&(S.normalized=g)}d(m)},r,u,nt,h)})})}}class Qi{constructor(){this.name=X.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){return(t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0||(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),e.needsUpdate=!0),e}}class Ji{constructor(){this.name=X.KHR_MESH_QUANTIZATION}}class $o extends Fs{constructor(e,t,o,n){super(e,t,o,n)}copySampleValue_(e){const t=this.resultBuffer,o=this.sampleValues,n=this.valueSize,s=e*n*3+n;for(let i=0;i!==n;i++)t[i]=o[s+i];return t}interpolate_(e,t,o,n){const s=this.resultBuffer,i=this.sampleValues,r=this.valueSize,c=r*2,u=r*3,l=n-t,d=(o-t)/l,h=d*d,m=h*d,p=e*u,S=p-u,g=-2*m+3*h,_=m-h,C=1-g,w=_-h+d;for(let M=0;M!==r;M++){const z=i[S+M+r],N=i[S+M+c]*l,O=i[p+M+r],T=i[p+M]*l;s[M]=C*z+w*N+g*O+_*T}return s}}const ea=new ht;class ta extends $o{interpolate_(e,t,o,n){const s=super.interpolate_(e,t,o,n);return ea.fromArray(s).normalize().toArray(s),s}}const Ve={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6},Lt={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},yo={9728:dn,9729:bt,9984:ws,9985:Ss,9986:ys,9987:No},So={33071:Oo,33648:Ts,10497:je},_n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},zn={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},ct={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},na={CUBICSPLINE:void 0,LINEAR:Uo,STEP:Ps},En={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function oa(a){return a.DefaultMaterial===void 0&&(a.DefaultMaterial=new ye({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Ls})),a.DefaultMaterial}function vt(a,e,t){for(const o in t.extensions)a[o]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[o]=t.extensions[o])}function st(a,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(a.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function sa(a,e,t){let o=!1,n=!1,s=!1;for(let u=0,l=e.length;u<l;u++){const d=e[u];if(d.POSITION!==void 0&&(o=!0),d.NORMAL!==void 0&&(n=!0),d.COLOR_0!==void 0&&(s=!0),o&&n&&s)break}if(!o&&!n&&!s)return Promise.resolve(a);const i=[],r=[],c=[];for(let u=0,l=e.length;u<l;u++){const d=e[u];if(o){const h=d.POSITION!==void 0?t.getDependency("accessor",d.POSITION):a.attributes.position;i.push(h)}if(n){const h=d.NORMAL!==void 0?t.getDependency("accessor",d.NORMAL):a.attributes.normal;r.push(h)}if(s){const h=d.COLOR_0!==void 0?t.getDependency("accessor",d.COLOR_0):a.attributes.color;c.push(h)}}return Promise.all([Promise.all(i),Promise.all(r),Promise.all(c)]).then(function(u){const l=u[0],d=u[1],h=u[2];return o&&(a.morphAttributes.position=l),n&&(a.morphAttributes.normal=d),s&&(a.morphAttributes.color=h),a.morphTargetsRelative=!0,a})}function ia(a,e){if(a.updateMorphTargets(),e.weights!==void 0)for(let t=0,o=e.weights.length;t<o;t++)a.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){const t=e.extras.targetNames;if(a.morphTargetInfluences.length===t.length){a.morphTargetDictionary={};for(let o=0,n=t.length;o<n;o++)a.morphTargetDictionary[t[o]]=o}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function aa(a){let e;const t=a.extensions&&a.extensions[X.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+An(t.attributes):e=a.indices+":"+An(a.attributes)+":"+a.mode,a.targets!==void 0)for(let o=0,n=a.targets.length;o<n;o++)e+=":"+An(a.targets[o]);return e}function An(a){let e="";const t=Object.keys(a).sort();for(let o=0,n=t.length;o<n;o++)e+=t[o]+":"+a[t[o]]+";";return e}function kn(a){switch(a){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ra(a){return a.search(/\.jpe?g($|\?)/i)>0||a.search(/^data\:image\/jpeg/)===0?"image/jpeg":a.search(/\.webp($|\?)/i)>0||a.search(/^data\:image\/webp/)===0?"image/webp":a.search(/\.ktx2($|\?)/i)>0||a.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}const la=new ut;class ca{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Ri,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let o=!1,n=-1,s=!1,i=-1;if(typeof navigator<"u"){const r=navigator.userAgent;o=/^((?!chrome|android).)*safari/i.test(r)===!0;const c=r.match(/Version\/(\d+)/);n=o&&c?parseInt(c[1],10):-1,s=r.indexOf("Firefox")>-1,i=s?r.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||o&&n<17||s&&i<98?this.textureLoader=new Hn(this.options.manager):this.textureLoader=new vs(this.options.manager),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Lo(this.options.manager),this.fileLoader.setResponseType("arraybuffer"),this.options.crossOrigin==="use-credentials"&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){const o=this,n=this.json,s=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(i){return i._markDefs&&i._markDefs()}),Promise.all(this._invokeAll(function(i){return i.beforeRoot&&i.beforeRoot()})).then(function(){return Promise.all([o.getDependencies("scene"),o.getDependencies("animation"),o.getDependencies("camera")])}).then(function(i){const r={scene:i[0][n.scene||0],scenes:i[0],animations:i[1],cameras:i[2],asset:n.asset,parser:o,userData:{}};return vt(s,r,n),st(r,n),Promise.all(o._invokeAll(function(c){return c.afterRoot&&c.afterRoot(r)})).then(function(){for(const c of r.scenes)c.updateMatrixWorld();e(r)})}).catch(t)}_markDefs(){const e=this.json.nodes||[],t=this.json.skins||[],o=this.json.meshes||[];for(let n=0,s=t.length;n<s;n++){const i=t[n].joints;for(let r=0,c=i.length;r<c;r++)e[i[r]].isBone=!0}for(let n=0,s=e.length;n<s;n++){const i=e[n];i.mesh!==void 0&&(this._addNodeRef(this.meshCache,i.mesh),i.skin!==void 0&&(o[i.mesh].isSkinnedMesh=!0)),i.camera!==void 0&&this._addNodeRef(this.cameraCache,i.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,o){if(e.refs[t]<=1)return o;const n=o.clone(),s=(i,r)=>{const c=this.associations.get(i);c!=null&&this.associations.set(r,c);for(const[u,l]of i.children.entries())s(l,r.children[u])};return s(o,n),n.name+="_instance_"+e.uses[t]++,n}_invokeOne(e){const t=Object.values(this.plugins);t.push(this);for(let o=0;o<t.length;o++){const n=e(t[o]);if(n)return n}return null}_invokeAll(e){const t=Object.values(this.plugins);t.unshift(this);const o=[];for(let n=0;n<t.length;n++){const s=e(t[n]);s&&o.push(s)}return o}getDependency(e,t){const o=e+":"+t;let n=this.cache.get(o);if(!n){switch(e){case"scene":n=this.loadScene(t);break;case"node":n=this._invokeOne(function(s){return s.loadNode&&s.loadNode(t)});break;case"mesh":n=this._invokeOne(function(s){return s.loadMesh&&s.loadMesh(t)});break;case"accessor":n=this.loadAccessor(t);break;case"bufferView":n=this._invokeOne(function(s){return s.loadBufferView&&s.loadBufferView(t)});break;case"buffer":n=this.loadBuffer(t);break;case"material":n=this._invokeOne(function(s){return s.loadMaterial&&s.loadMaterial(t)});break;case"texture":n=this._invokeOne(function(s){return s.loadTexture&&s.loadTexture(t)});break;case"skin":n=this.loadSkin(t);break;case"animation":n=this._invokeOne(function(s){return s.loadAnimation&&s.loadAnimation(t)});break;case"camera":n=this.loadCamera(t);break;default:if(n=this._invokeOne(function(s){return s!=this&&s.getDependency&&s.getDependency(e,t)}),!n)throw new Error("Unknown type: "+e);break}this.cache.add(o,n)}return n}getDependencies(e){let t=this.cache.get(e);if(!t){const o=this,n=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(n.map(function(s,i){return o.getDependency(e,i)})),this.cache.add(e,t)}return t}loadBuffer(e){const t=this.json.buffers[e],o=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[X.KHR_BINARY_GLTF].body);const n=this.options;return new Promise(function(s,i){o.load(jt.resolveURL(t.uri,n.path),s,void 0,function(){i(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){const t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(o){const n=t.byteLength||0,s=t.byteOffset||0;return o.slice(s,s+n)})}loadAccessor(e){const t=this,o=this.json,n=this.json.accessors[e];if(n.bufferView===void 0&&n.sparse===void 0){const i=_n[n.type],r=Lt[n.componentType],c=n.normalized===!0,u=new r(n.count*i);return Promise.resolve(new it(u,i,c))}const s=[];return n.bufferView!==void 0?s.push(this.getDependency("bufferView",n.bufferView)):s.push(null),n.sparse!==void 0&&(s.push(this.getDependency("bufferView",n.sparse.indices.bufferView)),s.push(this.getDependency("bufferView",n.sparse.values.bufferView))),Promise.all(s).then(function(i){const r=i[0],c=_n[n.type],u=Lt[n.componentType],l=u.BYTES_PER_ELEMENT,d=l*c,h=n.byteOffset||0,m=n.bufferView!==void 0?o.bufferViews[n.bufferView].byteStride:void 0,p=n.normalized===!0;let S,g;if(m&&m!==d){const _=Math.floor(h/m),C="InterleavedBuffer:"+n.bufferView+":"+n.componentType+":"+_+":"+n.count;let w=t.cache.get(C);w||(S=new u(r,_*m,n.count*m/l),w=new xs(S,m/l),t.cache.add(C,w)),g=new Rs(w,c,h%m/l,p)}else r===null?S=new u(n.count*c):S=new u(r,h,n.count*c),g=new it(S,c,p);if(n.sparse!==void 0){const _=_n.SCALAR,C=Lt[n.sparse.indices.componentType],w=n.sparse.indices.byteOffset||0,M=n.sparse.values.byteOffset||0,z=new C(i[1],w,n.sparse.count*_),N=new u(i[2],M,n.sparse.count*c);r!==null&&(g=new it(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let O=0,T=z.length;O<T;O++){const x=z[O];if(g.setX(x,N[O*c]),c>=2&&g.setY(x,N[O*c+1]),c>=3&&g.setZ(x,N[O*c+2]),c>=4&&g.setW(x,N[O*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){const t=this.json,o=this.options,s=t.textures[e].source,i=t.images[s];let r=this.textureLoader;if(i.uri){const c=o.manager.getHandler(i.uri);c!==null&&(r=c)}return this.loadTextureImage(e,s,r)}loadTextureImage(e,t,o){const n=this,s=this.json,i=s.textures[e],r=s.images[t],c=(r.uri||r.bufferView)+":"+i.sampler;if(this.textureCache[c])return this.textureCache[c];const u=this.loadImageSource(t,o).then(function(l){l.flipY=!1,l.name=i.name||r.name||"",l.name===""&&typeof r.uri=="string"&&r.uri.startsWith("data:image/")===!1&&(l.name=r.uri);const h=(s.samplers||{})[i.sampler]||{};return l.magFilter=yo[h.magFilter]||bt,l.minFilter=yo[h.minFilter]||No,l.wrapS=So[h.wrapS]||je,l.wrapT=So[h.wrapT]||je,l.generateMipmaps=!l.isCompressedTexture&&l.minFilter!==dn&&l.minFilter!==bt,n.associations.set(l,{textures:e}),l}).catch(function(){return null});return this.textureCache[c]=u,u}loadImageSource(e,t){const o=this,n=this.json,s=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());const i=n.images[e],r=self.URL||self.webkitURL;let c=i.uri||"",u=!1;if(i.bufferView!==void 0)c=o.getDependency("bufferView",i.bufferView).then(function(d){u=!0;const h=new Blob([d],{type:i.mimeType});return c=r.createObjectURL(h),c});else if(i.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");const l=Promise.resolve(c).then(function(d){return new Promise(function(h,m){let p=h;t.isImageBitmapLoader===!0&&(p=function(S){const g=new io(S);g.needsUpdate=!0,h(g)}),t.load(jt.resolveURL(d,s.path),p,void 0,m)})}).then(function(d){return u===!0&&r.revokeObjectURL(c),st(d,i),d.userData.mimeType=i.mimeType||ra(i.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),d});return this.sourceCache[e]=l,l}assignTexture(e,t,o,n){const s=this;return this.getDependency("texture",o.index).then(function(i){if(!i)return null;if(o.texCoord!==void 0&&o.texCoord>0&&(i=i.clone(),i.channel=o.texCoord),s.extensions[X.KHR_TEXTURE_TRANSFORM]){const r=o.extensions!==void 0?o.extensions[X.KHR_TEXTURE_TRANSFORM]:void 0;if(r){const c=s.associations.get(i);i=s.extensions[X.KHR_TEXTURE_TRANSFORM].extendTexture(i,r),s.associations.set(i,c)}}return n!==void 0&&(i.colorSpace=n),e[t]=i,i})}assignFinalMaterial(e){const t=e.geometry;let o=e.material;const n=t.attributes.tangent===void 0,s=t.attributes.color!==void 0,i=t.attributes.normal===void 0;if(e.isPoints){const r="PointsMaterial:"+o.uuid;let c=this.cache.get(r);c||(c=new Vn,Tn.prototype.copy.call(c,o),c.color.copy(o.color),c.map=o.map,c.sizeAttenuation=!1,this.cache.add(r,c)),o=c}else if(e.isLine){const r="LineBasicMaterial:"+o.uuid;let c=this.cache.get(r);c||(c=new zo,Tn.prototype.copy.call(c,o),c.color.copy(o.color),c.map=o.map,this.cache.add(r,c)),o=c}if(n||s||i){let r="ClonedMaterial:"+o.uuid+":";n&&(r+="derivative-tangents:"),s&&(r+="vertex-colors:"),i&&(r+="flat-shading:");let c=this.cache.get(r);c||(c=o.clone(),s&&(c.vertexColors=!0),i&&(c.flatShading=!0),n&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(r,c),this.associations.set(c,this.associations.get(o))),o=c}e.material=o}getMaterialType(){return ye}loadMaterial(e){const t=this,o=this.json,n=this.extensions,s=o.materials[e];let i;const r={},c=s.extensions||{},u=[];if(c[X.KHR_MATERIALS_UNLIT]){const d=n[X.KHR_MATERIALS_UNLIT];i=d.getMaterialType(),u.push(d.extendParams(r,s,t))}else{const d=s.pbrMetallicRoughness||{};if(r.color=new fe(1,1,1),r.opacity=1,Array.isArray(d.baseColorFactor)){const h=d.baseColorFactor;r.color.setRGB(h[0],h[1],h[2],nt),r.opacity=h[3]}d.baseColorTexture!==void 0&&u.push(t.assignTexture(r,"map",d.baseColorTexture,Le)),r.metalness=d.metallicFactor!==void 0?d.metallicFactor:1,r.roughness=d.roughnessFactor!==void 0?d.roughnessFactor:1,d.metallicRoughnessTexture!==void 0&&(u.push(t.assignTexture(r,"metalnessMap",d.metallicRoughnessTexture)),u.push(t.assignTexture(r,"roughnessMap",d.metallicRoughnessTexture))),i=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),u.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,r)})))}s.doubleSided===!0&&(r.side=Rt);const l=s.alphaMode||En.OPAQUE;if(l===En.BLEND?(r.transparent=!0,r.depthWrite=!1):(r.transparent=!1,l===En.MASK&&(r.alphaTest=s.alphaCutoff!==void 0?s.alphaCutoff:.5)),s.normalTexture!==void 0&&i!==Ae&&(u.push(t.assignTexture(r,"normalMap",s.normalTexture)),r.normalScale=new re(1,1),s.normalTexture.scale!==void 0)){const d=s.normalTexture.scale;r.normalScale.set(d,d)}if(s.occlusionTexture!==void 0&&i!==Ae&&(u.push(t.assignTexture(r,"aoMap",s.occlusionTexture)),s.occlusionTexture.strength!==void 0&&(r.aoMapIntensity=s.occlusionTexture.strength)),s.emissiveFactor!==void 0&&i!==Ae){const d=s.emissiveFactor;r.emissive=new fe().setRGB(d[0],d[1],d[2],nt)}return s.emissiveTexture!==void 0&&i!==Ae&&u.push(t.assignTexture(r,"emissiveMap",s.emissiveTexture,Le)),Promise.all(u).then(function(){const d=new i(r);return s.name&&(d.name=s.name),st(d,s),t.associations.set(d,{materials:e}),s.extensions&&vt(n,d,s),d})}createUniqueName(e){const t=Ms.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){const t=this,o=this.extensions,n=this.primitiveCache;function s(r){return o[X.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(r,t).then(function(c){return wo(c,r,t)})}const i=[];for(let r=0,c=e.length;r<c;r++){const u=e[r],l=aa(u),d=n[l];if(d)i.push(d.promise);else{let h;u.extensions&&u.extensions[X.KHR_DRACO_MESH_COMPRESSION]?h=s(u):h=wo(new mt,u,t),n[l]={primitive:u,promise:h},i.push(h)}}return Promise.all(i)}loadMesh(e){const t=this,o=this.json,n=this.extensions,s=o.meshes[e],i=s.primitives,r=[];for(let c=0,u=i.length;c<u;c++){const l=i[c].material===void 0?oa(this.cache):this.getDependency("material",i[c].material);r.push(l)}return r.push(t.loadGeometries(i)),Promise.all(r).then(function(c){const u=c.slice(0,c.length-1),l=c[c.length-1],d=[];for(let m=0,p=l.length;m<p;m++){const S=l[m],g=i[m];let _;const C=u[m];if(g.mode===Ve.TRIANGLES||g.mode===Ve.TRIANGLE_STRIP||g.mode===Ve.TRIANGLE_FAN||g.mode===void 0)_=s.isSkinnedMesh===!0?new bs(S,C):new U(S,C),_.isSkinnedMesh===!0&&_.normalizeSkinWeights(),g.mode===Ve.TRIANGLE_STRIP?_.geometry=vo(_.geometry,Ro):g.mode===Ve.TRIANGLE_FAN&&(_.geometry=vo(_.geometry,Nn));else if(g.mode===Ve.LINES)_=new _s(S,C);else if(g.mode===Ve.LINE_STRIP)_=new jn(S,C);else if(g.mode===Ve.LINE_LOOP)_=new Es(S,C);else if(g.mode===Ve.POINTS)_=new Wn(S,C);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(_.geometry.morphAttributes).length>0&&ia(_,s),_.name=t.createUniqueName(s.name||"mesh_"+e),st(_,s),g.extensions&&vt(n,_,g),t.assignFinalMaterial(_),d.push(_)}for(let m=0,p=d.length;m<p;m++)t.associations.set(d[m],{meshes:e,primitives:m});if(d.length===1)return s.extensions&&vt(n,d[0],s),d[0];const h=new Me;s.extensions&&vt(n,h,s),t.associations.set(h,{meshes:e});for(let m=0,p=d.length;m<p;m++)h.add(d[m]);return h})}loadCamera(e){let t;const o=this.json.cameras[e],n=o[o.type];if(!n){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return o.type==="perspective"?t=new ko(pe.radToDeg(n.yfov),n.aspectRatio||1,n.znear||1,n.zfar||2e6):o.type==="orthographic"&&(t=new Bo(-n.xmag,n.xmag,n.ymag,-n.ymag,n.znear,n.zfar)),o.name&&(t.name=this.createUniqueName(o.name)),st(t,o),Promise.resolve(t)}loadSkin(e){const t=this.json.skins[e],o=[];for(let n=0,s=t.joints.length;n<s;n++)o.push(this._loadNodeShallow(t.joints[n]));return t.inverseBindMatrices!==void 0?o.push(this.getDependency("accessor",t.inverseBindMatrices)):o.push(null),Promise.all(o).then(function(n){const s=n.pop(),i=n,r=[],c=[];for(let u=0,l=i.length;u<l;u++){const d=i[u];if(d){r.push(d);const h=new ut;s!==null&&h.fromArray(s.array,u*16),c.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[u])}return new As(r,c)})}loadAnimation(e){const t=this.json,o=this,n=t.animations[e],s=n.name?n.name:"animation_"+e,i=[],r=[],c=[],u=[],l=[];for(let d=0,h=n.channels.length;d<h;d++){const m=n.channels[d],p=n.samplers[m.sampler],S=m.target,g=S.node,_=n.parameters!==void 0?n.parameters[p.input]:p.input,C=n.parameters!==void 0?n.parameters[p.output]:p.output;S.node!==void 0&&(i.push(this.getDependency("node",g)),r.push(this.getDependency("accessor",_)),c.push(this.getDependency("accessor",C)),u.push(p),l.push(S))}return Promise.all([Promise.all(i),Promise.all(r),Promise.all(c),Promise.all(u),Promise.all(l)]).then(function(d){const h=d[0],m=d[1],p=d[2],S=d[3],g=d[4],_=[];for(let C=0,w=h.length;C<w;C++){const M=h[C],z=m[C],N=p[C],O=S[C],T=g[C];if(M===void 0)continue;M.updateMatrix&&M.updateMatrix();const x=o._createAnimationTracks(M,z,N,O,T);if(x)for(let E=0;E<x.length;E++)_.push(x[E])}return new Cs(s,void 0,_)})}createNodeMesh(e){const t=this.json,o=this,n=t.nodes[e];return n.mesh===void 0?null:o.getDependency("mesh",n.mesh).then(function(s){const i=o._getNodeRef(o.meshCache,n.mesh,s);return n.weights!==void 0&&i.traverse(function(r){if(r.isMesh)for(let c=0,u=n.weights.length;c<u;c++)r.morphTargetInfluences[c]=n.weights[c]}),i})}loadNode(e){const t=this.json,o=this,n=t.nodes[e],s=o._loadNodeShallow(e),i=[],r=n.children||[];for(let u=0,l=r.length;u<l;u++)i.push(o.getDependency("node",r[u]));const c=n.skin===void 0?Promise.resolve(null):o.getDependency("skin",n.skin);return Promise.all([s,Promise.all(i),c]).then(function(u){const l=u[0],d=u[1],h=u[2];h!==null&&l.traverse(function(m){m.isSkinnedMesh&&m.bind(h,la)});for(let m=0,p=d.length;m<p;m++)l.add(d[m]);return l})}_loadNodeShallow(e){const t=this.json,o=this.extensions,n=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];const s=t.nodes[e],i=s.name?n.createUniqueName(s.name):"",r=[],c=n._invokeOne(function(u){return u.createNodeMesh&&u.createNodeMesh(e)});return c&&r.push(c),s.camera!==void 0&&r.push(n.getDependency("camera",s.camera).then(function(u){return n._getNodeRef(n.cameraCache,s.camera,u)})),n._invokeAll(function(u){return u.createNodeAttachment&&u.createNodeAttachment(e)}).forEach(function(u){r.push(u)}),this.nodeCache[e]=Promise.all(r).then(function(u){let l;if(s.isBone===!0?l=new Ds:u.length>1?l=new Me:u.length===1?l=u[0]:l=new Gn,l!==u[0])for(let d=0,h=u.length;d<h;d++)l.add(u[d]);if(s.name&&(l.userData.name=s.name,l.name=i),st(l,s),s.extensions&&vt(o,l,s),s.matrix!==void 0){const d=new ut;d.fromArray(s.matrix),l.applyMatrix4(d)}else s.translation!==void 0&&l.position.fromArray(s.translation),s.rotation!==void 0&&l.quaternion.fromArray(s.rotation),s.scale!==void 0&&l.scale.fromArray(s.scale);return n.associations.has(l)||n.associations.set(l,{}),n.associations.get(l).nodes=e,l}),this.nodeCache[e]}loadScene(e){const t=this.extensions,o=this.json.scenes[e],n=this,s=new Me;o.name&&(s.name=n.createUniqueName(o.name)),st(s,o),o.extensions&&vt(t,s,o);const i=o.nodes||[],r=[];for(let c=0,u=i.length;c<u;c++)r.push(n.getDependency("node",i[c]));return Promise.all(r).then(function(c){for(let l=0,d=c.length;l<d;l++)s.add(c[l]);const u=l=>{const d=new Map;for(const[h,m]of n.associations)(h instanceof Tn||h instanceof io)&&d.set(h,m);return l.traverse(h=>{const m=n.associations.get(h);m!=null&&d.set(h,m)}),d};return n.associations=u(s),s})}_createAnimationTracks(e,t,o,n,s){const i=[],r=e.name?e.name:e.uuid,c=[];ct[s.path]===ct.weights?e.traverse(function(h){h.morphTargetInfluences&&c.push(h.name?h.name:h.uuid)}):c.push(r);let u;switch(ct[s.path]){case ct.weights:u=ro;break;case ct.rotation:u=lo;break;case ct.position:case ct.scale:u=ao;break;default:switch(o.itemSize){case 1:u=ro;break;case 2:case 3:default:u=ao;break}break}const l=n.interpolation!==void 0?na[n.interpolation]:Uo,d=this._getArrayFromAccessor(o);for(let h=0,m=c.length;h<m;h++){const p=new u(c[h]+"."+ct[s.path],t.array,d,l);n.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(p),i.push(p)}return i}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){const o=kn(t.constructor),n=new Float32Array(t.length);for(let s=0,i=t.length;s<i;s++)n[s]=t[s]*o;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(o){const n=this instanceof lo?ta:$o;return new n(this.times,this.values,this.getValueSize()/3,o)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}}function ua(a,e,t){const o=e.attributes,n=new Is;if(o.POSITION!==void 0){const r=t.json.accessors[o.POSITION],c=r.min,u=r.max;if(c!==void 0&&u!==void 0){if(n.set(new P(c[0],c[1],c[2]),new P(u[0],u[1],u[2])),r.normalized){const l=kn(Lt[r.componentType]);n.min.multiplyScalar(l),n.max.multiplyScalar(l)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;const s=e.targets;if(s!==void 0){const r=new P,c=new P;for(let u=0,l=s.length;u<l;u++){const d=s[u];if(d.POSITION!==void 0){const h=t.json.accessors[d.POSITION],m=h.min,p=h.max;if(m!==void 0&&p!==void 0){if(c.setX(Math.max(Math.abs(m[0]),Math.abs(p[0]))),c.setY(Math.max(Math.abs(m[1]),Math.abs(p[1]))),c.setZ(Math.max(Math.abs(m[2]),Math.abs(p[2]))),h.normalized){const S=kn(Lt[h.componentType]);c.multiplyScalar(S)}r.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}n.expandByVector(r)}a.boundingBox=n;const i=new Ns;n.getCenter(i.center),i.radius=n.min.distanceTo(n.max)/2,a.boundingSphere=i}function wo(a,e,t){const o=e.attributes,n=[];function s(i,r){return t.getDependency("accessor",i).then(function(c){a.setAttribute(r,c)})}for(const i in o){const r=zn[i]||i.toLowerCase();r in a.attributes||n.push(s(o[i],r))}if(e.indices!==void 0&&!a.index){const i=t.getDependency("accessor",e.indices).then(function(r){a.setIndex(r)});n.push(i)}return On.workingColorSpace!==nt&&"COLOR_0"in o&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${On.workingColorSpace}" not supported.`),st(a,e),ua(a,e,t),Promise.all(n).then(function(){return e.targets!==void 0?sa(a,e.targets,t):a})}class qt extends U{constructor(){const e=qt.SkyShader,t=new Re({name:e.name,uniforms:tt.clone(e.uniforms),vertexShader:e.vertexShader,fragmentShader:e.fragmentShader,side:Yt,depthWrite:!1});super(new Ee(1,1,1),t),this.isSky=!0}}qt.SkyShader={name:"SkyShader",uniforms:{turbidity:{value:2},rayleigh:{value:1},mieCoefficient:{value:.005},mieDirectionalG:{value:.8},sunPosition:{value:new P},up:{value:new P(0,1,0)}},vertexShader:`
		uniform vec3 sunPosition;
		uniform float rayleigh;
		uniform float turbidity;
		uniform float mieCoefficient;
		uniform vec3 up;

		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		// constants for atmospheric scattering
		const float e = 2.71828182845904523536028747135266249775724709369995957;
		const float pi = 3.141592653589793238462643383279502884197169;

		// wavelength of used primaries, according to preetham
		const vec3 lambda = vec3( 680E-9, 550E-9, 450E-9 );
		// this pre-calculation replaces older TotalRayleigh(vec3 lambda) function:
		// (8.0 * pow(pi, 3.0) * pow(pow(n, 2.0) - 1.0, 2.0) * (6.0 + 3.0 * pn)) / (3.0 * N * pow(lambda, vec3(4.0)) * (6.0 - 7.0 * pn))
		const vec3 totalRayleigh = vec3( 5.804542996261093E-6, 1.3562911419845635E-5, 3.0265902468824876E-5 );

		// mie stuff
		// K coefficient for the primaries
		const float v = 4.0;
		const vec3 K = vec3( 0.686, 0.678, 0.666 );
		// MieConst = pi * pow( ( 2.0 * pi ) / lambda, vec3( v - 2.0 ) ) * K
		const vec3 MieConst = vec3( 1.8399918514433978E14, 2.7798023919660528E14, 4.0790479543861094E14 );

		// earth shadow hack
		// cutoffAngle = pi / 1.95;
		const float cutoffAngle = 1.6110731556870734;
		const float steepness = 1.5;
		const float EE = 1000.0;

		float sunIntensity( float zenithAngleCos ) {
			zenithAngleCos = clamp( zenithAngleCos, -1.0, 1.0 );
			return EE * max( 0.0, 1.0 - pow( e, -( ( cutoffAngle - acos( zenithAngleCos ) ) / steepness ) ) );
		}

		vec3 totalMie( float T ) {
			float c = ( 0.2 * T ) * 10E-18;
			return 0.434 * c * MieConst;
		}

		void main() {

			vec4 worldPosition = modelMatrix * vec4( position, 1.0 );
			vWorldPosition = worldPosition.xyz;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			gl_Position.z = gl_Position.w; // set z to camera.far

			vSunDirection = normalize( sunPosition );

			vSunE = sunIntensity( dot( vSunDirection, up ) );

			vSunfade = 1.0 - clamp( 1.0 - exp( ( sunPosition.y / 450000.0 ) ), 0.0, 1.0 );

			float rayleighCoefficient = rayleigh - ( 1.0 * ( 1.0 - vSunfade ) );

			// extinction (absorption + out scattering)
			// rayleigh coefficients
			vBetaR = totalRayleigh * rayleighCoefficient;

			// mie coefficients
			vBetaM = totalMie( turbidity ) * mieCoefficient;

		}`,fragmentShader:`
		varying vec3 vWorldPosition;
		varying vec3 vSunDirection;
		varying float vSunfade;
		varying vec3 vBetaR;
		varying vec3 vBetaM;
		varying float vSunE;

		uniform float mieDirectionalG;
		uniform vec3 up;

		// constants for atmospheric scattering
		const float pi = 3.141592653589793238462643383279502884197169;

		const float n = 1.0003; // refractive index of air
		const float N = 2.545E25; // number of molecules per unit volume for air at 288.15K and 1013mb (sea level -45 celsius)

		// optical length at zenith for molecules
		const float rayleighZenithLength = 8.4E3;
		const float mieZenithLength = 1.25E3;
		// 66 arc seconds -> degrees, and the cosine of that
		const float sunAngularDiameterCos = 0.999956676946448443553574619906976478926848692873900859324;

		// 3.0 / ( 16.0 * pi )
		const float THREE_OVER_SIXTEENPI = 0.05968310365946075;
		// 1.0 / ( 4.0 * pi )
		const float ONE_OVER_FOURPI = 0.07957747154594767;

		float rayleighPhase( float cosTheta ) {
			return THREE_OVER_SIXTEENPI * ( 1.0 + pow( cosTheta, 2.0 ) );
		}

		float hgPhase( float cosTheta, float g ) {
			float g2 = pow( g, 2.0 );
			float inverse = 1.0 / pow( 1.0 - 2.0 * g * cosTheta + g2, 1.5 );
			return ONE_OVER_FOURPI * ( ( 1.0 - g2 ) * inverse );
		}

		void main() {

			vec3 direction = normalize( vWorldPosition - cameraPosition );

			// optical length
			// cutoff angle at 90 to avoid singularity in next formula.
			float zenithAngle = acos( max( 0.0, dot( up, direction ) ) );
			float inverse = 1.0 / ( cos( zenithAngle ) + 0.15 * pow( 93.885 - ( ( zenithAngle * 180.0 ) / pi ), -1.253 ) );
			float sR = rayleighZenithLength * inverse;
			float sM = mieZenithLength * inverse;

			// combined extinction factor
			vec3 Fex = exp( -( vBetaR * sR + vBetaM * sM ) );

			// in scattering
			float cosTheta = dot( direction, vSunDirection );

			float rPhase = rayleighPhase( cosTheta * 0.5 + 0.5 );
			vec3 betaRTheta = vBetaR * rPhase;

			float mPhase = hgPhase( cosTheta, mieDirectionalG );
			vec3 betaMTheta = vBetaM * mPhase;

			vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );
			Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - dot( up, vSunDirection ), 5.0 ), 0.0, 1.0 ) );

			// nightsky
			float theta = acos( direction.y ); // elevation --> y-axis, [-pi/2, pi/2]
			float phi = atan( direction.z, direction.x ); // azimuth --> x-axis [-pi/2, pi/2]
			vec2 uv = vec2( phi, theta ) / vec2( 2.0 * pi, pi ) + vec2( 0.5, 0.0 );
			vec3 L0 = vec3( 0.1 ) * Fex;

			// composition + solar disc
			float sundisk = smoothstep( sunAngularDiameterCos, sunAngularDiameterCos + 0.00002, cosTheta );
			L0 += ( vSunE * 19000.0 * Fex ) * sundisk;

			vec3 texColor = ( Lin + L0 ) * 0.04 + vec3( 0.0, 0.0003, 0.00075 );

			vec3 retColor = pow( texColor, vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );

			gl_FragColor = vec4( retColor, 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};class da extends Os{constructor(e){super(e),this.type=$e}parse(e){const i=function(T,x){switch(T){case 1:throw new Error("THREE.RGBELoader: Read Error: "+(x||""));case 2:throw new Error("THREE.RGBELoader: Write Error: "+(x||""));case 3:throw new Error("THREE.RGBELoader: Bad File Format: "+(x||""));default:case 4:throw new Error("THREE.RGBELoader: Memory Error: "+(x||""))}},d=function(T,x,E){x=x||1024;let R=T.pos,A=-1,F=0,H="",k=String.fromCharCode.apply(null,new Uint16Array(T.subarray(R,R+128)));for(;0>(A=k.indexOf(`
`))&&F<x&&R<T.byteLength;)H+=k,F+=k.length,R+=128,k+=String.fromCharCode.apply(null,new Uint16Array(T.subarray(R,R+128)));return-1<A?(T.pos+=F+A+1,H+k.slice(0,A)):!1},h=function(T){const x=/^#\?(\S+)/,E=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,L=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,R=/^\s*FORMAT=(\S+)\s*$/,A=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,F={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0};let H,k;for((T.pos>=T.byteLength||!(H=d(T)))&&i(1,"no header found"),(k=H.match(x))||i(3,"bad initial token"),F.valid|=1,F.programtype=k[1],F.string+=H+`
`;H=d(T),H!==!1;){if(F.string+=H+`
`,H.charAt(0)==="#"){F.comments+=H+`
`;continue}if((k=H.match(E))&&(F.gamma=parseFloat(k[1])),(k=H.match(L))&&(F.exposure=parseFloat(k[1])),(k=H.match(R))&&(F.valid|=2,F.format=k[1]),(k=H.match(A))&&(F.valid|=4,F.height=parseInt(k[1],10),F.width=parseInt(k[2],10)),F.valid&2&&F.valid&4)break}return F.valid&2||i(3,"missing format specifier"),F.valid&4||i(3,"missing image size specifier"),F},m=function(T,x,E){const L=x;if(L<8||L>32767||T[0]!==2||T[1]!==2||T[2]&128)return new Uint8Array(T);L!==(T[2]<<8|T[3])&&i(3,"wrong scanline width");const R=new Uint8Array(4*x*E);R.length||i(4,"unable to allocate buffer space");let A=0,F=0;const H=4*L,k=new Uint8Array(4),W=new Uint8Array(H);let ce=E;for(;ce>0&&F<T.byteLength;){F+4>T.byteLength&&i(1),k[0]=T[F++],k[1]=T[F++],k[2]=T[F++],k[3]=T[F++],(k[0]!=2||k[1]!=2||(k[2]<<8|k[3])!=L)&&i(3,"bad rgbe scanline format");let q=0,I;for(;q<H&&F<T.byteLength;){I=T[F++];const b=I>128;if(b&&(I-=128),(I===0||q+I>H)&&i(3,"bad scanline data"),b){const V=T[F++];for(let j=0;j<I;j++)W[q++]=V}else W.set(T.subarray(F,F+I),q),q+=I,F+=I}const $=L;for(let b=0;b<$;b++){let V=0;R[A]=W[b+V],V+=L,R[A+1]=W[b+V],V+=L,R[A+2]=W[b+V],V+=L,R[A+3]=W[b+V],A+=4}ce--}return R},p=function(T,x,E,L){const R=T[x+3],A=Math.pow(2,R-128)/255;E[L+0]=T[x+0]*A,E[L+1]=T[x+1]*A,E[L+2]=T[x+2]*A,E[L+3]=1},S=function(T,x,E,L){const R=T[x+3],A=Math.pow(2,R-128)/255;E[L+0]=Jt.toHalfFloat(Math.min(T[x+0]*A,65504)),E[L+1]=Jt.toHalfFloat(Math.min(T[x+1]*A,65504)),E[L+2]=Jt.toHalfFloat(Math.min(T[x+2]*A,65504)),E[L+3]=Jt.toHalfFloat(1)},g=new Uint8Array(e);g.pos=0;const _=h(g),C=_.width,w=_.height,M=m(g.subarray(g.pos),C,w);let z,N,O;switch(this.type){case Mn:O=M.length/4;const T=new Float32Array(O*4);for(let E=0;E<O;E++)p(M,E*4,T,E*4);z=T,N=Mn;break;case $e:O=M.length/4;const x=new Uint16Array(O*4);for(let E=0;E<O;E++)S(M,E*4,x,E*4);z=x,N=$e;break;default:throw new Error("THREE.RGBELoader: Unsupported type: "+this.type)}return{width:C,height:w,data:z,header:_.string,gamma:_.gamma,exposure:_.exposure,type:N}}setDataType(e){return this.type=e,this}load(e,t,o,n){function s(i,r){switch(i.type){case Mn:case $e:i.colorSpace=nt,i.minFilter=bt,i.magFilter=bt,i.generateMipmaps=!1,i.flipY=!0;break}t&&t(i,r)}return super.load(e,s,o,n)}}const Wt={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class _t{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const ha=new Bo(-1,1,1,-1,0,1);class ma extends mt{constructor(){super(),this.setAttribute("position",new co([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new co([0,2,0,0,2,0],2))}}const pa=new ma;class fn{constructor(e){this._mesh=new U(pa,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,ha)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class Zo extends _t{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof Re?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=tt.clone(e.uniforms),this.material=new Re({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new fn(this.material)}render(e,t,o){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=o.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class To extends _t{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,o){const n=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let i,r;this.inverse?(i=0,r=1):(i=1,r=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),s.buffers.stencil.setFunc(n.ALWAYS,i,4294967295),s.buffers.stencil.setClear(r),s.buffers.stencil.setLocked(!0),e.setRenderTarget(o),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(n.EQUAL,1,4294967295),s.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),s.buffers.stencil.setLocked(!0)}}class fa extends _t{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class ga{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const o=e.getSize(new re);this._width=o.width,this._height=o.height,t=new Tt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:$e}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Zo(Wt),this.copyPass.material.blending=ot,this.clock=new Go}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const t=this.renderer.getRenderTarget();let o=!1;for(let n=0,s=this.passes.length;n<s;n++){const i=this.passes[n];if(i.enabled!==!1){if(i.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),i.render(this.renderer,this.writeBuffer,this.readBuffer,e,o),i.needsSwap){if(o){const r=this.renderer.getContext(),c=this.renderer.state.buffers.stencil;c.setFunc(r.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),c.setFunc(r.EQUAL,1,4294967295)}this.swapBuffers()}To!==void 0&&(i instanceof To?o=!0:i instanceof fa&&(o=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new re);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const o=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(o,n),this.renderTarget2.setSize(o,n);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(o,n)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class va extends _t{constructor(e,t,o=null,n=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=o,this.clearColor=n,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new fe}render(e,t,o){const n=e.autoClear;e.autoClear=!1;let s,i;this.overrideMaterial!==null&&(i=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:o),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=i),e.autoClear=n}}const on={defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new re},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new ut},cameraProjectionMatrixInverse:{value:new ut},cameraWorldMatrix:{value:new ut},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new P(-1,-1,-1)},sceneBoxMax:{value:new P(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;		
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif
		
		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {  
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {   
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}
		
		void main() {
			float depth = getDepth(vUv.xy);
			if (depth >= 1.0) {
				discard;
				return;
			}
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif
			
			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {
				
				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w); 
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));
				
				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));
				
				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);	

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}		

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);		
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},sn={defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},Cn={uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function xa(a=5){const e=Math.floor(a)%2===0?Math.floor(a)+1:Math.floor(a),t=ya(e),o=t.length,n=new Uint8Array(o*4);for(let i=0;i<o;++i){const r=t[i],c=2*Math.PI*r/o,u=new P(Math.cos(c),Math.sin(c),0).normalize();n[i*4]=(u.x*.5+.5)*255,n[i*4+1]=(u.y*.5+.5)*255,n[i*4+2]=127,n[i*4+3]=255}const s=new Ho(n,e,e);return s.wrapS=je,s.wrapT=je,s.needsUpdate=!0,s}function ya(a){const e=Math.floor(a)%2===0?Math.floor(a)+1:Math.floor(a),t=e*e,o=Array(t).fill(0);let n=Math.floor(e/2),s=e-1;for(let i=1;i<=t;){if(n===-1&&s===e?(s=e-2,n=0):(s===e&&(s=0),n<0&&(n=e-1)),o[n*e+s]!==0){s-=2,n++;continue}else o[n*e+s]=i++;s++,n--}return o}const an={defines:{SAMPLES:16,SAMPLE_VECTORS:Qo(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new re},cameraProjectionMatrixInverse:{value:new ut},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;
		
		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}
		
		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1    
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1    
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);
			
			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;
		
			denoised += w * neighborColor;
			totalWeight += w;
		}
		
		void main() {
			float depth = getDepth(vUv.xy);	
			vec3 viewNormal = getViewNormal(vUv);	
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);
		
			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}
		
			if (totalWeight > 0.) { 
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Qo(a,e,t){const o=Sa(a,e,t);let n="vec3[SAMPLES](";for(let s=0;s<a;s++){const i=o[s];n+=`vec3(${i.x}, ${i.y}, ${i.z})${s<a-1?",":")"}`}return n}function Sa(a,e,t){const o=[];for(let n=0;n<a;n++){const s=2*Math.PI*e*n/a,i=Math.pow(n/(a-1),t);o.push(new P(Math.cos(s),Math.sin(s),i))}return o}class wa{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}dot(e,t,o){return e[0]*t+e[1]*o}dot3(e,t,o,n){return e[0]*t+e[1]*o+e[2]*n}dot4(e,t,o,n,s){return e[0]*t+e[1]*o+e[2]*n+e[3]*s}noise(e,t){let o,n,s;const i=.5*(Math.sqrt(3)-1),r=(e+t)*i,c=Math.floor(e+r),u=Math.floor(t+r),l=(3-Math.sqrt(3))/6,d=(c+u)*l,h=c-d,m=u-d,p=e-h,S=t-m;let g,_;p>S?(g=1,_=0):(g=0,_=1);const C=p-g+l,w=S-_+l,M=p-1+2*l,z=S-1+2*l,N=c&255,O=u&255,T=this.perm[N+this.perm[O]]%12,x=this.perm[N+g+this.perm[O+_]]%12,E=this.perm[N+1+this.perm[O+1]]%12;let L=.5-p*p-S*S;L<0?o=0:(L*=L,o=L*L*this.dot(this.grad3[T],p,S));let R=.5-C*C-w*w;R<0?n=0:(R*=R,n=R*R*this.dot(this.grad3[x],C,w));let A=.5-M*M-z*z;return A<0?s=0:(A*=A,s=A*A*this.dot(this.grad3[E],M,z)),70*(o+n+s)}noise3d(e,t,o){let n,s,i,r;const u=(e+t+o)*.3333333333333333,l=Math.floor(e+u),d=Math.floor(t+u),h=Math.floor(o+u),m=1/6,p=(l+d+h)*m,S=l-p,g=d-p,_=h-p,C=e-S,w=t-g,M=o-_;let z,N,O,T,x,E;C>=w?w>=M?(z=1,N=0,O=0,T=1,x=1,E=0):C>=M?(z=1,N=0,O=0,T=1,x=0,E=1):(z=0,N=0,O=1,T=1,x=0,E=1):w<M?(z=0,N=0,O=1,T=0,x=1,E=1):C<M?(z=0,N=1,O=0,T=0,x=1,E=1):(z=0,N=1,O=0,T=1,x=1,E=0);const L=C-z+m,R=w-N+m,A=M-O+m,F=C-T+2*m,H=w-x+2*m,k=M-E+2*m,W=C-1+3*m,ce=w-1+3*m,q=M-1+3*m,I=l&255,$=d&255,b=h&255,V=this.perm[I+this.perm[$+this.perm[b]]]%12,j=this.perm[I+z+this.perm[$+N+this.perm[b+O]]]%12,ne=this.perm[I+T+this.perm[$+x+this.perm[b+E]]]%12,oe=this.perm[I+1+this.perm[$+1+this.perm[b+1]]]%12;let G=.6-C*C-w*w-M*M;G<0?n=0:(G*=G,n=G*G*this.dot3(this.grad3[V],C,w,M));let se=.6-L*L-R*R-A*A;se<0?s=0:(se*=se,s=se*se*this.dot3(this.grad3[j],L,R,A));let ve=.6-F*F-H*H-k*k;ve<0?i=0:(ve*=ve,i=ve*ve*this.dot3(this.grad3[ne],F,H,k));let ue=.6-W*W-ce*ce-q*q;return ue<0?r=0:(ue*=ue,r=ue*ue*this.dot3(this.grad3[oe],W,ce,q)),32*(n+s+i+r)}noise4d(e,t,o,n){const s=this.grad4,i=this.simplex,r=this.perm,c=(Math.sqrt(5)-1)/4,u=(5-Math.sqrt(5))/20;let l,d,h,m,p;const S=(e+t+o+n)*c,g=Math.floor(e+S),_=Math.floor(t+S),C=Math.floor(o+S),w=Math.floor(n+S),M=(g+_+C+w)*u,z=g-M,N=_-M,O=C-M,T=w-M,x=e-z,E=t-N,L=o-O,R=n-T,A=x>E?32:0,F=x>L?16:0,H=E>L?8:0,k=x>R?4:0,W=E>R?2:0,ce=L>R?1:0,q=A+F+H+k+W+ce,I=i[q][0]>=3?1:0,$=i[q][1]>=3?1:0,b=i[q][2]>=3?1:0,V=i[q][3]>=3?1:0,j=i[q][0]>=2?1:0,ne=i[q][1]>=2?1:0,oe=i[q][2]>=2?1:0,G=i[q][3]>=2?1:0,se=i[q][0]>=1?1:0,ve=i[q][1]>=1?1:0,ue=i[q][2]>=1?1:0,ie=i[q][3]>=1?1:0,Pe=x-I+u,B=E-$+u,te=L-b+u,Q=R-V+u,K=x-j+2*u,xe=E-ne+2*u,me=L-oe+2*u,ae=R-G+2*u,Te=x-se+3*u,ge=E-ve+3*u,be=L-ue+3*u,ke=R-ie+3*u,Ne=x-1+4*u,Ke=E-1+4*u,Ye=L-1+4*u,Be=R-1+4*u,Xe=g&255,Oe=_&255,ze=C&255,_e=w&255,kt=r[Xe+r[Oe+r[ze+r[_e]]]]%32,$t=r[Xe+I+r[Oe+$+r[ze+b+r[_e+V]]]]%32,at=r[Xe+j+r[Oe+ne+r[ze+oe+r[_e+G]]]]%32,Zt=r[Xe+se+r[Oe+ve+r[ze+ue+r[_e+ie]]]]%32,ft=r[Xe+1+r[Oe+1+r[ze+1+r[_e+1]]]]%32;let rt=.6-x*x-E*E-L*L-R*R;rt<0?l=0:(rt*=rt,l=rt*rt*this.dot4(s[kt],x,E,L,R));let Ce=.6-Pe*Pe-B*B-te*te-Q*Q;Ce<0?d=0:(Ce*=Ce,d=Ce*Ce*this.dot4(s[$t],Pe,B,te,Q));let Fe=.6-K*K-xe*xe-me*me-ae*ae;Fe<0?h=0:(Fe*=Fe,h=Fe*Fe*this.dot4(s[at],K,xe,me,ae));let Ze=.6-Te*Te-ge*ge-be*be-ke*ke;Ze<0?m=0:(Ze*=Ze,m=Ze*Ze*this.dot4(s[Zt],Te,ge,be,ke));let Qe=.6-Ne*Ne-Ke*Ke-Ye*Ye-Be*Be;return Qe<0?p=0:(Qe*=Qe,p=Qe*Qe*this.dot4(s[ft],Ne,Ke,Ye,Be)),27*(l+d+h+m+p)}}class qe extends _t{constructor(e,t,o,n,s,i,r){super(),this.width=o!==void 0?o:512,this.height=n!==void 0?n:512,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=xa(),this.pdNoiseTexture=this.generateNoise(),this.gtaoRenderTarget=new Tt(this.width,this.height,{type:$e}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new Re({defines:Object.assign({},on.defines),uniforms:tt.clone(on.uniforms),vertexShader:on.vertexShader,fragmentShader:on.fragmentShader,blending:ot,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new zs,this.normalMaterial.blending=ot,this.pdMaterial=new Re({defines:Object.assign({},an.defines),uniforms:tt.clone(an.uniforms),vertexShader:an.vertexShader,fragmentShader:an.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new Re({defines:Object.assign({},sn.defines),uniforms:tt.clone(sn.uniforms),vertexShader:sn.vertexShader,fragmentShader:sn.fragmentShader,blending:ot}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new Re({uniforms:tt.clone(Wt.uniforms),vertexShader:Wt.vertexShader,fragmentShader:Wt.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:ho,blendDst:tn,blendEquation:en,blendSrcAlpha:uo,blendDstAlpha:tn,blendEquationAlpha:en}),this.blendMaterial=new Re({uniforms:tt.clone(Cn.uniforms),vertexShader:Cn.vertexShader,fragmentShader:Cn.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:ks,blendSrc:ho,blendDst:tn,blendEquation:en,blendSrcAlpha:uo,blendDstAlpha:tn,blendEquationAlpha:en}),this.fsQuad=new fn(null),this.originalClearColor=new fe,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),i!==void 0&&this.updateGtaoMaterial(i),r!==void 0&&this.updatePdMaterial(r)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this.fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Bs,this.depthTexture.format=Us,this.depthTexture.type=Gs,this.normalRenderTarget=new Tt(this.width,this.height,{minFilter:dn,magFilter:dn,type:$e,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);const o=this.normalTexture?1:0,n=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=o,this.gtaoMaterial.defines.DEPTH_SWIZZLING=n,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=o,this.pdMaterial.defines.DEPTH_SWIZZLING=n,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Qo(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,o){switch(this._renderGBuffer&&(this.overrideVisibility(),this.renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this.restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this.renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case qe.OUTPUT.Off:break;case qe.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=ot,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case qe.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=ot,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case qe.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=ot,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case qe.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case qe.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=ot,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case qe.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=ot,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}renderPass(e,t,o,n,s){e.getClearColor(this.originalClearColor);const i=e.getClearAlpha(),r=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,n!=null&&(e.setClearColor(n),e.setClearAlpha(s||0),e.clear()),this.fsQuad.material=t,this.fsQuad.render(e),e.autoClear=r,e.setClearColor(this.originalClearColor),e.setClearAlpha(i)}renderOverride(e,t,o,n,s){e.getClearColor(this.originalClearColor);const i=e.getClearAlpha(),r=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,n=t.clearColor||n,s=t.clearAlpha||s,n!=null&&(e.setClearColor(n),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=r,e.setClearColor(this.originalClearColor),e.setClearAlpha(i)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}overrideVisibility(){const e=this.scene,t=this._visibilityCache;e.traverse(function(o){t.set(o,o.visible),(o.isPoints||o.isLine)&&(o.visible=!1)})}restoreVisibility(){const e=this.scene,t=this._visibilityCache;e.traverse(function(o){const n=t.get(o);o.visible=n}),t.clear()}generateNoise(e=64){const t=new wa,o=e*e*4,n=new Uint8Array(o);for(let i=0;i<e;i++)for(let r=0;r<e;r++){const c=i,u=r;n[(i*e+r)*4]=(t.noise(c,u)*.5+.5)*255,n[(i*e+r)*4+1]=(t.noise(c+e,u)*.5+.5)*255,n[(i*e+r)*4+2]=(t.noise(c,u+e)*.5+.5)*255,n[(i*e+r)*4+3]=(t.noise(c+e,u+e)*.5+.5)*255}const s=new Ho(n,e,e,Hs,Vs);return s.wrapS=je,s.wrapT=je,s.needsUpdate=!0,s}}qe.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};const Ta={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new fe(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class zt extends _t{constructor(e,t,o,n){super(),this.strength=t!==void 0?t:1,this.radius=o,this.threshold=n,this.resolution=e!==void 0?new re(e.x,e.y):new re(256,256),this.clearColor=new fe(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),i=Math.round(this.resolution.y/2);this.renderTargetBright=new Tt(s,i,{type:$e}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let d=0;d<this.nMips;d++){const h=new Tt(s,i,{type:$e});h.texture.name="UnrealBloomPass.h"+d,h.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(h);const m=new Tt(s,i,{type:$e});m.texture.name="UnrealBloomPass.v"+d,m.texture.generateMipmaps=!1,this.renderTargetsVertical.push(m),s=Math.round(s/2),i=Math.round(i/2)}const r=Ta;this.highPassUniforms=tt.clone(r.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Re({uniforms:this.highPassUniforms,vertexShader:r.vertexShader,fragmentShader:r.fragmentShader}),this.separableBlurMaterials=[];const c=[3,5,7,9,11];s=Math.round(this.resolution.x/2),i=Math.round(this.resolution.y/2);for(let d=0;d<this.nMips;d++)this.separableBlurMaterials.push(this.getSeparableBlurMaterial(c[d])),this.separableBlurMaterials[d].uniforms.invSize.value=new re(1/s,1/i),s=Math.round(s/2),i=Math.round(i/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;const l=Wt;this.copyUniforms=tt.clone(l.uniforms),this.blendMaterial=new Re({uniforms:this.copyUniforms,vertexShader:l.vertexShader,fragmentShader:l.fragmentShader,blending:Xt,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new fe,this.oldClearAlpha=1,this.basic=new Ae,this.fsQuad=new fn(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let o=Math.round(e/2),n=Math.round(t/2);this.renderTargetBright.setSize(o,n);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(o,n),this.renderTargetsVertical[s].setSize(o,n),this.separableBlurMaterials[s].uniforms.invSize.value=new re(1/o,1/n),o=Math.round(o/2),n=Math.round(n/2)}render(e,t,o,n,s){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();const i=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=o.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=o.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let r=this.renderTargetBright;for(let c=0;c<this.nMips;c++)this.fsQuad.material=this.separableBlurMaterials[c],this.separableBlurMaterials[c].uniforms.colorTexture.value=r.texture,this.separableBlurMaterials[c].uniforms.direction.value=zt.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[c]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[c].uniforms.colorTexture.value=this.renderTargetsHorizontal[c].texture,this.separableBlurMaterials[c].uniforms.direction.value=zt.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[c]),e.clear(),this.fsQuad.render(e),r=this.renderTargetsVertical[c];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(o),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=i}getSeparableBlurMaterial(e){const t=[];for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(e*e))/e);return new Re({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new re(.5,.5)},direction:{value:new re(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new Re({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}zt.BlurDirectionX=new re(1,0);zt.BlurDirectionY=new re(0,1);const Ma={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class ba extends _t{constructor(){super();const e=Ma;this.uniforms=tt.clone(e.uniforms),this.material=new js({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new fn(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,o){this.uniforms.tDiffuse.value=o.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},On.getTransfer(this._outputColorSpace)===Ws&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Ks?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Ys?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Xs?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Vo?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===qs?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===$s?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Zs&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}function _a(a){let e=a>>>0;return function(){e|=0,e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}function Ea(){const a=new Float32Array([-.022,0,0,.022,0,0,-.015,.11,.012,.015,.11,.012,0,.24,.036]),e=new Float32Array([0,.2,.98,0,.2,.98,0,.35,.94,0,.35,.94,0,.55,.83]),t=[0,1,2,1,3,2,2,3,4],o=new mt;return o.setAttribute("position",new it(a,3)),o.setAttribute("normal",new it(e,3)),o.setIndex(t),o}function Aa(a,e,t,o,n,s){const i=n-t,r=s-o,c=a-t,u=e-o,l=i*i+r*r,d=l>0?Math.max(0,Math.min(1,(c*i+u*r)/l)):0,h=a-(t+d*i),m=e-(o+d*r);return h*h+m*m}function Ca({count:a=5500,standPos:e={x:4.45,z:1.55}}={}){const t=Ea(),o={uTime:{value:0},uWindStrength:{value:1},uSnowFactor:{value:0},uAutumnFactor:{value:0},uSpringFactor:{value:0},uSunDir:{value:new P(0,.8,.6)},uSunColor:{value:new fe(16774368)},uCloudiness:{value:.1}},n=new ye({color:16777215,roughness:.82,metalness:0,side:Rt});n.onBeforeCompile=u=>{u.uniforms.uTime=o.uTime,u.uniforms.uWindStrength=o.uWindStrength,u.uniforms.uSnowFactor=o.uSnowFactor,u.uniforms.uAutumnFactor=o.uAutumnFactor,u.uniforms.uSpringFactor=o.uSpringFactor,u.uniforms.uSunDir=o.uSunDir,u.uniforms.uSunColor=o.uSunColor,u.uniforms.uCloudiness=o.uCloudiness,u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uWindStrength;
        uniform float uSnowFactor;
        varying float vBladeH;
        varying vec3 vWorldPos;`).replace("#include <begin_vertex>",`#include <begin_vertex>
        vBladeH = clamp(position.y / 0.24, 0.0, 1.0);
        transformed.y *= (1.0 - 0.68 * uSnowFactor);
        vec4 instOrigin = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float wave = sin(uTime * 2.1 + instOrigin.x * 0.55 + instOrigin.z * 0.42);
        float gust = 0.42 * sin(uTime * 3.7 - instOrigin.x * 0.9 + instOrigin.z * 0.65);
        float sway = (wave + gust) * uWindStrength * (1.0 - 0.55 * uSnowFactor);
        float bend = vBladeH * vBladeH;
        transformed.x += sway * 0.072 * bend;
        transformed.z += cos(uTime * 1.7 + instOrigin.z * 0.6) * 0.036 * bend * uWindStrength;
        vWorldPos = (instanceMatrix * vec4(transformed, 1.0)).xyz;`),u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uSnowFactor;
        uniform float uAutumnFactor;
        uniform float uSpringFactor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uCloudiness;
        varying float vBladeH;
        varying vec3 vWorldPos;`).replace("#include <color_fragment>",`#include <color_fragment>
        float rootAO = mix(0.38, 1.0, smoothstep(0.0, 0.58, vBladeH));
        vec3 summerTint = mix(vec3(0.11, 0.18, 0.07), vec3(0.22, 0.34, 0.12), vBladeH);
        vec3 springTint = mix(vec3(0.17, 0.28, 0.09), vec3(0.32, 0.46, 0.15), vBladeH);
        vec3 autumnTint = mix(vec3(0.28, 0.20, 0.08), vec3(0.56, 0.40, 0.14), vBladeH);
        vec3 grassCol = mix(summerTint, springTint, uSpringFactor);
        grassCol = mix(grassCol, autumnTint, uAutumnFactor);
        vec3 snowTint = mix(vec3(0.74, 0.84, 0.96), vec3(0.96, 0.98, 1.0), vBladeH);
        diffuseColor.rgb *= mix(grassCol, snowTint, uSnowFactor * (0.55 + 0.45 * vBladeH)) * rootAO;
        float glint = pow(max(0.0001, fract(sin(dot(floor(vWorldPos.xz * 26.0), vec2(12.9898, 78.233))) * 43758.5453)), 16.0);
        diffuseColor.rgb += vec3(0.55, 0.65, 0.80) * glint * uSnowFactor * max(0.0, uSunDir.y);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        vec3 gViewDir = normalize(cameraPosition - vWorldPos);
        float backScatter = pow(max(0.0001, dot(-gViewDir, normalize(uSunDir))), 3.0);
        float sunUp = smoothstep(0.0, 0.24, uSunDir.y);
        float tipGlow = smoothstep(0.18, 1.0, vBladeH);
        float sssMask = backScatter * sunUp * tipGlow * (1.0 - uSnowFactor) * (1.0 - uCloudiness * 0.78);
        totalEmissiveRadiance += uSunColor * vec3(0.38, 0.52, 0.12) * sssMask * 0.85;`)};const s=new Io(t,n,a);s.receiveShadow=!0,s.castShadow=!1;const i=new Gn,r=new fe;function c(u=[{x:0,z:0}]){const l=u&&u.length>0?u:[{x:0,z:0}];let d=-3.4,h=4.8,m=-3.4,p=3.4;for(const N of l)d=Math.min(d,N.x-3.4),h=Math.max(h,N.x+4.8),m=Math.min(m,N.z-3.4),p=Math.max(p,N.z+3.4);const S=(d+h)*.5,g=(m+p)*.5,_=(h-d)*.52,C=(p-m)*.52,w=_a(421337);let M=0,z=0;for(;M<a&&z<a*10;){z+=1;const N=Math.sqrt(w()),O=w()*Math.PI*2;if(N>.55&&w()>(1-N)/.45)continue;const T=S+Math.cos(O)*_*N,x=g+Math.sin(O)*C*N;let E=!1;for(let W=0;W<l.length;W+=1){const ce=l[W];if(Math.abs(T-ce.x)<1.88&&Math.abs(x-ce.z)<1.88){E=!0;break}}if(E||Math.hypot(T-e.x,x-e.z)<.85||Aa(T,x,1.72,.56,e.x,e.z)<.055)continue;i.position.set(T,0,x),i.rotation.set((w()-.5)*.18,w()*Math.PI*2,(w()-.5)*.18);const L=N>.55?1-(N-.55)/.45:1,R=(.55+w()*.7)*(.25+.75*L),A=.75+w()*.5;i.scale.set(A,R,A),i.updateMatrix(),s.setMatrixAt(M,i.matrix);const F=.24+(w()-.5)*.05,H=.42+w()*.2,k=.36+w()*.16;r.setHSL(F,H,k),s.setColorAt(M,r),M+=1}s.count=M,s.instanceMatrix.needsUpdate=!0,s.instanceColor&&(s.instanceColor.needsUpdate=!0)}return c([{x:0,z:0}]),{mesh:s,setExclusions:c,update(u,l=1,d={},h=null,m=null,p=.1){o.uTime.value=u,o.uWindStrength.value=l,o.uSnowFactor.value=d.snowFactor??0,o.uAutumnFactor.value=d.autumnFactor??0,o.uSpringFactor.value=d.springFactor??0,h&&o.uSunDir.value.copy(h),m&&o.uSunColor.value.copy(m),o.uCloudiness.value=p}}}function Da(){const a=document.createElement("canvas");a.width=128,a.height=64;const e=a.getContext("2d");e.fillStyle="#181a1f",e.fillRect(0,0,128,64);for(let o=0;o<128;o+=8)e.fillStyle="#2d323b",e.fillRect(o,0,4,64),e.fillStyle="#0c0d10",e.fillRect(o+4,0,4,64);const t=new pt(a);return t.wrapS=je,t.wrapT=je,t.repeat.set(36,1),t}function Pa(){const a=document.createElement("canvas");a.width=256,a.height=128;const e=a.getContext("2d");e.fillStyle="#151921",e.fillRect(0,0,256,128),e.strokeStyle="#38bdf8",e.lineWidth=4,e.strokeRect(8,8,240,112),e.fillStyle="#38bdf8",e.font="bold 24px monospace",e.fillText("LiFePO4 12.8V",22,48),e.fillStyle="#e2e8f0",e.font="18px monospace",e.fillText("20Ah  256Wh",22,80),e.fillStyle="#94a3b8",e.font="14px monospace",e.fillText("BMS PROTECTED",22,104);const t=new pt(a);return t.colorSpace=Le,t}function He(a,e,t=.0045){const o=new jo(a.map(r=>new P(...r)),!1,"catmullrom",.2),n=new Wo(o,28,t,6,!1),s=new ye({color:e,roughness:.55,metalness:.1}),i=new U(n,s);return i.castShadow=!0,i}function Ra({position:a=new P(4.45,0,1.55),rotationY:e=-.48}={}){const t=new Me;t.name="Electronics_Stand_Root";const o=new Me;o.position.copy(a),o.rotation.y=e,t.add(o);const n=new ye({color:6583435,metalness:.78,roughness:.35}),s=new ye({color:3359061,metalness:.65,roughness:.42}),i=new ye({color:13358561,metalness:.72,roughness:.36}),r=new ye({color:9146003,roughness:.9,metalness:.05}),c=new U(new Ee(1.06,.11,.72),r);c.position.set(0,.055,0),c.receiveShadow=!0,c.castShadow=!0,o.add(c);for(const te of[-.3,.3]){const Q=new U(new Ee(.055,.8,.055),n);Q.position.set(te,.5,-.04),Q.castShadow=!0,Q.receiveShadow=!0,o.add(Q);const K=new U(new Ee(.14,.018,.14),n);K.position.set(te,.119,-.04),K.receiveShadow=!0,o.add(K)}const u=1.32,l=.84,d=.92,h=.28,m=.022,p=new Me;p.position.set(0,u,-.02),o.add(p);const S=new U(new Ee(l,d,m),s);S.position.set(0,0,-h/2+m/2),S.castShadow=!0,S.receiveShadow=!0,p.add(S);const g=new U(new Ee(m,d,h),s);g.position.set(-l/2+m/2,0,0),g.castShadow=!0,g.receiveShadow=!0,p.add(g);const _=new U(new Ee(m,d,h),s);_.position.set(l/2-m/2,0,0),_.castShadow=!0,_.receiveShadow=!0,p.add(_);const C=new U(new Ee(l+.04,m,h+.04),s);C.position.set(0,d/2-m/2,.01),C.castShadow=!0,C.receiveShadow=!0,p.add(C);const w=new U(new Ee(l,m,h),s);w.position.set(0,-d/2+m/2,0),w.castShadow=!0,w.receiveShadow=!0,p.add(w);const M=new U(new Ee(l-.08,d-.08,.012),i);M.position.set(0,0,-h/2+m+.016),M.receiveShadow=!0,p.add(M);const z=new Me;z.position.set(-l/2+.015,0,h/2),z.rotation.y=-2.05,p.add(z);const N=new U(new Ee(l-.04,d-.04,.01),new We({color:14412542,transparent:!0,opacity:.24,roughness:.08,metalness:.05}));N.position.set((l-.04)/2,0,0),z.add(N);const O=-h/2+m+.032,T=new Hn,x=(te,Q,K,xe,me,ae=.014,Te=1447964)=>{const ge=T.load(`./textures/boards/${te}`);ge.colorSpace=Le,ge.anisotropy=4;const be=new Me;be.position.set(Q,K,O+ae/2);const ke=new U(new Ee(xe*.96,me*.96,ae),new ye({color:Te,roughness:.65,metalness:.18}));ke.castShadow=!0,ke.receiveShadow=!0,be.add(ke);const Ne=new U(new un(xe,me),new ye({map:ge,transparent:!0,alphaTest:.35,roughness:.42,metalness:.12}));return Ne.position.z=ae/2+.001,Ne.receiveShadow=!0,be.add(Ne),p.add(be),be};x("esp32.png",-.23,.29,.24,.24/1.8315,.016,1382428),x("rtc.png",0,.3,.14,.14/1.7281,.014,867174),x("ina219.png",0,.12,.105,.105/1.1163,.014,672885),x("driver.png",-.26,.11,.115,.115/1.3227,.014,1579035),x("driver.png",-.13,.11,.115,.115/1.3227,.014,1579035),x("mppt.png",.21,.06,.21,.21/1.1257,.036,26282),x("lm2596.png",-.14,-.04,.165,.165/2.0328,.018,867174);const E=new Me;E.position.set(.21,.28,O+.01),p.add(E);const L=new U(new Ee(.21,.13,.018),new ye({color:988970,roughness:.5,metalness:.2}));L.castShadow=!0,E.add(L);const R=document.createElement("canvas");R.width=256,R.height=128;const A=R.getContext("2d"),F=new pt(R);F.colorSpace=Le,F.minFilter=bt;const H=new U(new un(.185,.096),new Ae({map:F,toneMapped:!1}));H.name="OLED_Screen",H.position.set(0,0,.0105),E.add(H);const k=new Me;k.position.set(-.16,-.31,-.02),p.add(k);const W=new U(new Ee(.32,.2,.15),new ye({color:1976635,roughness:.6,metalness:.2}));W.castShadow=!0,W.receiveShadow=!0,k.add(W);const ce=new U(new un(.24,.12),new ye({map:Pa(),roughness:.5}));ce.position.set(0,0,.076),k.add(ce);const q=new U(new Ot(.014,.014,.025,12),new ye({color:14427686,roughness:.4}));q.position.set(.11,.11,.03),k.add(q);const I=new U(new Ot(.014,.014,.025,12),new ye({color:592139,roughness:.4}));I.position.set(-.11,.11,.03),k.add(I);const $=new U(new Ee(.24,.08,.06),new ye({color:6583435,roughness:.55}));$.position.set(.2,-.27,O+.03),$.castShadow=!0,p.add($);const b=O+.018;p.add(He([[.22,-.23,b+.01],[.22,-.13,b+.015],[.22,-.025,b]],14427686),He([[.2,-.23,b+.01],[.2,-.13,b+.015],[.2,-.025,b]],1579035),He([[-.05,-.195,.01],[.03,-.145,b+.025],[.13,-.115,b+.015],[.174,-.025,b]],15680580),He([[-.27,-.195,.01],[-.25,-.145,.005],[-.03,-.13,b+.02],[.11,-.105,b+.015],[.154,-.025,b]],2565930),He([[.268,-.025,b],[.268,-.08,b+.01],[.08,-.08,b+.01],[.08,.165,b+.01],[.008,.153,b]],16096779),He([[-.008,.153,b],[-.058,.18,b+.01],[-.062,.032,b+.01],[-.215,.022,b+.01],[-.215,-.008,b]],15357964),He([[-.064,-.008,b],[-.064,.038,b+.015],[-.34,.038,b+.015],[-.34,.205,b+.01],[-.32,.232,b]],3900150),He([[-.13,.232,b],[-.095,.265,b+.012],[-.064,.29,b]],2278750),He([[.064,.29,b],[.085,.29,b+.012],[.106,.29,b]],440020),He([[-.04,.264,b],[-.058,.215,b+.01],[-.058,.065,b+.01],[-.006,.081,b]],1357990),He([[-.26,.232,b],[-.26,.19,b+.012],[-.26,.148,b]],11032055),He([[-.18,.232,b],[-.155,.19,b+.012],[-.13,.148,b]],15485081));const j=new P(.2,-d/2-.01,-.02).clone().add(new P(0,u,0));j.applyAxisAngle(new P(0,1,0),e).add(a);const ne=new P(.2,.032,.18).applyAxisAngle(new P(0,1,0),e).add(a),oe=[new P(.08,1.5,.06),new P(.11,.95,.08),new P(.15,.24,.12),new P(.38,.148,.18),new P(1.66,.148,.54),new P(1.88,.032,.62),new P(3.15,.032,1.08),ne,new P(j.x,.35,j.z),new P(j.x,j.y+.04,j.z)],G=new jo(oe,!1,"catmullrom",.22),se=Da(),ve=new Wo(G,96,.026,12,!1),ue=new ye({color:2106154,map:se,bumpMap:se,bumpScale:.008,roughness:.72,metalness:.12}),ie=new U(ve,ue);ie.castShadow=!0,ie.receiveShadow=!0,t.add(ie);for(const te of[1.28,.85,.42]){const Q=new U(new Qs(.115,.009,8,24),n);Q.rotation.x=Math.PI/2,Q.position.set(0,te,0),t.add(Q)}let Pe=-1;function B({modeLabel:te="SEAS-4",timeStr:Q="12:00",statusTag:K="SLEEP",azimuthDeg:xe=0,tiltDeg:me=0,grossPowerW:ae=0,motorPowerW:Te=0,netPowerW:ge=0,irradiance:be=0,cellTemp:ke=20,batterySoc:Ne=78,batteryVoltage:Ke=13.1,batteryCurrentA:Ye=0}){A.fillStyle="#03080d",A.fillRect(0,0,256,128),A.fillStyle="#0d1a24",A.fillRect(0,0,256,24),A.fillStyle="#fde047",A.font="bold 13px monospace",A.fillText(te,6,17),A.fillText(Q,78,17),A.fillStyle=K==="SLEEP"?"#34d399":"#fb923c",A.fillText(K,134,17),A.fillStyle="#fde047",A.fillText(`${Math.round(Ne)}%`,212,17),A.fillStyle="#0ea5e9",A.fillRect(0,24,256,2),A.fillStyle="#38f8e2",A.font="bold 14px monospace";const Be=xe>=0?"+":"";A.fillText(`AZ:${Be}${xe.toFixed(1)}°`,8,46),A.fillText(`TILT:${me.toFixed(1)}°`,130,46),A.fillStyle="#7dd3fc",A.fillText(`GEN:${Math.round(ae)}W`,8,70),A.fillStyle=Te>=.5?"#fda4af":"#34d399";const Xe=Te<.1?"0":Math.round(Te);A.fillText(`MOT:-${Xe}W`,130,70),A.fillStyle="#34d399",A.fillText(`NET:${Math.round(ge)}W`,8,94),A.fillStyle="#a5f3fc",A.fillText(`It:${Math.round(be)}`,130,94);const Oe=Ye>=0?"+":"";A.fillStyle="#a5f3fc",A.font="13px monospace",A.fillText(`BAT:${Ke.toFixed(1)}V ${Oe}${Ye.toFixed(1)}A`,8,117),A.fillText(`Tc:${ke.toFixed(0)}C`,184,117),F.needsUpdate=!0}return B({}),{root:t,updateOLED(te,Q=performance.now()*.001){Pe>=0&&Q-Pe<.1||(Pe=Q,B(te))},getFocusCameraPose(){const te=new P(.05,1.38,.92),Q=new P(.02,1.32,-.02);return{position:te.applyAxisAngle(new P(0,1,0),e).add(a),target:Q.applyAxisAngle(new P(0,1,0),e).add(a)}}}}const Dn=260,rn=new P(0,1.4,0);function Kt(a,e){const t=Nt(a),o=Nt(e),n=Math.cos(t);return new P(-n*Math.sin(o),Math.sin(t),n*Math.cos(o)).normalize()}function La(){const e=document.createElement("canvas");e.width=256,e.height=256;const t=e.getContext("2d"),o=256/2,n=t.createRadialGradient(o,o,12,o,o,o);n.addColorStop(0,"rgba(255, 252, 224, 1.0)"),n.addColorStop(.18,"rgba(255, 220, 110, 0.92)"),n.addColorStop(.45,"rgba(255, 165, 45, 0.38)"),n.addColorStop(1,"rgba(255, 140, 20, 0.0)"),t.fillStyle=n,t.fillRect(0,0,256,256);const s=new pt(e);return s.colorSpace=Le,s}function Fa({camera:a,domElement:e,orbitControls:t,onDragSolarTime:o,onDragStateChange:n}){const s=new Me;s.name="Interactive_Sun_System";const i=new St(10.5,32,32),r=new Ae({color:16775382,toneMapped:!1,depthWrite:!1,fog:!1}),c=new U(i,r);c.renderOrder=2,s.add(c);const u=La(),l=new hn({map:u,transparent:!0,depthWrite:!1,fog:!1,blending:Xt}),d=new mn(l);d.scale.set(46,46,1),d.renderOrder=3,c.add(d);const h=new hn({map:u,color:16758578,transparent:!0,opacity:.45,depthWrite:!1,fog:!1,blending:Xt}),m=new mn(h);m.scale.set(88,88,1),m.renderOrder=3,c.add(m);const p=new U(new St(26,16,16),new Ae({visible:!1}));c.add(p);const S=new U(new St(Dn,36,20,0,Math.PI*2,0,Math.PI*.55),new Ae({visible:!1,side:Yt}));S.position.copy(rn),s.add(S);const g=new mt,_=new Js({color:16498468,dashSize:5.5,gapSize:3,transparent:!0,opacity:.78,fog:!1}),C=new jn(g,_);C.renderOrder=1,s.add(C);const w=new St(2.2,14,14),M=new Ae({color:16096779,transparent:!0,opacity:.78,fog:!1}),z=new U(w,M),N=new U(w,M);z.renderOrder=1,N.renderOrder=1,s.add(z,N);let O=50.45,T=172,x=!1,E=!1;const L=new ei,R=new re;function A(I){const $=e.getBoundingClientRect();R.x=(I.clientX-$.left)/$.width*2-1,R.y=-((I.clientY-$.top)/$.height)*2+1}function F(I){const{sunrise:$,sunset:b}=Fn(O,T),V=Math.max(.2,$),j=Math.min(23.8,b),ne=B=>{const te=It(O,T,B);return Kt(te.alphaSDeg,te.gammaSDeg).dot(I)},oe=48;let G=(V+j)*.5,se=-2;for(let B=0;B<=oe;B+=1){const te=V+(j-V)*B/oe,Q=ne(te);Q>se&&(se=Q,G=te)}const ve=(j-V)/oe;let ue=Math.max(V,G-ve),ie=Math.min(j,G+ve);const Pe=(Math.sqrt(5)-1)/2;for(let B=0;B<10;B+=1){const te=ie-Pe*(ie-ue),Q=ue+Pe*(ie-ue);ne(te)>ne(Q)?ie=Q:ue=te}return(ue+ie)*.5}function H(I){if(I.button!==0)return;if(A(I),L.setFromCamera(R,a),L.intersectObject(p,!1).length>0){if(x=!0,t.enabled=!1,e.style.cursor="grabbing",e.setPointerCapture)try{e.setPointerCapture(I.pointerId)}catch{}n?.(!0)}}function k(I){if(A(I),L.setFromCamera(R,a),x){const V=L.intersectObject(S,!1);if(V.length>0){const j=V[0].point.clone().sub(rn).normalize(),ne=F(j);o?.(ne)}return}const b=L.intersectObject(p,!1).length>0&&c.visible;if(b!==E){E=b,e.style.cursor=E?"grab":"";const V=E?54:46,j=E?102:88;d.scale.set(V,V,1),m.scale.set(j,j,1)}}function W(I){x&&(x=!1,t.enabled=!0,e.style.cursor=E?"grab":"",e.hasPointerCapture?.(I.pointerId)&&e.releasePointerCapture(I.pointerId),n?.(!1))}e.addEventListener("pointerdown",H),e.addEventListener("pointermove",k),window.addEventListener("pointerup",W);function ce(I,$){O=I,T=$;const{sunrise:b,sunset:V}=Fn(I,$),j=96,ne=[];for(let oe=0;oe<=j;oe+=1){const G=b+(V-b)*oe/j,se=It(I,$,G),ue=Kt(se.alphaSDeg,se.gammaSDeg).multiplyScalar(Dn).add(rn);ue.y=Math.max(.15,ue.y),ne.push(ue)}g.setFromPoints(ne),C.computeLineDistances(),ne.length>=2&&(z.position.copy(ne[0]),N.position.copy(ne[ne.length-1]))}function q(I,$){const V=Kt(I.alphaSDeg,I.gammaSDeg).clone().multiplyScalar(Dn).add(rn);c.position.copy(V);const j=I.alphaSDeg>-2.5;c.visible=j;const ne=Math.max(0,Math.min(1,(I.alphaSDeg+2.5)/4)),oe=Math.max(0,Math.min(1,I.alphaSDeg/45)),G=1-$*.55,se=Math.min(6,(.4+ne*(2.2+oe*3.4))*G);r.color.setRGB(se,se*(.76+oe*.18),se*(.38+oe*.36)),l.opacity=(.55+oe*.35)*G*ne,h.opacity=(.3+oe*.3)*G*ne,_.opacity=j?.78*(1-$*.4):.22}return{group:s,updateTrajectoryArc:ce,updateSunPosition:q,dispose(){e.removeEventListener("pointerdown",H),e.removeEventListener("pointermove",k),window.removeEventListener("pointerup",W)}}}const Pn=new P(0,1,0),Rn=1.9734,ln=.185;function Ia(){const a=document.createElement("canvas");a.width=320,a.height=76;const e=a.getContext("2d"),t=new pt(a);t.colorSpace=Le,t.minFilter=bt;const o=new hn({map:t,transparent:!0,depthWrite:!1,depthTest:!1}),n=new mn(o);n.scale.set(2,.48,1),n.renderOrder=10;let s="";function i(r,c){const u=`${r.toFixed(1)}|${c.toFixed(2)}`;u!==s&&(s=u,e.clearRect(0,0,a.width,a.height),e.fillStyle="rgba(15, 23, 42, 0.84)",e.beginPath(),e.roundRect(6,6,308,64,32),e.fill(),e.strokeStyle="rgba(251, 191, 36, 0.78)",e.lineWidth=3,e.stroke(),e.fillStyle="#fef08a",e.font="bold 24px monospace",e.textAlign="center",e.textBaseline="middle",e.fillText(`θ=${r.toFixed(1)}°  cos θ=${c.toFixed(2)}`,160,39),t.needsUpdate=!0)}return i(0,1),{sprite:n,redraw:i}}function Mo(a,e=2.1,t=.28,o=.085){const n=new Me,s=new Ae({color:a,transparent:!0,opacity:.92,depthWrite:!1}),i=Math.max(.2,e-t),r=new U(new Ot(.025,.025,i,10),s);r.position.y=i/2;const c=new U(new ti(o,t,12),s);return c.position.y=i+t/2,n.add(r,c),{group:n,mat:s}}function Na(){const e=document.createElement("canvas");e.width=64,e.height=64;const t=e.getContext("2d"),o=64/2,n=t.createRadialGradient(o,o,2,o,o,o);n.addColorStop(0,"rgba(255, 248, 196, 0.9)"),n.addColorStop(.45,"rgba(253, 224, 71, 0.35)"),n.addColorStop(1,"rgba(251, 191, 36, 0.0)"),t.fillStyle=n,t.fillRect(0,0,64,64);const s=new pt(e);return s.colorSpace=Le,s}function Oa(){const a=new Me;a.name="Solar_Rays_System";const e=new Me;a.add(e);const t=9.6,o=new Ot(.24,.34,t,16,1,!0);o.translate(0,t/2,0);const n={uTime:{value:0},uStrength:{value:1},uSunColor:{value:new fe(16771235)}},s=new Re({uniforms:n,transparent:!0,blending:Xt,depthWrite:!1,side:Rt,vertexShader:`
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vUv = uv;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vViewPos = -mvPos.xyz;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uStrength;
      uniform vec3 uSunColor;
      varying vec2 vUv;
      varying vec3 vNormalView;
      varying vec3 vViewPos;
      void main() {
        vec3 n = normalize(vNormalView);
        vec3 v = normalize(vViewPos);
        float edgeSoft = pow(max(0.0001, abs(dot(n, v))), 2.8);
        float topFade = smoothstep(1.0, 0.45, vUv.y);
        float bottomFade = smoothstep(0.0, 0.08, vUv.y);
        float f1 = 0.55 + 0.45 * sin(vUv.y * 10.0 + uTime * 2.4 + vUv.x * 6.2831);
        float f2 = 0.55 + 0.45 * sin(vUv.y * 17.0 - uTime * 3.1 + vUv.x * 12.566);
        float pulse = f1 * 0.65 + f2 * 0.35;
        float impactGlow = exp(-vUv.y * 8.5) * 0.55;
        float alpha = edgeSoft * topFade * bottomFade * (0.18 * pulse + impactGlow * 0.35) * uStrength;
        vec3 col = mix(uSunColor, vec3(1.0, 0.98, 0.90), 0.35 * pulse + impactGlow * 0.5);
        gl_FragColor = vec4(col, alpha);
      }
    `}),i=new un(1.1,1.1),r=new Ae({map:Na(),transparent:!0,opacity:.6,blending:Xt,depthWrite:!1,side:Rt});let c=[];function u(W){for(;e.children.length>0;)e.remove(e.children[0]);c=[];const ce=W&&W.length>0?W:[{x:0,z:0}],q=ce.length<=4?[[-1.85,-.85],[0,-.85],[1.85,-.85],[-1.85,.85],[0,.85],[1.85,.85]]:[[-1.6,-.6],[0,.6],[1.6,-.6]];for(const I of ce)for(const[$,b]of q){const V=new U(o,s),j=new U(i,r);e.add(V,j),c.push({baseX:I.x,baseZ:I.z,su:$,sv:b,beam:V,spot:j})}}const l=new Me;l.position.set(0,Rn,0),a.add(l);const d=Mo(3718648,2.15),h=Mo(16436245,2.15);l.add(d.group,h.group);const m=24,p=1.38,S=new mt,g=new Float32Array((m+2)*3),_=[];for(let W=1;W<=m;W+=1)_.push(0,W,W+1);S.setAttribute("position",new it(g,3)),S.setIndex(_);const C=new Ae({color:16638023,transparent:!0,opacity:.22,side:Rt,depthWrite:!1}),w=new U(S,C);l.add(w);const M=new mt,z=new Float32Array((m+1)*3);M.setAttribute("position",new it(z,3));const N=new zo({color:16707722,transparent:!0,opacity:.9}),O=new jn(M,N);l.add(O);const T=Ia();l.add(T.sprite);const x=new P,E=new P,L=new P,R=new ht,A=new ht,F=new P,H=new P,k=new P(0,0,1);return u([{x:0,z:0}]),{group:a,rebuildForPanels:u,update({enabled:W,elapsed:ce,solarPos:q,sunDir:I,panelTiltDeg:$,panelAzimuthDeg:b,cosTheta:V,cloudiness:j,sunColor:ne}){const oe=Nt($),G=Nt(b);x.set(-Math.sin(oe)*Math.sin(G),Math.cos(oe),Math.sin(oe)*Math.cos(G)).normalize();const se=x.dot(I),ve=!!(W&&q.isDaylight&&q.alphaSDeg>1&&se>.03);if(a.visible=ve,!ve)return;const ue=Math.min(1,Math.max(.18,(q.alphaSDeg-1)/16)),ie=1-.76*Math.min(1,Math.max(0,j)),Pe=Math.min(1,(se-.03)/.15),B=ue*ie*Pe;n.uTime.value=ce,n.uStrength.value=B,ne&&(n.uSunColor.value.copy(ne),r.color.copy(ne)),r.opacity=.34*B,E.set(Math.cos(G),0,Math.sin(G)).normalize(),L.set(Math.cos(oe)*Math.sin(G),Math.sin(oe),-Math.cos(oe)*Math.cos(G)).normalize(),R.setFromUnitVectors(Pn,I),A.setFromUnitVectors(k,x);for(let me=0;me<c.length;me+=1){const ae=c[me],Te=ae.baseX+x.x*ln+E.x*ae.su+L.x*ae.sv,ge=Rn+x.y*ln+E.y*ae.su+L.y*ae.sv,be=ae.baseZ+x.z*ln+E.z*ae.su+L.z*ae.sv;ae.beam.position.set(Te,ge,be),ae.beam.quaternion.copy(R),ae.spot.position.set(Te+x.x*.012,ge+x.y*.012,be+x.z*.012),ae.spot.quaternion.copy(A)}l.position.set(0,Rn,0).addScaledVector(x,ln+.02),d.group.quaternion.setFromUnitVectors(Pn,x),h.group.quaternion.setFromUnitVectors(Pn,I);const te=Math.max(-1,Math.min(1,se)),Q=Math.acos(te)*180/Math.PI,K=Math.max(0,V),xe=Q>1&&Q<178;if(w.visible=xe,O.visible=xe,xe){g[0]=0,g[1]=0,g[2]=0;for(let me=0;me<=m;me+=1){const ae=me/m;F.copy(x).lerp(I,ae).normalize().multiplyScalar(p);const Te=(me+1)*3;g[Te]=F.x,g[Te+1]=F.y,g[Te+2]=F.z;const ge=me*3;z[ge]=F.x,z[ge+1]=F.y,z[ge+2]=F.z}S.attributes.position.needsUpdate=!0,M.attributes.position.needsUpdate=!0,H.copy(x).add(I).normalize().multiplyScalar(p+.42),T.sprite.position.copy(H)}else T.sprite.position.copy(x).multiplyScalar(2.45);C.opacity=.26*B,N.opacity=.9*B,T.redraw(Q,K)}}}function za(){const a={uTime:{value:0},uCloudiness:{value:.1},uSunDir:{value:new P(0,.8,.6)},uDayFactor:{value:1},uSunsetFactor:{value:0}},e=new Re({uniforms:a,transparent:!0,depthWrite:!1,side:Yt,vertexShader:`
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform float uCloudiness;
      uniform vec3 uSunDir;
      uniform float uDayFactor;
      uniform float uSunsetFactor;
      varying vec3 vWorldDir;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float val = 0.0;
        float amp = 0.5;
        for (int i = 0; i < 4; i++) {
          val += amp * noise(p);
          p = p * 2.04 + vec2(17.3, 9.2);
          amp *= 0.5;
        }
        return val;
      }

      void main() {
        if (uCloudiness <= 0.01 || vWorldDir.y < 0.01) discard;

        // Project onto horizontal cloud plane for natural perspective foreshortening
        vec2 uv = vWorldDir.xz / (vWorldDir.y + 0.16);
        vec2 wind = vec2(uTime * 0.016, uTime * 0.009);

        float n1 = fbm(uv * 0.42 + wind);
        float n2 = fbm(uv * 0.92 - wind * 0.7 + vec2(3.1, 5.4));
        float f = n1 * 0.68 + n2 * 0.32;

        float coverage = mix(0.84, 0.18, clamp(uCloudiness, 0.0, 1.0));
        float cloudMask = smoothstep(coverage, coverage + 0.24, f);
        float horizonFade = smoothstep(0.02, 0.22, vWorldDir.y);
        float alpha = cloudMask * horizonFade * mix(0.25, 0.92, uCloudiness);

        if (alpha < 0.01) discard;

        float sunAlign = max(0.0, dot(normalize(vWorldDir), normalize(uSunDir)));
        float silver = pow(max(0.0001, sunAlign), 6.0) * (1.0 - 0.55 * uCloudiness);

        vec3 dayCloud = mix(vec3(0.52, 0.58, 0.66), vec3(0.88, 0.90, 0.94), smoothstep(0.3, 0.8, f));
        vec3 sunsetCloud = vec3(1.0, 0.68, 0.44);
        vec3 nightCloud = vec3(0.08, 0.11, 0.17);

        vec3 baseCol = mix(nightCloud, dayCloud, uDayFactor);
        baseCol = mix(baseCol, sunsetCloud, uSunsetFactor * 0.65);
        baseCol += vec3(1.0, 0.92, 0.72) * silver * 0.32 * uDayFactor;

        gl_FragColor = vec4(baseCol, alpha);
      }
    `}),t=new St(210,32,16,0,Math.PI*2,0,Math.PI*.5),o=new U(t,e);return o.name="Procedural_Cloud_Dome",o.frustumCulled=!1,{mesh:o,update({elapsed:n,cloudiness:s,sunDir:i,dayFactor:r,sunsetFactor:c}){a.uTime.value=n,a.uCloudiness.value=s,a.uSunDir.value.copy(i),a.uDayFactor.value=r,a.uSunsetFactor.value=c,o.visible=s>.015}}}function ka({dayOfYear:a,ambientTemp:e,albedo:t}){const o=a>=335||a<=58,n=e<=2?Math.min(1,(2-e)/7):0,s=t>=.4?Math.min(1,(t-.4)/.25):0,i=o&&e<=4?.65:0,r=Math.max(s,n*.9,i);let c=0;a>=245&&a<=335&&(c=Math.max(0,1-Math.abs(a-290)/45)),c*=1-r;let u=0;return a>=60&&a<=150&&(u=Math.max(0,1-Math.abs(a-105)/45)),u*=1-r,{snowFactor:r,autumnFactor:c,springFactor:u}}function Ba(){const e=document.createElement("canvas");e.width=64,e.height=64;const t=e.getContext("2d"),o=64/2,n=t.createRadialGradient(o,o,2,o,o,o);n.addColorStop(0,"rgba(255, 255, 255, 1.0)"),n.addColorStop(.45,"rgba(235, 245, 255, 0.75)"),n.addColorStop(1,"rgba(220, 235, 255, 0.0)"),t.fillStyle=n,t.fillRect(0,0,64,64);const s=new pt(e);return s.colorSpace=Le,s}function Ua(a=950){const e=new Float32Array(a*3),t=new Float32Array(a*2);for(let i=0;i<a;i+=1)e[i*3]=(Math.random()-.5)*56,e[i*3+1]=Math.random()*16,e[i*3+2]=(Math.random()-.5)*56,t[i*2]=.7+Math.random()*.9,t[i*2+1]=Math.random()*Math.PI*2;const o=new mt;o.setAttribute("position",new it(e,3));const n=new Vn({map:Ba(),color:15857663,size:.16,transparent:!0,opacity:0,depthWrite:!1}),s=new Wn(o,n);return s.name="Winter_Snowfall",s.frustumCulled=!1,s.visible=!1,{points:s,update(i,r,c,u,l){const d=c>=.25;if(s.visible=d,!d)return;n.opacity=Math.min(.85,(c-.25)*1.15);const h=o.attributes.position,m=h.array,p=l?l.x:0,S=l?l.z:0;for(let g=0;g<a;g+=1){const _=t[g*2],C=t[g*2+1],w=g*3;m[w+1]-=i*(1.25*_),m[w]+=i*(.45*u+Math.sin(r*1.4+C)*.28),m[w+2]+=i*(Math.cos(r*1.1+C)*.24),m[w+1]<.05&&(m[w+1]=15.5+Math.random()*.5,m[w]=p+(Math.random()-.5)*56,m[w+2]=S+(Math.random()-.5)*56)}h.needsUpdate=!0}}}const Ga=new P(0,1,0),Ha=1.32,Ln=.55,Va=20,ja=7.4,Wa=8.4,bo={position:new P(5.2,2.2,5.8),target:new P(.35,1.45,.1)};function Ka(a,e){return(e-a+540)%360-180}function Ya(a,e="rgba(20, 24, 32, 0.78)"){const t=document.createElement("canvas");t.width=128,t.height=64;const o=t.getContext("2d");o.fillStyle=e,o.beginPath(),o.roundRect(8,8,112,48,24),o.fill(),o.strokeStyle="rgba(255, 255, 255, 0.25)",o.lineWidth=2,o.stroke(),o.fillStyle="#f8fafc",o.font="bold 26px sans-serif",o.textAlign="center",o.textBaseline="middle",o.fillText(a,64,33);const n=new pt(t);n.colorSpace=Le;const s=new hn({map:n,transparent:!0,depthWrite:!1}),i=new mn(s);return i.scale.set(.75,.375,1),i}function Xa(a){const e=Math.max(1,Math.min(12,Math.round(a)));let t=1;e===2?t=2:e===3?t=3:e===4?t=2:e<=9?t=3:t=4;const o=[];for(let n=0;n<e;n+=1){const s=n%t,i=Math.floor(n/t);o.push({x:-s*ja,z:-i*Wa})}return o}function _o(a){const e=a.material;e.fragmentShader=e.fragmentShader.replace("vec3 Lin = pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * ( 1.0 - Fex ), vec3( 1.5 ) );","vec3 Lin = pow( max( vec3( 1e-5 ), vSunE * ( ( betaRTheta + betaMTheta ) / max( vec3( 1e-6 ), vBetaR + vBetaM ) ) * ( 1.0 - Fex ) ), vec3( 1.5 ) );").replace("Lin *= mix( vec3( 1.0 ), pow( vSunE * ( ( betaRTheta + betaMTheta ) / ( vBetaR + vBetaM ) ) * Fex, vec3( 1.0 / 2.0 ) ), clamp( pow( 1.0 - dot( up, vSunDirection ), 5.0 ), 0.0, 1.0 ) );","Lin *= mix( vec3( 1.0 ), pow( max( vec3( 1e-5 ), vSunE * ( ( betaRTheta + betaMTheta ) / max( vec3( 1e-6 ), vBetaR + vBetaM ) ) * Fex ), vec3( 0.5 ) ), clamp( pow( max( 0.0001, 1.0 - dot( up, vSunDirection ) ), 5.0 ), 0.0, 1.0 ) );").replace("L0 += ( vSunE * 19000.0 * Fex ) * sundisk;","L0 += vec3( 0.0 );").replace("vec3 retColor = pow( texColor, vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );",`vec3 retColor = pow( max( vec3( 1e-5 ), texColor ), vec3( 1.0 / ( 1.2 + ( 1.2 * vSunfade ) ) ) );
      retColor = ( retColor * 0.46 ) / ( 1.0 + retColor * 0.24 );
      float skyLuma = dot( retColor, vec3( 0.2126, 0.7152, 0.0722 ) );
      retColor = mix( vec3( skyLuma ), retColor, 1.22 );
      retColor = clamp( retColor, vec3( 0.0 ), vec3( 1.35 ) );`),e.needsUpdate=!0}function qa(a){const e=a.gtaoMaterial;e.fragmentShader=e.fragmentShader.replace("vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));",`vec3 rawSliceN = viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent);
vec3 normalInSlice = rawSliceN / max(length(rawSliceN), 1e-5);`).replaceAll("normalize(viewDelta)","(viewDelta / max(length(viewDelta), 1e-5))").replace("vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);",`cosHorizons = clamp(cosHorizons, vec2(-0.9999), vec2(0.9999));
vec2 sinHorizons = sqrt(max(vec2(0.0), 1.0 - cosHorizons * cosHorizons));`).replace("ao = pow(ao, scale);","ao = (ao >= 0.0 && ao <= 1.0) ? pow(max(0.0001, ao), scale) : 1.0;"),e.needsUpdate=!0}const $a={uniforms:{tDiffuse:{value:null}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    varying vec2 vUv;
    float safeVal(float x) {
      return (x >= 0.0 && x <= 10.0) ? x : ((x > 10.0) ? 10.0 : 0.0);
    }
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      gl_FragColor = vec4(safeVal(c.r), safeVal(c.g), safeVal(c.b), 1.0);
    }
  `};function Za(a,e){const t=new We({name:a.name,color:a.color?a.color.clone():new fe(16777215),map:a.map||null,normalMap:a.normalMap||null,normalScale:a.normalScale?a.normalScale.clone():new re(1,1),roughnessMap:a.roughnessMap||null,metalnessMap:a.metalnessMap||null,roughness:.16,metalness:.12,clearcoat:1,clearcoatRoughness:.06,ior:1.52,iridescence:.42,iridescenceIOR:1.38,iridescenceThicknessRange:[180,380],reflectivity:.95,envMapIntensity:2.1,side:a.side});return e&&(t.onBeforeCompile=o=>{o.uniforms.uSunDir=e.uSunDir,o.uniforms.uSunColor=e.uSunColor,o.uniforms.uClearFactor=e.uClearFactor,o.uniforms.uDayFactor=e.uDayFactor,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGlassWorldPos;
varying vec3 vGlassWorldNormal;`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
          vGlassWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vGlassWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
          uniform vec3 uSunDir;
          uniform vec3 uSunColor;
          uniform float uClearFactor;
          uniform float uDayFactor;
          varying vec3 vGlassWorldPos;
          varying vec3 vGlassWorldNormal;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
          vec3 sgN = normalize(vGlassWorldNormal);
          vec3 sgV = normalize(cameraPosition - vGlassWorldPos);
          vec3 sgL = normalize(uSunDir);
          vec3 sgH = normalize(sgL + sgV);
          float sgNdotL = max(0.0, dot(sgN, sgL));
          float sgNdotV = max(0.0, dot(sgN, sgV));
          float sgNdotH = max(0.0, dot(sgN, sgH));
          float sgFresnel = 0.08 + 0.92 * pow(max(0.0001, 1.0 - sgNdotV), 4.0);
          float sgGlint = pow(max(0.0001, sgNdotH), 140.0) * 1.45 + pow(max(0.0001, sgNdotH), 22.0) * 0.16;
          float sgVis = smoothstep(0.02, 0.18, sgNdotL) * uClearFactor * uDayFactor;
          totalEmissiveRadiance += clamp(uSunColor * sgGlint * sgFresnel * sgVis, vec3(0.0), vec3(2.4));`)}),t}function Qa({canvas:a,onDragSolarTime:e,onDragStateChange:t,onModelProgress:o,onModelLoaded:n,onModelError:s}){const i=new ni({canvas:a,antialias:!0,powerPreference:"high-performance"});i.setPixelRatio(Math.min(window.devicePixelRatio||1,2)),i.outputColorSpace=Le,i.shadowMap.enabled=!0,i.shadowMap.type=oi,i.toneMapping=Vo,i.toneMappingExposure=1;const r=new mo;r.fog=null;const c=new ko(42,1,.1,1200);c.position.copy(bo.position);const u=new vi(c,a);u.target.copy(bo.target),u.enableDamping=!0,u.dampingFactor=.06,u.maxPolarAngle=Math.PI/2-.025,u.minDistance=.65,u.maxDistance=38,u.update();const l=Math.max(1,a.clientWidth||window.innerWidth),d=Math.max(1,a.clientHeight||window.innerHeight),h=new Tt(l,d,{type:$e,samples:4}),m=new ga(i,h),p=new va(r,c);m.addPass(p);const S=new qe(r,c,l,d);S.output=qe.OUTPUT.Default,S.blendIntensity=.62,S.updateGtaoMaterial({radius:.48,distanceExponent:1.5,thickness:1,scale:1.05,samples:12}),S.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,samples:12}),qa(S),m.addPass(S);const g=new Zo($a);m.addPass(g);const _=new zt(new re(l,d),.18,.35,2);m.addPass(_),S.overrideVisibility=function(){const v=this._visibilityCache;this.scene.traverse(y=>{if(v.set(y,y.visible),y.isPoints||y.isLine||y.isSprite||y.userData?.noAO){y.visible=!1;return}y.isMesh&&y.material&&!Array.isArray(y.material)&&(y.material.transparent||y.material.visible===!1)&&(y.visible=!1)})};const C=new ba;m.addPass(C);const w=new qt;w.scale.setScalar(450),w.renderOrder=-20,w.material.depthWrite=!1,w.material.depthTest=!1,w.userData.noAO=!0,_o(w),r.add(w);const M=w.material.uniforms,z=new mo,N=new qt;N.scale.setScalar(100),_o(N),z.add(N);const O=N.material.uniforms,T=new Ae({color:1844756,side:Yt}),x=new U(new St(90,24,12,0,Math.PI*2,Math.PI*.5,Math.PI*.5),T);z.add(x);const E=new U(new St(5.5,16,16),new Ae({color:new fe(6,5,3.2),toneMapped:!1}));z.add(E);const L=new si(i);L.compileEquirectangularShader();let R=null,A=-999,F=-999,H=-1,k=-1,W=-1;const ce=za();ce.mesh.userData.noAO=!0,ce.mesh.renderOrder=-16,r.add(ce.mesh);const q=460,I=new Float32Array(q*3);for(let v=0;v<q;v+=1){const y=Math.random()*Math.PI*2,D=Math.acos(.08+Math.random()*.92),Y=240;I[v*3]=Y*Math.sin(D)*Math.cos(y),I[v*3+1]=Y*Math.cos(D),I[v*3+2]=Y*Math.sin(D)*Math.sin(y)}const $=new mt;$.setAttribute("position",new it(I,3));const b=new Vn({color:14870768,size:1.5,sizeAttenuation:!1,transparent:!0,opacity:0,depthWrite:!1}),V=new Wn($,b);V.renderOrder=-18,r.add(V);const j=135,ne=58,oe=-.5996*Math.PI*2;let G=null,se=null,ve=!1,ue=!1;const ie={uPanoramaMap:{value:null},uDayTint:{value:new fe(1,1,1)},uHorizonHaze:{value:new fe(.75,.84,.94)},uHazeAmount:{value:.12},uSnowFactor:{value:0},uAutumnFactor:{value:0},uSpringFactor:{value:0},uSunDir:{value:new P(0,.8,.6)},uSunColor:{value:new fe(16774368)},uDayFactor:{value:1},uCloudiness:{value:.1}};function Pe(){if(ue)return;ue=!0,new Hn().load("./grasslands_horizon_4k.webp",D=>{D.wrapS=je,D.wrapT=Oo,D.colorSpace=ri,D.anisotropy=Math.min(8,i.capabilities.getMaxAnisotropy()),ie.uPanoramaMap.value=D;const Y=new Ot(j,j,ne,96,1,!0),de=new Re({uniforms:ie,transparent:!0,depthWrite:!0,depthTest:!0,side:Yt,vertexShader:`
            varying vec2 vUv;
            varying vec3 vLocalPos;
            void main() {
              vUv = uv;
              vLocalPos = position;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,fragmentShader:`
            uniform sampler2D uPanoramaMap;
            uniform vec3 uDayTint;
            uniform vec3 uHorizonHaze;
            uniform float uHazeAmount;
            uniform float uSnowFactor;
            uniform float uAutumnFactor;
            uniform float uSpringFactor;
            uniform vec3 uSunDir;
            uniform vec3 uSunColor;
            uniform float uDayFactor;
            uniform float uCloudiness;
            varying vec2 vUv;
            varying vec3 vLocalPos;

            void main() {
              float horizDist = max(0.001, length(vLocalPos.xz));
              float elevRad = atan(vLocalPos.y, horizDist);
              float v = clamp(0.5 + elevRad / 3.14159265, 0.002, 0.998);

              vec3 raw = pow(texture2D(uPanoramaMap, vec2(vUv.x, v)).rgb, vec3(2.2));
              float lum = dot(raw, vec3(0.2126, 0.7152, 0.0722));

              float treeZone = smoothstep(-0.008, 0.006, elevRad);
              float skyCut = smoothstep(0.28, 0.44, lum);
              float topCap = smoothstep(0.082, 0.105, elevRad);
              float alpha = 1.0 - max(treeZone * skyCut, topCap);
              if (alpha < 0.02) discard;

              vec3 col = min(raw, vec3(2.2));
              col *= mix(vec3(1.0), vec3(0.95, 1.06, 0.92), uSpringFactor * 0.6);
              col *= mix(vec3(1.0), vec3(1.12, 0.86, 0.54), uAutumnFactor * 0.75);
              vec3 frostCol = vec3(0.76, 0.82, 0.90) * (0.28 + lum * 1.45);
              col = mix(col, frostCol, uSnowFactor * 0.82);

              col *= uDayTint;
              vec3 hViewDir = normalize(vLocalPos);
              float miePhase = pow(max(0.0001, dot(hViewDir, normalize(uSunDir))), 5.0);
              vec3 mieGlow = uSunColor * miePhase * (0.28 + 0.25 * (1.0 - uCloudiness)) * uDayFactor * smoothstep(-0.02, 0.06, elevRad);
              col = mix(col, uHorizonHaze, uHazeAmount * smoothstep(-0.04, 0.06, elevRad));
              col = min(col + mieGlow, vec3(1.8));

              gl_FragColor = vec4(col, alpha);
            }
          `});G=new U(Y,de),G.name="Horizon_Panorama_Cylinder",G.rotation.y=oe,G.position.set(_e.x,0,_e.z),G.renderOrder=-10,G.userData.noAO=!0,G.frustumCulled=!1,r.add(G),ve=!0},void 0,D=>{console.warn("Horizon WebP load fallback:",D)}),new da().load("./grasslands_env_256.hdr",D=>{D.mapping=li,se=D;const Y=L.fromEquirectangular(D);r.environment=Y.texture,r.environmentRotation&&r.environmentRotation.set(0,.94,0),R&&R.dispose(),R=Y},void 0,D=>{console.warn("HDR env load fallback to procedural Sky:",D)})}const B=new Fo(16774368,3.2);B.castShadow=!0,B.shadow.mapSize.set(2048,2048),B.shadow.camera.near=200,B.shadow.camera.far=330,B.shadow.camera.left=-12,B.shadow.camera.right=12,B.shadow.camera.top=12,B.shadow.camera.bottom=-12,B.shadow.bias=-5e-4,B.shadow.normalBias=.02,B.shadow.radius=2.4,r.add(B),r.add(B.target);const te=new ii(8042751,2767636,.34);r.add(te);const Q=new ai(136,96);Q.rotateX(-Math.PI/2);const K={uTime:{value:0},uCloudiness:{value:.1},uSnowFactor:{value:0},uAutumnFactor:{value:0},uSpringFactor:{value:0},uSunDir:{value:new P(0,.8,.6)},uSunColor:{value:new fe(16774368)},uHorizonHaze:{value:new fe(.68,.78,.92)},uHazeAmount:{value:.08},uDayFactor:{value:1},uFieldCenter:{value:new re(0,0)}},xe=new ye({color:16777215,roughness:.92,metalness:0,transparent:!1,depthWrite:!0});xe.onBeforeCompile=v=>{v.uniforms.uTime=K.uTime,v.uniforms.uCloudiness=K.uCloudiness,v.uniforms.uSnowFactor=K.uSnowFactor,v.uniforms.uAutumnFactor=K.uAutumnFactor,v.uniforms.uSpringFactor=K.uSpringFactor,v.uniforms.uSunDir=K.uSunDir,v.uniforms.uSunColor=K.uSunColor,v.uniforms.uHorizonHaze=K.uHorizonHaze,v.uniforms.uHazeAmount=K.uHazeAmount,v.uniforms.uDayFactor=K.uDayFactor,v.uniforms.uFieldCenter=K.uFieldCenter,v.vertexShader=v.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vGroundWorld;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vGroundWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),v.fragmentShader=v.fragmentShader.replace("#include <common>",`#include <common>
        uniform float uTime;
        uniform float uCloudiness;
        uniform float uSnowFactor;
        uniform float uAutumnFactor;
        uniform float uSpringFactor;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform vec3 uHorizonHaze;
        uniform float uHazeAmount;
        uniform float uDayFactor;
        uniform vec2 uFieldCenter;
        varying vec3 vGroundWorld;

        float gHash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float gNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(gHash(i + vec2(0.0, 0.0)), gHash(i + vec2(1.0, 0.0)), u.x),
            mix(gHash(i + vec2(0.0, 1.0)), gHash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float gFbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 3; i++) {
            v += a * gNoise(p);
            p = p * 2.04 + vec2(13.7, 7.1);
            a *= 0.5;
          }
          return v;
        }`).replace("#include <color_fragment>",`#include <color_fragment>
        float distFromField = length(vGroundWorld.xz - uFieldCenter);
        float macro1 = gNoise(vGroundWorld.xz * 0.055);
        float macro2 = gNoise(vGroundWorld.xz * 0.015 + vec2(11.3, 4.7));
        float micro1 = gNoise(vGroundWorld.xz * 0.36 + vec2(3.1, 9.4));
        float macroVar = 0.84 + (macro1 * 0.45 + macro2 * 0.35 + micro1 * 0.20) * 0.32;

        vec3 summerG = vec3(0.42, 0.50, 0.30);
        vec3 springG = vec3(0.50, 0.62, 0.34);
        vec3 autumnG = vec3(0.68, 0.48, 0.24);
        vec3 seasonMul = mix(summerG, springG, uSpringFactor);
        seasonMul = mix(seasonMul, autumnG, uAutumnFactor);
        diffuseColor.rgb *= seasonMul * macroVar;

        // Wind-drifting cloud shadows across the meadow
        vec2 cloudProj = vGroundWorld.xz * 0.014 - uSunDir.xz * (0.45 / max(0.28, uSunDir.y)) + vec2(uTime * 0.016, uTime * 0.009);
        float cloudField = gFbm(cloudProj);
        float cloudShadow = smoothstep(0.42, 0.72, cloudField);
        diffuseColor.rgb *= mix(1.0, 0.56, cloudShadow * smoothstep(0.06, 0.72, uCloudiness) * uDayFactor);

        vec3 distantMeadowCol = vec3(0.11, 0.14, 0.08) * seasonMul / summerG;
        vec3 snowAlbedo = vec3(0.78, 0.84, 0.92);
        diffuseColor.rgb = mix(diffuseColor.rgb, snowAlbedo, uSnowFactor * 0.92);

        float rimBlend = smoothstep(78.0, 134.0, distFromField);
        vec3 rimTarget = mix(distantMeadowCol, snowAlbedo, uSnowFactor * 0.88);
        diffuseColor.rgb = mix(diffuseColor.rgb, rimTarget, rimBlend);

        float snowGlint = pow(max(0.0001, fract(sin(dot(floor(vGroundWorld.xz * 18.0), vec2(12.9898, 78.233))) * 43758.5453)), 18.0);
        diffuseColor.rgb += vec3(0.45, 0.55, 0.70) * snowGlint * uSnowFactor * max(0.0, uSunDir.y);`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        vec3 mViewDir = normalize(cameraPosition - vGroundWorld);
        float mForward = pow(max(0.0001, dot(-mViewDir, normalize(uSunDir))), 3.5);
        float mGrazing = pow(max(0.0001, 1.0 - max(0.0, mViewDir.y)), 2.2);
        float mSunElev = smoothstep(0.0, 0.35, uSunDir.y) * (1.0 - 0.45 * smoothstep(0.45, 0.95, uSunDir.y));
        float mSheen = (mForward * 0.65 + mGrazing * 0.22) * mSunElev * (1.0 - uCloudiness * 0.75) * (1.0 - uSnowFactor * 0.7);
        totalEmissiveRadiance += clamp(uSunColor * vec3(0.22, 0.28, 0.09) * mSheen * uDayFactor, vec3(0.0), vec3(0.45));

        float mDist = length(vGroundWorld.xz - uFieldCenter);
        float mHazeMask = smoothstep(55.0, 134.0, mDist);
        float mSunAlign = pow(max(0.0001, dot(normalize(vec3(vGroundWorld.x - uFieldCenter.x, 0.0, vGroundWorld.z - uFieldCenter.y)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z) + vec3(1e-5)))), 4.0);
        vec3 mHazeCol = mix(uHorizonHaze, uSunColor, mSunAlign * 0.28 * uDayFactor) * 0.32;
        totalEmissiveRadiance += mHazeCol * mHazeMask * (0.25 + uHazeAmount);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.85, uSnowFactor);`)};const me=new U(Q,xe);me.position.y=0,me.receiveShadow=!0,me.userData.noAO=!0,r.add(me);const ae=new U(new po(2.58,2.63,72),new Ae({color:16777215,transparent:!0,opacity:.22,side:Rt}));ae.rotation.x=-Math.PI/2,ae.position.y=.015,ae.userData.noAO=!0,r.add(ae);const Te=[{label:"Пд (0°)",pos:[0,.25,2.95]},{label:"Пн (180°)",pos:[0,.25,-2.95]},{label:"Сх (-90°)",pos:[2.95,.25,0]},{label:"Зх (+90°)",pos:[-2.95,.25,0]}];for(const v of Te){const y=Ya(v.label);y.position.set(...v.pos),r.add(y)}const ge=Ca({count:5500,standPos:{x:4.45,z:1.55}});ge.mesh.userData.noAO=!0,r.add(ge.mesh);const be=Ua(950);r.add(be.points);const ke=new ye({color:15594751,roughness:.86,metalness:.02,transparent:!0,opacity:0,depthWrite:!1}),Ne=Ra({position:new P(4.45,0,1.55),rotationY:-.48});r.add(Ne.root);const Ke=Fa({camera:c,domElement:a,orbitControls:u,onDragSolarTime:e,onDragStateChange:t});Ke.group.userData.noAO=!0,r.add(Ke.group);const Ye=Oa();Ye.group.userData.noAO=!0,r.add(Ye.group);const Be=new Me;Be.name="Panel_Field_Group",r.add(Be);let Xe=null,Oe=[],ze=1,_e=new P(0,1.2,0),kt={snowFactor:0,autumnFactor:0,springFactor:0},$t=new P(0,.8,.6),at=new fe(16774368),Zt=.1;const ft={uSunDir:{value:new P(0,.8,.6)},uSunColor:{value:new fe(16774368)},uClearFactor:{value:1},uDayFactor:{value:1}},rt=new ht;let Ce=0,Fe=20,Ze=0,Qe=20,qn=24,Ue=null,Bt="tracker";u.addEventListener("start",()=>{Ue=null});function $n(v,y){Ue={fromPos:c.position.clone(),fromTarget:u.target.clone(),toPos:v.clone(),toTarget:y.clone(),progress:0}}function vn(v,y){if(Oe.length===0)return;const D=Nt(v),Y=-Math.PI/2-D;rt.setFromAxisAngle(Ga,Y);const de=Nt(Va-y);for(let he=0;he<Oe.length;he+=1){const Z=Oe[he];Z.azimuthHead&&Z.azimuthHead.quaternion.copy(rt).multiply(Z.qInitAz),Z.tiltPanels&&(Z.tiltPanels.rotation.y=de),Z.tiltGear&&(Z.tiltGear.rotation.y=-de)}}function ts(v){let y=0,D=5,Y=-4,de=4,he=0,Z=0;for(const et of v)y=Math.min(y,et.x-4.5),D=Math.max(D,et.x+5),Y=Math.min(Y,et.z-4.5),de=Math.max(de,et.z+4.5),he+=et.x,Z+=et.z;he/=v.length,Z/=v.length,_e.set(he,1.2,Z);const J=Math.max(9.5,Math.max(D-y,de-Y)*.62);B.shadow.camera.left=-J,B.shadow.camera.right=J,B.shadow.camera.top=J,B.shadow.camera.bottom=-J,B.shadow.camera.updateProjectionMatrix(),B.target.position.copy(_e),B.target.updateMatrixWorld(),K.uFieldCenter.value.set(he,Z),me.position.set(he,0,Z),u.maxDistance=Math.min(75,36+ze*3),G&&G.position.set(he,0,Z)}function Zn(v){ze=Math.max(1,Math.min(12,Math.round(v)));const y=Xa(ze);if(ge.setExclusions(y),Ye.rebuildForPanels(y),ts(y),!!Xe){for(;Be.children.length>0;)Be.remove(Be.children[0]);Oe=[];for(const D of y){const Y=Xe.clone(!0);Y.position.set(D.x,0,D.z),Be.add(Y);const de=Y.getObjectByName("Azimuth_Head"),he=Y.getObjectByName("Tilt_Panels"),Z=Y.getObjectByName("Tilt_Gear"),J=de?de.quaternion.clone():new ht;Oe.push({azimuthHead:de,tiltPanels:he,tiltGear:Z,qInitAz:J})}vn(Ce,Fe)}}function xn(v,y=!1){if(!v)return null;const D=v.clone();return D.wrapS=je,D.wrapT=je,D.repeat.set(56,56),D.anisotropy=8,y&&(D.colorSpace=Le),D.needsUpdate=!0,D}function ns(v){const y=D=>D&&(D.name==="Матеріал"?Za(D,ft):(D.metalness>.3||D.name.startsWith("material")||D.name==="Матеріал.004"||D.name==="Матеріал.005"?D.envMapIntensity=1.75:D.envMapIntensity=1.15,D.needsUpdate=!0,D));Array.isArray(v.material)?v.material=v.material.map(y):v.material&&(v.material=y(v.material))}new Pi().load("./panel.glb",v=>{const y=v.scene;y.position.y+=Ha;let D=null,Y=null;if(y.traverse(ee=>{ee.isMesh&&(ee.name==="Ground_Grass"||ee.parent?.name==="Ground_Grass"?Y=ee:(ee.castShadow=!0,ee.receiveShadow=!0,ns(ee)),ee.name==="Base_Pole"&&ee.material&&(D=ee.material))}),Y&&Y.material){const ee=Y.material;ee.map&&(xe.map=xn(ee.map,!0)),ee.normalMap&&(xe.normalMap=xn(ee.normalMap,!1)),ee.roughnessMap&&(xe.roughnessMap=xn(ee.roughnessMap,!1)),xe.needsUpdate=!0,Y.visible=!1,Y.parent&&Y.parent.remove(Y)}for(const ee of y.children)ee.name!=="Concrete_Base"&&ee.name!=="Ground_Grass"&&(ee.position.y+=Ln);const de=D?D.clone():new ye({color:6583435,metalness:.85,roughness:.32});de.envMapIntensity=1.75;const he=new Me;he.name="Mast_Riser_Pedestal";const Z=new U(new Ee(.24,Ln+.01,.24),de);Z.position.set(0,.119+Ln/2,0),Z.castShadow=!0,Z.receiveShadow=!0,he.add(Z);const J=new U(new Ee(.42,.028,.42),de);J.position.set(0,.133,0),J.castShadow=!0,J.receiveShadow=!0,he.add(J);const et=new Ot(.014,.014,.032,8);for(const ee of[-.155,.155])for(const Qt of[-.155,.155]){const Et=new U(et,de);Et.position.set(ee,.155,Qt),Et.castShadow=!0,he.add(Et)}const Se=new U(new po(.55,2.42,4,1),ke);Se.rotation.x=-Math.PI/2,Se.rotation.z=Math.PI/4,Se.position.set(0,.123,0),Se.receiveShadow=!0;const gt=new Me;gt.add(y),gt.add(he),gt.add(Se),Xe=gt,Zn(ze),n?.(),Pe()},v=>{const y=v.total?Math.min(100,Math.round(v.loaded/v.total*100)):null;o?.(y)},v=>{console.error("Failed to load panel.glb:",v),s?.(v),Pe()});function Qn(){const v=a.parentElement;if(!v)return;const y=Math.max(1,v.clientWidth),D=Math.max(1,v.clientHeight);i.setSize(y,D,!1),m.setSize(y,D),S.setSize(y,D),_.setSize(y,D),c.aspect=y/D,c.updateProjectionMatrix()}const Jn=new ResizeObserver(Qn);a.parentElement&&Jn.observe(a.parentElement),Qn();const os=new Go;let Je=0;return{setPanelCount(v){v!==ze&&Zn(v)},setTargets({azimuthDeg:v,tiltDeg:y,speedDegPerSec:D}){Ze=v,Qe=y,typeof D=="number"&&(qn=D)},snapToTargets({azimuthDeg:v,tiltDeg:y}){Ce=v,Fe=y,Ze=v,Qe=y,vn(Ce,Fe)},updateEnvironment({solarPos:v,cloudiness:y,albedo:D,ambientTemp:Y=20,latDeg:de,dayOfYear:he}){Ke.updateTrajectoryArc(de,he),Ke.updateSunPosition(v,y);const Z=Kt(v.alphaSDeg,v.gammaSDeg);$t.copy(Z);const J=ka({dayOfYear:he,ambientTemp:Y,albedo:D});kt=J;const et=Math.max(0,v.alphaSDeg),Se=Math.max(0,Math.min(1,(v.alphaSDeg+2)/14)),gt=1-y*.72,ee=Math.max(0,1-Math.abs(v.alphaSDeg-3)/11)*(1-y*.6),Qt=Math.max(.15,Math.min(1,(v.alphaSDeg+10)/6)),Et=1.2+y*8.5+ee*2.2,eo=Math.max(.18,(2.2-y*1.4+J.snowFactor*.25)*Qt),to=.002+y*.014;if(M.sunPosition.value.copy(Z),M.turbidity.value=Et,M.rayleigh.value=eo,M.mieCoefficient.value=to,M.mieDirectionalG.value=.82,ve){const Ge=(.035+Se*.68)*(1-.28*y),yn=pe.lerp(1,.92,J.snowFactor*.5),Sn=pe.lerp(1,1.08,J.snowFactor*.5);let lt=Ge*yn,Ut=Ge,Gt=Ge*Sn;lt=pe.lerp(lt,Ge*1.15,ee*.55),Ut=pe.lerp(Ut,Ge*.68,ee*.55),Gt=pe.lerp(Gt,Ge*.42,ee*.55);const wn=1-Se;lt=pe.lerp(lt,.032,wn*.9),Ut=pe.lerp(Ut,.05,wn*.9),Gt=pe.lerp(Gt,.095,wn*.9),ie.uDayTint.value.setRGB(lt,Ut,Gt),ie.uHorizonHaze.value.setRGB(pe.lerp(.03,pe.lerp(.68,.92,ee*.65),Se),pe.lerp(.05,pe.lerp(.78,.62,ee*.65),Se),pe.lerp(.1,pe.lerp(.92,.46,ee*.65),Se)),ie.uHazeAmount.value=.03+y*.14+ee*.1,ie.uSnowFactor.value=J.snowFactor,ie.uAutumnFactor.value=J.autumnFactor,ie.uSpringFactor.value=J.springFactor,ie.uSunDir.value.copy(Z),ie.uDayFactor.value=Se,ie.uCloudiness.value=y}else{O.sunPosition.value.copy(Z),O.turbidity.value=Et,O.rayleigh.value=eo,O.mieCoefficient.value=to,O.mieDirectionalG.value=.82,E.position.copy(Z).multiplyScalar(82),E.visible=v.alphaSDeg>-2,T.color.setRGB(pe.lerp(.09,.52,J.snowFactor),pe.lerp(.13,.56,J.snowFactor),pe.lerp(.06,.64,J.snowFactor));const Ge=Math.abs(v.alphaSDeg-A)+Math.abs(v.gammaSDeg-F),yn=Math.abs(y-H),Sn=Math.abs(J.snowFactor-k);if(R===null||Je-W>.25&&(Ge>1.8||yn>.05||Sn>.1)){const lt=L.fromScene(z,.02);r.environment=lt.texture,R&&R.dispose(),R=lt,A=v.alphaSDeg,F=v.gammaSDeg,H=y,k=J.snowFactor,W=Je}}if(r.environmentIntensity=.05+Se*(.58-y*.22),i.toneMappingExposure=.6+Se*.16,b.opacity=Math.max(0,Math.min(.85,(-v.alphaSDeg-1)/8))*(1-y*.8),v.alphaSDeg>-2){B.position.copy(_e).addScaledVector(Z,260);const Ge=Math.max(0,Math.min(1,et/30));B.color.setHSL(.08+Ge*.04,.85-Ge*.7,.65+Ge*.32),B.intensity=(.32+Se*3.15)*gt}else B.position.set(_e.x-140,200,_e.z-120),B.color.setHex(6583435),B.intensity=.28;Zt=y,at.copy(B.color),ie.uSunColor.value.copy(at),ft.uSunDir.value.copy(Z),ft.uSunColor.value.copy(at),ft.uClearFactor.value=gt,ft.uDayFactor.value=Se,te.intensity=.06+Se*(.2-y*.04),te.color.setRGB(pe.lerp(.36,.52,J.snowFactor),pe.lerp(.62,.74,J.snowFactor),1),te.groundColor.setRGB(pe.lerp(.11,.48,J.snowFactor),pe.lerp(.16,.54,J.snowFactor),pe.lerp(.07,.64,J.snowFactor)),K.uCloudiness.value=y,K.uSnowFactor.value=J.snowFactor,K.uAutumnFactor.value=J.autumnFactor,K.uSpringFactor.value=J.springFactor,K.uSunDir.value.copy(Z),K.uSunColor.value.copy(at),K.uHorizonHaze.value.copy(ie.uHorizonHaze.value),K.uHazeAmount.value=ie.uHazeAmount.value,K.uDayFactor.value=Se,ke.opacity=J.snowFactor*.88,ce.update({elapsed:Je,cloudiness:y,sunDir:Z,dayFactor:Se,sunsetFactor:ee})},updateSolarRays({enabled:v,solarPos:y,panelTiltDeg:D,panelAzimuthDeg:Y,cosTheta:de,cloudiness:he}){const Z=Kt(y.alphaSDeg,y.gammaSDeg);Ye.update({enabled:v,elapsed:Je,solarPos:y,sunDir:Z,panelTiltDeg:D,panelAzimuthDeg:Y,cosTheta:de,cloudiness:he,sunColor:at})},updateOLED(v){Ne.updateOLED(v,Je)},toggleCameraFocus(){if(Bt==="tracker"){Bt="electronics";const v=Ne.getFocusCameraPose();$n(v.position,v.target)}else{Bt="tracker";const v=Math.min(u.maxDistance*.7,6+(ze-1)*1.15);$n(new P(_e.x+v,2.6+ze*.25,_e.z+v),_e)}return Bt},getFocusMode(){return Bt},step(v=1){const y=Math.min(os.getDelta(),.05);Je+=y;const D=qn*y,Y=Ka(Ce,Ze),de=Qe-Fe,he=Math.abs(Y)>.1||Math.abs(de)>.1;if(Math.abs(Y)<=D?Ce=Ze:Ce+=Math.sign(Y)*D,Ce=(Ce+540)%360-180,Math.abs(de)<=D?Fe=Qe:Fe+=Math.sign(de)*D,vn(Ce,Fe),K.uTime.value=Je,ge.update(Je,v,kt,$t,at,Zt),be.update(y,Je,kt.snowFactor,v,_e),Ue){Ue.progress=Math.min(1,Ue.progress+y/.85);const Z=1-Math.pow(1-Ue.progress,3);c.position.lerpVectors(Ue.fromPos,Ue.toPos,Z),u.target.lerpVectors(Ue.fromTarget,Ue.toTarget,Z),Ue.progress>=1&&(Ue=null)}return u.update(),m.render(),{dt:y,elapsed:Je,currentAzimuthDeg:Ce,currentTiltDeg:Fe,isMotorMoving:he}},dispose(){Jn.disconnect(),Ke.dispose(),u.dispose(),G&&(G.geometry.dispose(),G.material.dispose()),se&&se.dispose(),R&&R.dispose(),m.dispose(),L.dispose(),i.dispose()}}}pn.register(ci,ui,di,Ko,Yo);function Ja(a){let e=null;function t(){const n=getComputedStyle(document.documentElement);return{text:n.getPropertyValue("--md-sys-color-on-surface-variant").trim()||"#555",grid:n.getPropertyValue("--md-sys-color-outline-variant").trim()||"#ccc",primary:n.getPropertyValue("--md-sys-color-primary").trim()||"#d97706",secondary:n.getPropertyValue("--md-sys-color-secondary").trim()||"#65a30d",tertiary:n.getPropertyValue("--md-sys-color-tertiary").trim()||"#0284c7",error:n.getPropertyValue("--md-sys-color-error").trim()||"#dc2626"}}function o(n,s,i){const r=t(),c=n.map(h=>h.label),u=n.map(h=>Number(h.kwh.toFixed(1))),l=n.map(h=>Number(h.motorKwh.toFixed(1))),d=n.map(h=>h.id==="two_axis"&&s==="two_axis"||s==="seasonal"&&h.n===i?r.primary:h.id==="two_axis"?r.tertiary:r.secondary);if(!e){e=new pn(a,{type:"bar",data:{labels:c,datasets:[{label:"Чиста виробітка",data:u,backgroundColor:d,borderRadius:6,borderSkipped:!1,stack:"yield"},{label:"Витрати приводу",data:l,backgroundColor:r.error,borderRadius:4,borderSkipped:!1,stack:"yield"}]},options:{responsive:!0,maintainAspectRatio:!1,animation:{duration:280},plugins:{legend:{display:!1},tooltip:{callbacks:{label(h){const m=n[h.dataIndex];if(h.datasetIndex===1)return`Витрати мотора: -${m.motorKwh.toFixed(1)} кВт·год/рік`;const p=m.gainPct>.05?` (+${m.gainPct.toFixed(1)}%)`:"";return`Чисто: ${Math.round(m.kwh)} кВт·год/рік${p} (Ген: ${Math.round(m.grossKwh)})`}}}},scales:{x:{stacked:!0,grid:{display:!1},ticks:{color:r.text,font:{size:10,weight:"600"}}},y:{stacked:!0,beginAtZero:!0,grid:{color:r.grid},ticks:{color:r.text,font:{size:10},callback(h){return`${h}`}},title:{display:!0,text:"кВт·год / рік (чиста + мотор)",color:r.text,font:{size:10,weight:"600"}}}}}});return}e.data.labels=c,e.data.datasets[0].data=u,e.data.datasets[0].backgroundColor=d,e.data.datasets[1].data=l,e.data.datasets[1].backgroundColor=r.error,e.options.scales.x.ticks.color=r.text,e.options.scales.y.ticks.color=r.text,e.options.scales.y.title.color=r.text,e.options.scales.y.grid.color=r.grid,e.update("none")}return{render:o,dispose(){e&&(e.destroy(),e=null)}}}pn.register(hi,mi,pi,Ko,Yo,fi);const Yn=document.createElement("canvas");Yn.width=1;Yn.height=1;const Vt=Yn.getContext("2d",{willReadFrequently:!0});function De(a,e=1){const t=getComputedStyle(document.documentElement).getPropertyValue(a).trim();if(!t||!Vt)return`rgba(120, 120, 120, ${e})`;Vt.clearRect(0,0,1,1),Vt.fillStyle=t,Vt.fillRect(0,0,1,1);const[o,n,s]=Vt.getImageData(0,0,1,1).data;return`rgba(${o}, ${n}, ${s}, ${e})`}function er(a){let e=null,t=12,o=0;const n={id:"timeMarker",afterDatasetsDraw(l){const{ctx:d,chartArea:h,scales:m}=l;if(!h||!m?.x||!m?.y)return;const p=m.x.getPixelForValue(yt(t,0,24)),S=m.y.getPixelForValue(Math.max(0,o));d.save(),d.beginPath(),d.setLineDash([4,4]),d.strokeStyle=De("--md-sys-color-primary",.65),d.lineWidth=1.5,d.moveTo(p,h.top),d.lineTo(p,h.bottom),d.stroke(),d.setLineDash([]),d.beginPath(),d.arc(p,yt(S,h.top,h.bottom),5,0,Math.PI*2),d.fillStyle=De("--md-sys-color-primary"),d.fill(),d.lineWidth=2,d.strokeStyle=De("--md-sys-color-surface-container-lowest"),d.stroke(),d.restore()}};function s(l){const d=l.dayOfYear,h=l.mode==="fixed"?yt(l.manualTiltDeg,0,no):yt(Po(1,365,l.latDeg,l.cloudiness,l.albedo).betaOpt,0,no),m=[],p=[];for(let S=0;S<=96;S+=1){const g=S*.25,_=It(l.latDeg,d,g),C=Un({mode:l.mode,oneAxisType:l.oneAxisType,seasonalN:l.seasonalN,protection:l.protection,latDeg:l.latDeg,N:d,solarPos:_,manualTiltDeg:l.manualTiltDeg,manualAzimuthDeg:l.manualAzimuthDeg,cloudiness:l.cloudiness,albedo:l.albedo});let w=.02*l.panelCount;l.mode==="two_axis"&&l.protection==="none"&&(w=_.isDaylight?l.motorPowerW:.5*l.panelCount);const M=In({latDeg:l.latDeg,N:d,t:g,mode:l.mode,panelTiltDeg:C.beta,panelAzimuthDeg:C.gamma,cloudiness:l.cloudiness,ambientTemp:l.ambientTemp,albedo:l.albedo,etaSTC:l.etaSTC,area:l.area,motorPowerW:w}),z=In({latDeg:l.latDeg,N:d,t:g,mode:"fixed",panelTiltDeg:h,panelAzimuthDeg:0,cloudiness:l.cloudiness,ambientTemp:l.ambientTemp,albedo:l.albedo,etaSTC:l.etaSTC,area:l.area,motorPowerW:0});m.push({x:g,y:Math.round(Math.max(0,M.netPowerW))}),p.push({x:g,y:Math.round(Math.max(0,z.grossPowerW))})}return{activePts:m,basePts:p}}function i(){if(!e)return;const l=De("--md-sys-color-on-surface-variant"),d=De("--md-sys-color-outline-variant",.65),h=De("--md-sys-color-primary"),m=De("--md-sys-color-primary",.16),p=De("--md-sys-color-outline");e.data.datasets[0].borderColor=h,e.data.datasets[0].backgroundColor=m,e.data.datasets[1].borderColor=p,e.options.scales.x.ticks.color=l,e.options.scales.y.ticks.color=l,e.options.scales.y.title.color=l,e.options.scales.x.grid.color=d,e.options.scales.y.grid.color=d}function r(l){if(!a)return;const{activePts:d,basePts:h}=s(l);if(!e){e=new pn(a,{type:"line",data:{datasets:[{label:"Активний режим",data:d,borderColor:De("--md-sys-color-primary"),backgroundColor:De("--md-sys-color-primary",.16),borderWidth:2.5,pointRadius:0,fill:!0,tension:.28},{label:"Фіксована база",data:h,borderColor:De("--md-sys-color-outline"),borderDash:[5,4],borderWidth:1.8,pointRadius:0,fill:!1,tension:.28}]},plugins:[n],options:{responsive:!0,maintainAspectRatio:!1,animation:!1,plugins:{legend:{display:!1},tooltip:{mode:"index",intersect:!1,callbacks:{title:m=>Dt(m[0].parsed.x),label:m=>`${m.dataset.label}: ${m.parsed.y} Вт`}}},scales:{x:{type:"linear",min:0,max:24,grid:{color:De("--md-sys-color-outline-variant",.65)},ticks:{stepSize:4,color:De("--md-sys-color-on-surface-variant"),font:{size:10},callback:m=>Dt(m)}},y:{beginAtZero:!0,grid:{color:De("--md-sys-color-outline-variant",.65)},ticks:{color:De("--md-sys-color-on-surface-variant"),font:{size:10}},title:{display:!0,text:"Вт",color:De("--md-sys-color-on-surface-variant"),font:{size:10,weight:"600"}}}}}});return}e.data.datasets[0].data=d,e.data.datasets[1].data=h,i(),e.update("none")}function c(l,d){t=l,o=d,e&&e.draw()}function u(){e&&(i(),e.update("none"))}return{render:r,setCurrentTime:c,refreshTheme:u,dispose(){e&&(e.destroy(),e=null)}}}function tr(a){const e=Number(a.min),t=Number(a.max),o=Number(a.value),n=t>e?(o-e)/(t-e)*100:0;a.style.setProperty("--pct",`${n.toFixed(2)}%`)}function xt(a,e,t){document.querySelectorAll(a).forEach(o=>{const n=o.dataset[e]===String(t);o.setAttribute("aria-pressed",n?"true":"false")})}function nr(a){return a>=.5?`${a.toFixed(2)} (сніг)`:a<=.15?`${a.toFixed(2)} (ґрунт)`:`${a.toFixed(2)} (трава)`}function or(a,e){const t={sunStateBadge:document.getElementById("sun-state-badge"),modeStatusBadge:document.getElementById("mode-status-badge"),topDatetime:document.getElementById("top-datetime-readout"),btnThemeToggle:document.getElementById("btn-theme-toggle"),btnToggleSheet:document.getElementById("btn-toggle-sheet"),btnCloseSheet:document.getElementById("btn-close-sheet"),sideSheet:document.getElementById("control-side-sheet"),btnPlayPause:document.getElementById("btn-play-pause"),playPauseLabel:document.getElementById("play-pause-label"),btnFocusElectronics:document.getElementById("btn-focus-electronics"),focusBtnLabel:document.getElementById("focus-btn-label"),btnStormToolbar:document.getElementById("btn-storm-toolbar"),btnSnowToolbar:document.getElementById("btn-snow-toolbar"),btnStormSheet:document.getElementById("btn-storm-sheet"),btnSnowSheet:document.getElementById("btn-snow-sheet"),btnCompareTracking:document.getElementById("btn-compare-tracking"),btnCompareToolbar:document.getElementById("btn-compare-toolbar"),btnRaysToolbar:document.getElementById("btn-rays-toolbar"),toggleSolarRays:document.getElementById("toggle-solar-rays"),compareTrackingLabel:document.getElementById("compare-tracking-label"),sliderLat:document.getElementById("slider-lat"),valLat:document.getElementById("val-lat"),sliderDay:document.getElementById("slider-day"),valDay:document.getElementById("val-day"),metaSunrise:document.getElementById("meta-sunrise"),metaSunset:document.getElementById("meta-sunset"),sliderTime:document.getElementById("slider-time"),valTime:document.getElementById("val-time"),metaSunElev:document.getElementById("meta-sun-elev"),metaSunAz:document.getElementById("meta-sun-az"),sliderCloud:document.getElementById("slider-cloud"),valCloud:document.getElementById("val-cloud"),sliderTemp:document.getElementById("slider-temp"),valTemp:document.getElementById("val-temp"),sliderAlbedo:document.getElementById("slider-albedo"),valAlbedo:document.getElementById("val-albedo"),sliderEta:document.getElementById("slider-eta"),valEta:document.getElementById("val-eta"),sliderPanelCount:document.getElementById("slider-panel-count"),valPanelCount:document.getElementById("val-panel-count"),sliderArea:document.getElementById("slider-area"),valArea:document.getElementById("val-area"),boxFixed:document.getElementById("box-fixed"),boxSeasonal:document.getElementById("box-seasonal"),valSeasonalOpt:document.getElementById("val-seasonal-opt"),sliderManualTilt:document.getElementById("slider-manual-tilt"),valManualTilt:document.getElementById("val-manual-tilt"),sliderManualAz:document.getElementById("slider-manual-az"),valManualAz:document.getElementById("val-manual-az"),sliderMotorSpeed:document.getElementById("slider-motor-speed"),valMotorSpeed:document.getElementById("val-motor-speed"),sliderMotorPower:document.getElementById("slider-motor-power"),valMotorPower:document.getElementById("val-motor-power"),mechAnglesReadout:document.getElementById("mech-angles-readout"),mechMotorStatus:document.getElementById("mech-motor-status"),kpiPower:document.getElementById("kpi-power"),kpiIrr:document.getElementById("kpi-irr"),kpiEta:document.getElementById("kpi-eta"),kpiTcell:document.getElementById("kpi-tcell"),kpiDaily:document.getElementById("kpi-daily"),kpiDailyM2:document.getElementById("kpi-daily-m2"),kpiGain:document.getElementById("kpi-gain"),kpiFixedBase:document.getElementById("kpi-fixed-base"),cmpSeasTitle:document.getElementById("cmp-seas-title"),cmpSeasGen:document.getElementById("cmp-seas-gen"),cmpSeasMot:document.getElementById("cmp-seas-mot"),cmpSeasNet:document.getElementById("cmp-seas-net"),cmp2axGen:document.getElementById("cmp-2ax-gen"),cmp2axMot:document.getElementById("cmp-2ax-mot"),cmp2axNet:document.getElementById("cmp-2ax-net")};function o(l){const d=typeof l=="boolean"?!l:!t.sideSheet.classList.contains("is-collapsed");t.sideSheet.classList.toggle("is-collapsed",d),t.btnToggleSheet.setAttribute("aria-expanded",d?"false":"true")}t.btnToggleSheet.addEventListener("click",()=>o()),t.btnCloseSheet.addEventListener("click",()=>o(!1)),t.btnThemeToggle.addEventListener("click",()=>{const l=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=l,e.onThemeChange?.(l)}),t.btnPlayPause.addEventListener("click",()=>{a.isPlaying=!a.isPlaying,r()}),document.querySelectorAll(".speed-btn").forEach(l=>{l.addEventListener("click",()=>{a.simSpeed=Number(l.dataset.speed),r()})}),document.querySelectorAll(".sim-mode-btn").forEach(l=>{l.addEventListener("click",()=>{a.simMode=l.dataset.simmode,a.simMode==="year"&&(a.solarTime<9||a.solarTime>15)&&(a.solarTime=12),r(),e.onStateChange?.("time")})}),t.btnFocusElectronics.addEventListener("click",()=>{const d=e.onToggleFocus?.()==="electronics";t.btnFocusElectronics.setAttribute("aria-pressed",d?"true":"false"),t.focusBtnLabel.textContent=d?"Огляд трекера":"Огляд електроніки"});function n(l){a.protection=a.protection===l?"none":l,e.onStateChange?.("mech")}t.btnStormToolbar.addEventListener("click",()=>n("storm")),t.btnStormSheet.addEventListener("click",()=>n("storm")),t.btnSnowToolbar.addEventListener("click",()=>n("snow")),t.btnSnowSheet.addEventListener("click",()=>n("snow"));const s=l=>{a.showSolarRays=!!l,r()};t.toggleSolarRays.addEventListener("change",()=>s(t.toggleSolarRays.checked)),t.btnRaysToolbar.addEventListener("click",()=>s(!a.showSolarRays)),document.querySelectorAll(".count-chip").forEach(l=>{l.addEventListener("click",()=>{a.panelCount=Number(l.dataset.count),e.onStateChange?.("field")})}),t.sliderPanelCount.addEventListener("input",()=>{a.panelCount=Number(t.sliderPanelCount.value),e.onStateChange?.("field")}),document.querySelectorAll(".city-chip").forEach(l=>{l.addEventListener("click",()=>{const d=oo.find(h=>h.id===l.dataset.city);d&&(a.cityId=d.id,a.latDeg=d.lat,e.onStateChange?.("annual"))})}),document.querySelectorAll(".season-btn").forEach(l=>{l.addEventListener("click",()=>{const d=ss[l.dataset.season];d&&(a.seasonId=d.id,a.dayOfYear=d.dayOfYear,a.ambientTemp=d.ambientTemp,a.albedo=d.albedo,e.onStateChange?.("annual"))})}),document.querySelectorAll(".mode-btn").forEach(l=>{l.addEventListener("click",()=>{a.mode=l.dataset.mode,a.protection="none",e.onStateChange?.("mech")})});const i=()=>{a.mode=a.mode==="two_axis"?"seasonal":"two_axis",a.protection="none",e.onStateChange?.("mech")};t.btnCompareTracking.addEventListener("click",i),t.btnCompareToolbar.addEventListener("click",i),document.querySelectorAll(".seasonal-n-btn").forEach(l=>{l.addEventListener("click",()=>{a.seasonalN=Number(l.dataset.n),a.mode!=="seasonal"&&(a.mode="seasonal"),e.onStateChange?.("annual")})}),t.sliderLat.addEventListener("input",()=>{a.latDeg=Number(t.sliderLat.value);const l=oo.find(d=>Math.abs(d.lat-a.latDeg)<.05);a.cityId=l?l.id:null,e.onStateChange?.("annual")}),t.sliderDay.addEventListener("input",()=>{a.dayOfYear=Number(t.sliderDay.value),a.seasonId=null,e.onStateChange?.("env")}),t.sliderTime.addEventListener("input",()=>{a.solarTime=Number(t.sliderTime.value),e.onStateChange?.("time")}),t.sliderCloud.addEventListener("input",()=>{a.cloudiness=Number(t.sliderCloud.value)/100,e.onStateChange?.("annual")}),t.sliderTemp.addEventListener("input",()=>{a.ambientTemp=Number(t.sliderTemp.value),a.seasonId=null,e.onStateChange?.("annual")}),t.sliderAlbedo.addEventListener("input",()=>{a.albedo=Number(t.sliderAlbedo.value),a.seasonId=null,e.onStateChange?.("annual")}),t.sliderEta.addEventListener("input",()=>{a.etaSTC=Number(t.sliderEta.value)/100,e.onStateChange?.("annual")}),t.sliderArea.addEventListener("input",()=>{a.area=Number(t.sliderArea.value),e.onStateChange?.("annual")}),t.sliderManualTilt.addEventListener("input",()=>{a.manualTiltDeg=Number(t.sliderManualTilt.value),a.protection="none",e.onStateChange?.("mech")}),t.sliderManualAz.addEventListener("input",()=>{a.manualAzimuthDeg=Number(t.sliderManualAz.value),a.protection="none",e.onStateChange?.("mech")}),t.sliderMotorSpeed.addEventListener("input",()=>{a.actuatorSpeed=Number(t.sliderMotorSpeed.value),e.onStateChange?.("speed")}),t.sliderMotorPower.addEventListener("input",()=>{a.motorPowerW=Number(t.sliderMotorPower.value),e.onStateChange?.("annual")});function r(){t.btnPlayPause.setAttribute("aria-pressed",a.isPlaying?"true":"false"),t.playPauseLabel.textContent=a.isPlaying?"Пауза":"Старт",xt(".speed-btn","speed",a.simSpeed),xt(".sim-mode-btn","simmode",a.simMode),xt(".city-chip","city",a.cityId||""),xt(".season-btn","season",a.seasonId||""),xt(".mode-btn","mode",a.mode),xt(".seasonal-n-btn","n",a.seasonalN),xt(".count-chip","count",a.panelCount),t.toggleSolarRays.checked=a.showSolarRays,t.btnRaysToolbar.setAttribute("aria-pressed",a.showSolarRays?"true":"false");const l=a.mode==="two_axis";t.btnCompareTracking.setAttribute("aria-pressed",l?"true":"false"),t.btnCompareToolbar.setAttribute("aria-pressed",l?"true":"false"),t.compareTrackingLabel.textContent=l?"2-вісне стеження активне (порівняння)":"Увімкнути 2-вісне стеження (порівняння)",a.protection==="storm"?t.modeStatusBadge.textContent="Шторм 0°":a.protection==="snow"?t.modeStatusBadge.textContent="Скид снігу 80°":a.mode==="two_axis"?t.modeStatusBadge.textContent="2-вісний (порівняння)":a.mode==="fixed"?t.modeStatusBadge.textContent="Фіксований":t.modeStatusBadge.textContent=`Сезонний (${a.seasonalN}×, Пд)`;const d=a.protection==="storm",h=a.protection==="snow";if(t.btnStormToolbar.setAttribute("aria-pressed",d?"true":"false"),t.btnStormSheet.setAttribute("aria-pressed",d?"true":"false"),t.btnSnowToolbar.setAttribute("aria-pressed",h?"true":"false"),t.btnSnowSheet.setAttribute("aria-pressed",h?"true":"false"),t.boxFixed.hidden=a.mode!=="fixed",t.boxSeasonal.hidden=a.mode!=="seasonal",a.mode==="seasonal"){const{dayStart:_,dayEnd:C}=is(a.dayOfYear,a.seasonalN),{betaOpt:w}=Po(_,C,a.latDeg,a.cloudiness,a.albedo);t.valSeasonalOpt.textContent=`β_opt = ${Math.min(85,w)}° · γ = 0° (Пд)`}t.sliderLat.value=a.latDeg,t.valLat.textContent=`${a.latDeg.toFixed(2)}°`,t.sliderDay.value=a.dayOfYear;const m=as(a.dayOfYear);t.valDay.textContent=`${a.dayOfYear} · ${m}`;const p=Fn(a.latDeg,a.dayOfYear);t.metaSunrise.textContent=`Схід: ${Dt(p.sunrise)}`,t.metaSunset.textContent=`Захід: ${Dt(p.sunset)}`,t.sliderTime.value=a.solarTime;const S=Dt(a.solarTime);t.valTime.textContent=S,t.topDatetime.textContent=`${m} · ${S}`,t.sliderCloud.value=Math.round(a.cloudiness*100),t.valCloud.textContent=`${Math.round(a.cloudiness*100)}%`,t.sliderTemp.value=a.ambientTemp,t.valTemp.textContent=`${a.ambientTemp>0?"+":""}${a.ambientTemp}°C`,t.sliderAlbedo.value=a.albedo,t.valAlbedo.textContent=nr(a.albedo),t.sliderEta.value=a.etaSTC*100,t.valEta.textContent=`${(a.etaSTC*100).toFixed(1)}%`,t.sliderPanelCount.value=a.panelCount;const g=a.area*a.panelCount;t.valPanelCount.textContent=`${a.panelCount} шт · ${g.toFixed(1)} м²`,t.sliderArea.value=a.area,t.valArea.textContent=`${a.area.toFixed(1)} м²`,t.sliderManualTilt.value=a.manualTiltDeg,t.valManualTilt.textContent=`${a.manualTiltDeg}°`,t.sliderManualAz.value=a.manualAzimuthDeg,t.valManualAz.textContent=`${a.manualAzimuthDeg}°`,t.sliderMotorSpeed.value=a.actuatorSpeed,t.valMotorSpeed.textContent=`${a.actuatorSpeed}°/с`,t.sliderMotorPower.value=a.motorPowerW,t.valMotorPower.textContent=`${a.motorPowerW} Вт`,document.querySelectorAll(".m3-slider").forEach(tr)}function c(l){if(!l||l.length<2)return;const d=l.find(m=>m.n===a.seasonalN)||l[2],h=l.find(m=>m.id==="two_axis")||l[l.length-1];t.cmpSeasTitle.textContent=`Сезонний (${d.label})`,t.cmpSeasGen.textContent=`Ген: ${Math.round(d.grossKwh)} кВт·год`,t.cmpSeasMot.textContent=`Мотор: -${d.motorKwh.toFixed(1)} кВт·год`,t.cmpSeasNet.textContent=`Чисто: ${Math.round(d.kwh)} кВт·год/рік`,t.cmp2axGen.textContent=`Ген: ${Math.round(h.grossKwh)} кВт·год`,t.cmp2axMot.textContent=`Мотор: -${h.motorKwh.toFixed(1)} кВт·год`,t.cmp2axNet.textContent=`Чисто: ${Math.round(h.kwh)} кВт·год/рік`}function u({solarPos:l,inst:d,daily:h,currentAzimuthDeg:m,currentTiltDeg:p,isMotorMoving:S,activeMotorW:g}){l.cosThetaZ>.05?(t.sunStateBadge.dataset.state="day",t.sunStateBadge.textContent="День"):l.alphaSDeg>-6?(t.sunStateBadge.dataset.state="twilight",t.sunStateBadge.textContent="Сутінки"):(t.sunStateBadge.dataset.state="night",t.sunStateBadge.textContent="Ніч"),t.metaSunElev.textContent=`Висота Сонця: ${l.alphaSDeg.toFixed(1)}°`,t.metaSunAz.textContent=`Азимут: ${l.gammaSDeg.toFixed(1)}°`,t.mechAnglesReadout.textContent=`Кути: γ = ${m.toFixed(1)}° · β = ${p.toFixed(1)}°`,a.mode==="two_axis"?t.mechMotorStatus.textContent=g>1?`Стеження (-${Math.round(g)} Вт)`:"Ніч (-0.5 Вт)":S?t.mechMotorStatus.textContent=`Регулювання (-${a.motorPowerW} Вт)`:t.mechMotorStatus.textContent="Сон (~0 Вт)",t.kpiPower.textContent=`${Math.round(Math.max(0,d.netPowerW))} Вт`;const _=g<.1?"0":g.toFixed(1).replace(".0","");t.kpiIrr.textContent=`Ген: ${Math.round(d.grossPowerW)} - Мотор: ${_} Вт`,t.kpiEta.textContent=`${(d.eta*100).toFixed(1)}%`,t.kpiTcell.textContent=`T_cell: ${d.cellTemp.toFixed(1)}°C`,t.kpiDaily.textContent=`${h.dailyKwh.toFixed(2)} кВт·год`,t.kpiDailyM2.textContent=`Привід: -${Math.round(h.dailyMotorWh)} Вт·год/д`;const C=h.gainPct>=0?"+":"";t.kpiGain.textContent=`${C}${h.gainPct.toFixed(1)}%`,t.kpiFixedBase.textContent=`База: ${h.fixedDailyKwh.toFixed(2)} кВт·год`}return r(),{syncControls:r,updateComparisonSummary:c,updateReadouts:u}}const f={cityId:"kyiv",latDeg:50.45,seasonId:"summer",dayOfYear:172,solarTime:12,isPlaying:!1,simSpeed:10,simMode:"day",cloudiness:.1,ambientTemp:28,albedo:.2,etaSTC:.21,area:18,panelCount:1,showSolarRays:!0,mode:"seasonal",oneAxisType:"azimuth",seasonalN:4,protection:"none",manualTiltDeg:35,manualAzimuthDeg:0,actuatorSpeed:24,motorPowerW:18,batterySoc:76};let Jo=null,wt=null;function sr(){return f.protection==="storm"?"STORM":f.protection==="snow"?"SNOW":f.mode==="fixed"?"FIXED":f.mode==="seasonal"?`SEAS-${f.seasonalN}`:"2AX-CMP"}const ir=document.getElementById("scene-canvas"),ar=document.getElementById("annual-chart"),Bn=Ja(ar),Xn=er(document.getElementById("daily-power-chart"));let Mt=null;const rr=document.getElementById("model-loader"),cn=document.getElementById("model-loader-text"),dt=Qa({canvas:ir,onDragSolarTime(a){f.isPlaying=!1,f.solarTime=yt(a,0,24),Mt?.syncControls(),gn()},onDragStateChange(a){const e=document.getElementById("sun-hint-pill");e&&(e.style.opacity=a?"0.35":"1")},onModelProgress(a){cn&&a!==null&&(cn.textContent=`Завантаження 3D-моделі… ${a}%`)},onModelLoaded(){rr?.classList.add("is-hidden")},onModelError(){cn&&(cn.textContent="Не вдалося завантажити 3D-модель (panel.glb)")}});function lr(){return{...f,N:f.dayOfYear,area:f.area*f.panelCount,motorPowerW:f.motorPowerW*f.panelCount}}function Ft(a=!0){const e=lr();Jo=rs(e),Xn.render(e),a&&(wt=ls(e),Bn.render(wt,f.mode,f.seasonalN),Mt?.updateComparisonSummary(wt))}function gn(){const a=It(f.latDeg,f.dayOfYear,f.solarTime),e=Un({mode:f.mode,oneAxisType:f.oneAxisType,seasonalN:f.seasonalN,protection:f.protection,latDeg:f.latDeg,N:f.dayOfYear,solarPos:a,manualTiltDeg:f.manualTiltDeg,manualAzimuthDeg:f.manualAzimuthDeg,cloudiness:f.cloudiness,albedo:f.albedo});dt.setTargets({azimuthDeg:e.gamma,tiltDeg:e.beta,speedDegPerSec:f.actuatorSpeed}),dt.updateEnvironment({solarPos:a,cloudiness:f.cloudiness,albedo:f.albedo,ambientTemp:f.ambientTemp,latDeg:f.latDeg,dayOfYear:f.dayOfYear})}Mt=or(f,{onStateChange(a){Mt.syncControls(),a==="field"?(dt.setPanelCount(f.panelCount),Ft(!0)):a==="annual"?Ft(!0):(a==="mech"||a==="env")&&Ft(!1),a==="mech"&&(Bn.render(wt,f.mode,f.seasonalN),Mt.updateComparisonSummary(wt)),gn()},onToggleFocus(){return dt.toggleCameraFocus()},onThemeChange(){wt&&Bn.render(wt,f.mode,f.seasonalN),Xn.refreshTheme()}});Ft(!0);gn();const cr=It(f.latDeg,f.dayOfYear,f.solarTime),Eo=Un({mode:f.mode,oneAxisType:f.oneAxisType,seasonalN:f.seasonalN,protection:f.protection,latDeg:f.latDeg,N:f.dayOfYear,solarPos:cr,manualTiltDeg:f.manualTiltDeg,manualAzimuthDeg:f.manualAzimuthDeg,cloudiness:f.cloudiness,albedo:f.albedo});dt.snapToTargets({azimuthDeg:Eo.gamma,tiltDeg:Eo.beta});let At=f.dayOfYear;function ur(a){return a>=335||a<=59?"winter":a>=60&&a<=151?"spring":a>=152&&a<=243?"summer":"autumn"}function Ao(a){f.seasonId=ur(a),f.ambientTemp=Math.round(10-15*Math.cos(2*Math.PI*(a-18)/365)),f.albedo=f.ambientTemp<=0?.65:.2}let Co=-1,Do=-1;function es(){requestAnimationFrame(es);const a=f.protection==="storm"?2.4:1,e=dt.step(a);if(f.isPlaying){if(f.simMode==="year"){const l=f.simSpeed===60?30:f.simSpeed===10?14:6;for(At+=e.dt*l;At>365;)At-=365;const d=Math.max(1,Math.min(365,Math.floor(At)));d!==f.dayOfYear&&(f.dayOfYear=d,Ao(d),Ft(!1))}else{const l=e.dt*f.simSpeed/60;f.solarTime+=l,f.solarTime>=24&&(f.solarTime-=24,f.dayOfYear=f.dayOfYear%365+1,At=f.dayOfYear,Ao(f.dayOfYear),Ft(!1))}Mt.syncControls(),gn()}else At=f.dayOfYear;const t=It(f.latDeg,f.dayOfYear,f.solarTime),o=f.motorPowerW*f.panelCount;let n=.02*f.panelCount,s="SLEEP";f.mode==="two_axis"&&f.protection==="none"?t.isDaylight?(n=e.isMotorMoving?o:o*.65,s="TRACK"):(n=.5*f.panelCount,s="STBY"):e.isMotorMoving&&(n=o,s="MOVE");const i=In({latDeg:f.latDeg,N:f.dayOfYear,t:f.solarTime,mode:f.mode,panelTiltDeg:e.currentTiltDeg,panelAzimuthDeg:e.currentAzimuthDeg,cloudiness:f.cloudiness,ambientTemp:f.ambientTemp,albedo:f.albedo,etaSTC:f.etaSTC,area:f.area*f.panelCount,motorPowerW:n});dt.updateSolarRays({enabled:f.showSolarRays,solarPos:t,panelTiltDeg:e.currentTiltDeg,panelAzimuthDeg:e.currentAzimuthDeg,cosTheta:i.cosTheta,cloudiness:f.cloudiness});const r=yt(i.netPowerW/13.2-.15,-6,25);if(f.isPlaying){const l=e.dt*f.simSpeed/60;f.batterySoc=yt(f.batterySoc+r*12.8*l/256*100,12,100)}const c=12+f.batterySoc/100*1.6+(r>0?.2:-.15);dt.updateOLED({modeLabel:sr(),timeStr:Dt(f.solarTime),statusTag:s,azimuthDeg:e.currentAzimuthDeg,tiltDeg:e.currentTiltDeg,grossPowerW:i.grossPowerW,motorPowerW:n,netPowerW:Math.max(0,i.netPowerW),irradiance:i.It,cellTemp:i.cellTemp,batterySoc:f.batterySoc,batteryVoltage:c,batteryCurrentA:r});const u=Math.max(0,i.netPowerW);(Math.abs(f.solarTime-Co)>1e-4||Math.abs(u-Do)>.5)&&(Co=f.solarTime,Do=u,Xn.setCurrentTime(f.solarTime,u)),Mt.updateReadouts({solarPos:t,inst:i,daily:Jo,currentAzimuthDeg:e.currentAzimuthDeg,currentTiltDeg:e.currentTiltDeg,isMotorMoving:e.isMotorMoving,activeMotorW:n})}requestAnimationFrame(es);
