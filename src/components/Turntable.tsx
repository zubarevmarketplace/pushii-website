'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Turntable.module.css';

type View = { angle: number; zoom: number; action: number; head: number };
type Part = 'fixed' | 'rocker' | 'pump' | 'cap';
type Group = [Part, keyof typeof paints, number, number, number];

const paints = {
  white: [0.98, 0.965, 0.95, 1],
  pink: [1, 0.725, 0.802, 1],
  label: [1, 1, 1, 1],
  glass: [0.86, 0.915, 0.935, 0.29],
  metal: [0.45, 0.42, 0.46, 1],
  collar: [0.94, 0.93, 0.92, 1],
  tube: [0.89, 0.88, 0.87, 1],
  dark: [0.25, 0.12, 0.21, 1],
};

// The mesh is in Blender coordinates, Z up. Rotation at the actual hinge, 178 mm.
const vertex = `
attribute vec3 position, normal;
attribute vec2 uv;
uniform vec4 camera, part;
uniform vec2 viewport;
varying vec3 n;
varying vec2 tex;
varying float height;
mat2 turn(float t) {
  float c=cos(t), s=sin(t);
  return mat2(c,s,-s,c);
}
void main() {
  vec3 p=position*0.005;
  p.z+=90.;
  vec3 v=normal;
  p.yz=turn(part.w)*(p.yz-vec2(0.,178.))+vec2(0.,178.);
  v.yz=turn(part.w)*v.yz;
  p.xy=turn(part.z)*p.xy;
  v.xy=turn(part.z)*v.xy;
  p.z+=part.y;
  height=p.z;
  p.z-=camera.z;
  p.xy=turn(camera.x)*p.xy;
  v.xy=turn(camera.x)*v.xy;
  p.x+=part.x;
  p.yz=turn(camera.y)*p.yz;
  v.yz=turn(camera.y)*v.yz;
  gl_Position=vec4((p.xz*camera.w+viewport.y*vec2(0.,1.))*vec2(viewport.x,1.),p.y/400.,1.);
  n=v;
  tex=uv;
}`;

const fragment = `
precision highp float;
varying vec3 n;
varying vec2 tex;
varying float height;
uniform vec4 paint;
uniform bool wrap;
uniform sampler2D label;
void main(){
  if (height < -0.1) discard;
  vec3 N=normalize(n);
  vec3 hue=wrap ? texture2D(label,tex).rgb : paint.rgb;
  float key=max(0.,dot(N,normalize(vec3(-.49,-.81,.46))));
  float fill=max(0.,dot(N,normalize(vec3(.8,-.4,.21))));
  float edge=pow(1.-abs(N.y),2.);
  float light=.675+.294*key+.127*fill;
  vec3 color=hue*light+vec3(.033,.003,.045)*(1.-key);
  float strip=exp(-pow(abs(N.x+.54)*11.,2.))+.72*exp(-pow(abs(N.x-.82)*13.,2.));
  color+=vec3(.98,.94,1.)*((wrap?.046:.145)*strip*(1.-abs(N.z))+.135*edge);
  color*=.81+.19*smoothstep(0.,6.,height);
  gl_FragColor=vec4(color,paint.a+(1.-paint.a)*edge);
}`;

const ease = (n: number) => {
  const x = Math.max(0, Math.min(1, n));
  return x*x*(3-2*x);
};

