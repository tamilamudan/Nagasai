import{j as s}from"./vendor-motion-DKsP5m93.js";import{r as n}from"./vendor-react-TwVk4SXz.js";import{c as g,g as b,h as m,d as C,i as y,j as E,M as v}from"./vendor-three-core-Di2pJFh1.js";import{C as M,u as j}from"./vendor-r3f-U7XNIq-v.js";new g(0,1,0);function L(){const[e,a]=n.useState(!1);return n.useEffect(()=>{if(typeof window>"u"||!window.matchMedia)return;const t=window.matchMedia("(prefers-reduced-motion: reduce)");a(t.matches);const r=o=>a(o.matches);return t.addEventListener?(t.addEventListener("change",r),()=>t.removeEventListener("change",r)):(t.addListener(r),()=>t.removeListener(r))},[]),e}function G(){const[e,a]=n.useState(!1);return n.useEffect(()=>{if(typeof window>"u")return;const t=()=>{const r=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent),o=window.innerWidth<768;a(r||o)};return t(),window.addEventListener("resize",t,{passive:!0}),()=>window.removeEventListener("resize",t)},[]),e}const p=n.createContext({reportContextLost:()=>{}});function P(){return n.useContext(p)}let d=null;function S(){if(d!==null)return d;if(typeof window>"u"||typeof document>"u")return!1;try{if(!window.WebGLRenderingContext)return d=!1,!1;const e=document.createElement("canvas"),a=e.getContext("webgl2",{antialias:!1})||e.getContext("webgl",{antialias:!1})||e.getContext("experimental-webgl",{antialias:!1});return d=!!(a&&typeof a.getParameter=="function"),d}catch{return d=!1,!1}}class W extends n.Component{constructor(a){super(a),this.state={hasError:!1}}static getDerivedStateFromError(){return{hasError:!0}}componentDidCatch(){}render(){return this.state.hasError?this.props.fallback||null:this.props.children}}function A({fallback:e=null,children:a,className:t=""}){const[r,o]=n.useState(null),[i,l]=n.useState(!1);return n.useEffect(()=>{o(S())},[]),r===null||r===!1||i?s.jsx("div",{className:`relative ${t}`,"data-webgl-fallback":"true",children:s.jsx("div",{className:"absolute inset-0",children:e})}):s.jsx(p.Provider,{value:{reportContextLost:()=>l(!0)},children:s.jsx(W,{fallback:s.jsx("div",{className:`relative ${t}`,"data-webgl-fallback":"true",children:s.jsx("div",{className:"absolute inset-0",children:e})}),children:s.jsx("div",{className:`relative ${t}`,children:a})})})}function F({pointerRef:e,reducedMotion:a}){const t=n.useRef(),r=n.useRef(),o=n.useMemo(()=>new b({transparent:!0,depthWrite:!1,wireframe:!0,uniforms:{uTime:{value:0},uPointer:{value:new C(0,0)},uColorGold:{value:new m("#E3C36C")},uColorJade:{value:new m("#2C5F4E")}},vertexShader:`
          varying vec2 vUv;
          varying float vElevation;
          uniform float uTime;
          uniform vec2 uPointer;

          void main() {
            vUv = uv;
            vec3 pos = position;
            float waveA = sin(pos.x * 1.15 + uTime * 0.75 + uPointer.x * 1.4) * 0.28;
            float waveB = cos(pos.y * 1.45 - uTime * 0.55 + uPointer.y * 1.2) * 0.22;
            float ridge = sin((pos.x + pos.y) * 0.8 + uTime * 0.4) * 0.16;
            pos.z += waveA + waveB + ridge;
            vElevation = pos.z;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,fragmentShader:`
          varying vec2 vUv;
          varying float vElevation;
          uniform vec3 uColorGold;
          uniform vec3 uColorJade;

          void main() {
            float mixFactor = clamp((vElevation + 0.45) * 1.1, 0.0, 1.0);
            vec3 color = mix(uColorJade, uColorGold, mixFactor * 0.78);
            float edgeFade = smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x)
                           * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
            gl_FragColor = vec4(color, edgeFade * 0.34);
          }
        `}),[]),i=n.useMemo(()=>{const u=new Float32Array(216);for(let c=0;c<72;c+=1){const h=((Math.sin(c*17.13)+1)*.5-.5)*10,x=((Math.cos(c*31.71)+1)*.5-.5)*4.5,w=((Math.sin(c*53.91)+1)*.5-.5)*2.5;u[c*3]=h,u[c*3+1]=x,u[c*3+2]=w}const f=new y;return f.setAttribute("position",new E(u,3)),f},[]);return n.useEffect(()=>()=>{o.dispose(),i.dispose()},[o,i]),j(({clock:l},u)=>{a||(o.uniforms.uTime.value=l.getElapsedTime(),e!=null&&e.current&&(o.uniforms.uPointer.value.x=v.lerp(o.uniforms.uPointer.value.x,e.current.x,Math.min(1,u*3.5)),o.uniforms.uPointer.value.y=v.lerp(o.uniforms.uPointer.value.y,e.current.y,Math.min(1,u*3.5))),r.current&&(r.current.rotation.y+=u*.025,e!=null&&e.current&&(r.current.position.x=v.lerp(r.current.position.x,e.current.x*.3,Math.min(1,u*2.5)))))}),s.jsxs("group",{children:[s.jsx("mesh",{ref:t,position:[1.1,-.35,-.6],rotation:[-.95,.12,-.22],material:o,children:s.jsx("planeGeometry",{args:[11,6.5,28,18]})}),s.jsx("points",{ref:r,geometry:i,children:s.jsx("pointsMaterial",{color:"#E3C36C",size:.036,sizeAttenuation:!0,transparent:!0,opacity:.58,depthWrite:!1})})]})}function U({pointerRef:e,inView:a}){const t=L(),r=G(),{reportContextLost:o}=P();return s.jsx(M,{frameloop:a&&!t?"always":"demand",dpr:r?1:[1,1.35],performance:{min:.5},camera:{position:[0,.4,4.8],fov:46,near:.1,far:40},gl:{alpha:!0,antialias:!1,powerPreference:"high-performance"},onCreated:({gl:i})=>{i.setClearColor(0,0),i.domElement.addEventListener("webglcontextlost",l=>{l.preventDefault(),o()},!1)},style:{width:"100%",height:"100%",background:"transparent"},children:s.jsx(n.Suspense,{fallback:null,children:s.jsx(F,{pointerRef:e,reducedMotion:t})})})}function I({pointerRef:e,className:a=""}){const t=n.useRef(null),[r,o]=n.useState(!0);return n.useEffect(()=>{const i=t.current;if(!i||typeof IntersectionObserver>"u")return;const l=new IntersectionObserver(u=>{o(u.some(f=>f.isIntersecting))},{rootMargin:"120px 0px"});return l.observe(i),()=>l.disconnect()},[]),s.jsx(A,{className:`pointer-events-none ${a}`,fallback:null,children:s.jsx("div",{ref:t,"aria-hidden":"true",className:"absolute inset-0 pointer-events-none",children:s.jsx(U,{pointerRef:e,inView:r})})})}export{I as AmbientShaderStage,I as default};