function studio(canvas: HTMLCanvasElement, bytes: ArrayBuffer, image: HTMLImageElement, spray: boolean) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) throw Error('WebGL');
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) || 'shader');
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error('WebGL program');
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const camera = uniform('camera'), part = uniform('part'), viewport = uniform('viewport');
  const wrap = uniform('wrap'), color = uniform('paint');
  const attributes = ['position', 'normal', 'uv'].map(name => gl.getAttribLocation(program, name));
  attributes.forEach(i => gl.enableVertexAttribArray(i));
  // Packed mesh: JSON group table, then interleaved vertices and 16-bit indices per draw.
  const length = new DataView(bytes).getUint32(0, true);
  const groups: Group[] = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, length)));
  const vertices = gl.createBuffer(), indices = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  const data = new Uint8Array(bytes, 4 + length);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  // A power-of-two WebGL 1 texture allows mipmaps. Keep the original label aspect in the linked image.
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=2048;
  sheet.getContext('2d')!.drawImage(image,0,0,sheet.width,sheet.height);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
  sheet.width=sheet.height=0;
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
  if(aniso) gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  function draw(view: View) {
    if (!gl) return;
    const { angle, zoom, action, head } = view;
    const lift = spray ? ease(action/.32) * (1-ease((action-.58)/.4)) : 0;
    const center = (spray ? 80+14*action : 91) + lift*85 + head*81 - zoom*15;
    const span = (spray ? 193+25*action : 214) + 196*lift - 146*head - zoom*78;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(camera, angle, .085+head*.3, center, 2/span);
    gl.uniform2f(viewport, canvas.height/canvas.width, .025);
    for (const [section, material, start, end, count] of groups) {
      let x=0, z=0, spin=0, tilt=0;
      if (section==='rocker') tilt=action*Math.PI/10;
      if (section==='cap') {
        if (action>=.46) continue;
        spin=6.28*ease(action/.18);
        z=7*ease(action/.18)+40*ease((action-.14)/.13);
        x=-240*ease((action-.23)/.23);
      }
      if (section==='pump') {
        if (action<=.24) continue;
        x=240*(1-ease((action-.24)/.28));
        z=178*(1-ease((action-.52)/.36))+6*(1-ease((action-.88)/.12));
        spin=6.28*(1-ease((action-.88)/.12));
      }
      gl.uniform4f(part,x,z,spin,tilt);
      gl.uniform4fv(color,paints[material]);
      gl.uniform1i(wrap,material==='label'?1:0);
      if (material==='glass') gl.enable(gl.BLEND);
      else gl.disable(gl.BLEND);
      gl.vertexAttribPointer(attributes[0],3,gl.SHORT,false,14,start);
      gl.vertexAttribPointer(attributes[1],3,gl.BYTE,true,14,start+6);
      gl.vertexAttribPointer(attributes[2],2,gl.UNSIGNED_SHORT,true,14,start+10);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, end);
    }
  }
  return {draw, destroy() {
    gl.deleteBuffer(vertices); gl.deleteBuffer(indices); gl.deleteTexture(texture); gl.deleteProgram(program);
  }};
}

type Command = 'left' | 'right' | 'back' | 'front' | 'zoom' | 'action';
const initial = {angle:0,zoom:0,action:0,head:0};

export function Turntable({sku}: {sku:string}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const command = useRef<(key:Command)=>void>(()=>{});
  const [status,setStatus]=useState<'wait'|'ready'|'fallback'>('wait');
  const [zoom,setZoom]=useState(false);
  const [active,setActive]=useState(false);
  const spray=sku.startsWith('SP');
  const asset=sku.toLowerCase();
  useEffect(()=>{
    const el=canvas.current!;
    const abort=new AbortController();
    const {signal}=abort;
    let cleanup=()=>{};
    async function load(){
      const image=new Image();
      image.src='/turntable/'+asset+'.webp';
      const [bytes]=await Promise.all([
        fetch('/turntable/'+(spray?'spray':'shampoo')+'.bin',{signal}).then(r=>{
          if (!r.ok) throw Error('mesh');
          return r.arrayBuffer();
        }),image.decode(),
      ]);
      if (signal.aborted) return;
      const scene=studio(el,bytes,image,spray);
      let view={...initial}, target={...initial}, frame=0;
      let drag:{id:number;x:number;angle:number}|undefined;
      const redraw=()=>scene.draw(view);
      const resize=new ResizeObserver(()=>{
        const scale=Math.min(2.5,Math.max(1.5,window.devicePixelRatio || 1));
        el.width=Math.round(el.clientWidth*scale); el.height=Math.round(el.clientHeight*scale);
        redraw();
      });
      resize.observe(el);
      const turn=(key:Command)=>{
        cancelAnimationFrame(frame);
        drag=undefined;
        const from={...view};
        if(key==='action'){
          target.action=1-target.action;
          target.head=spray?0:target.action;
          target.angle=target.action?(spray?1.18:2.5):0;
          target.zoom=0;
        }else if(key==='zoom'){
          target.zoom=1-target.zoom;
          target.head=0;
        }else if(key==='front'||key==='back'){
          target.angle=key==='front'?0:Math.PI;
          target.head=0;
        }else target.angle+=(key==='right'?1:-1)*Math.PI/4;
        setActive(!!target.action); setZoom(!!target.zoom);
        const delta=target.angle-from.angle;
        target.angle=from.angle+Math.atan2(Math.sin(delta),Math.cos(delta));
        const start=performance.now();
        const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:
          (target.action!==from.action?(spray?2900:1050):430);
        const tick=(time:number)=>{
          const progress=ms?Math.max(0,Math.min(1,(time-start)/ms)):1;
          for(const k of Object.keys(view) as (keyof View)[]){
            view[k]=from[k]+(target[k]-from[k])*(k==='action'?progress:ease(progress));
          }
          redraw();
          if(progress<1) frame=requestAnimationFrame(tick);
        };
        frame=requestAnimationFrame(tick);
      };
      command.current=turn;
      el.addEventListener('pointerdown',e=>{
        if(!e.isPrimary || e.button!==0) return;
        cancelAnimationFrame(frame);
        el.setPointerCapture(e.pointerId);
        target.angle=view.angle;
        view={...target};
        drag={id:e.pointerId,x:e.clientX,angle:view.angle};
        redraw();
      },{signal});
      el.addEventListener('pointermove',e=>{
        if(!drag||drag.id!==e.pointerId) return;
        view.angle=target.angle=drag.angle+(e.clientX-drag.x)*Math.PI*2/el.clientWidth;
        redraw();
      },{signal});
      el.addEventListener('lostpointercapture',()=>{drag=undefined},{signal});
      el.addEventListener('webglcontextlost',()=>setStatus('fallback'),{signal});
      cleanup=()=>{resize.disconnect();cancelAnimationFrame(frame);scene.destroy()};
      setStatus('ready');
    }
    const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
      if(!entries.some(entry=>entry.isIntersecting)) return;
      observer?.disconnect();
      load().catch(()=>{if(!signal.aborted) setStatus('fallback')});
    },{rootMargin:'350px'});
    if(observer) observer.observe(el.parentElement!);
    else setStatus('fallback');
    return ()=>{observer?.disconnect();abort.abort();cleanup()};
  },[asset,spray]);
  const ready=status==='ready';
  const fallback=status==='fallback';
  return <section id="turntable" className={styles.section} aria-labelledby="turntable-heading">
    <div className={`container ${styles.inner}`}>
      <div className={styles.title}>
        <h2 id="turntable-heading">{fallback?'Этикетка крупным планом':'Рассмотрите флакон'}</h2>
        <p>{fallback?'Откройте развёртку, чтобы прочитать обе стороны этикетки.':'Проведите по флакону пальцем или потяните мышью, чтобы повернуть его.'}</p>
      </div>
      <div className={styles.stage}>
        {!ready && <img className={styles.poster} loading="lazy" src={'/visuals/v07/'+asset+'.webp'} alt="Флакон PUSHII"/>}
        <canvas aria-label="Объёмная модель флакона. Для поворота используйте стрелки влево и вправо." role="img"
          tabIndex={ready?0:-1} ref={canvas} hidden={!ready} onKeyDown={e=>{
            if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
              e.preventDefault();command.current(e.key==='ArrowLeft'?'left':'right');
            }
          }}/>
        {ready && <>
          <button type="button" className={styles.left} aria-label="Повернуть влево" onClick={()=>command.current('left')}>‹</button>
          <button type="button" className={styles.right} aria-label="Повернуть вправо" onClick={()=>command.current('right')}>›</button>
        </>}
      </div>
      <div className={styles.controls}>
        {ready && <>
          <div className={styles.views}>
            <button type="button" onClick={()=>command.current('front')}>Спереди</button>
            <button type="button" onClick={()=>command.current('back')}>Сзади</button>
            <button type="button" aria-pressed={zoom} onClick={()=>command.current('zoom')}>{zoom?'Отдалить':'Приблизить'}</button>
          </div>
          <button type="button" className="button button-dark" aria-pressed={active} onClick={()=>command.current('action')}>
            {spray?(active?'Вернуть крышку':'Установить распылитель'):(active?'Закрыть крышку':'Открыть крышку')}
          </button>
        </>}
        <a href={'/turntable/'+asset+'.webp'} target="_blank" rel="noopener noreferrer">Посмотреть развёртку этикетки</a>
        <small>Ознакомительная модель. Полная маркировка — на упаковке.</small>
      </div>
    </div>
  </section>;
}
