import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

const frag = `precision highp float;
uniform vec2 r; uniform float p;
float h(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*r)/min(r.x*.62,r.y*.8);
 float o=smoothstep(.1,.68,p);
 float z=mix(1.,1.3,smoothstep(.35,.65,p))*pow(14.,smoothstep(.73,.93,p));
 vec2 q=uv/z; float x=q.x/.75, b=max(1.-x*x,0.);
 float up=mix(-.08,.29,o)*b, lo=mix(-.08,-.23,o)*b;
 float grain=n(q*140.)*.5+n(q*35.)*.5;
 vec3 skin=vec3(.46,.29,.24)*(.85+.25*grain);
 skin*=1.-.75*smoothstep(.25,1.15,length(q*vec2(.8,1.)));
 skin*=1.-.3*exp(-abs(q.y-(.3+.12*o)*(1.-.5*x*x))*30.)*step(abs(x),1.2);
 skin+=.09*exp(-abs(q.y-up-.07)*14.)*b;
 vec3 c=skin;
 float inside=smoothstep(0.,.006,up-q.y)*smoothstep(0.,.006,q.y-lo)*step(abs(x),1.);
 float d=length(q), a=atan(q.y,q.x);
 vec3 eye=vec3(.78,.77,.78)*(.55+.45*b)+vec3(.05,-.02,-.02)*n(q*22.)*abs(x);
 float fib=n(vec2(a*38.,d*14.))*.6+n(vec2(a*90.,d*30.))*.4;
 vec3 iris=mix(vec3(.01,.08,.3),vec3(.15,.5,.9),fib);
 iris=mix(iris,vec3(.6,.75,.85),smoothstep(.16,.09,d)*fib);
 iris*=1.-.75*smoothstep(.18,.232,d);
 iris=mix(iris,vec3(.005,.008,.02),smoothstep(.098,.085,d+.008*n(vec2(a*20.,1.))));
 eye=mix(eye,iris,smoothstep(.237,.226,d));
 eye*=1.-.6*smoothstep(.11,0.,up-q.y);
 eye+=vec3(.95)*smoothstep(.038,.012,length((q-vec2(-.085,.09))*vec2(1.,1.4)));
 eye+=.45*smoothstep(.02,.004,length(q-vec2(.09,-.07)));
 c=mix(c,eye,inside);
 c=mix(c,vec3(.55,.25,.24),exp(-abs(q.y-lo)*130.)*b*.6);
 for(int i=0;i<2;i++){
  float top=i==0?1.:0.; float e=top>.5?up:lo;
  float dir=top>.5?mix(-1.,1.,smoothstep(.15,.7,o)):-1.;
  float len=(top>.5?.11:.045)*b+.001;
  float t=(q.y-e)*dir/len;
  float s=(q.x-q.x*t*len*1.6-t*t*.02*sign(q.x))*(top>.5?62.:48.);
  float w=abs(fract(s+h(vec2(floor(s),top))*.3)-.5);
  float lash=step(0.,t)*step(t,.55+.45*h(vec2(floor(s),2.+top)))*smoothstep(.24*(1.-t),0.,w)*step(abs(x),.98);
  c=mix(c,vec3(.025,.012,.012),max(lash,exp(-abs(q.y-e)*(top>.5?150.:300.))*step(abs(x),1.)*.85));
 }
 c*=mix(vec3(.55,.66,.95),vec3(1.),o*.75);
 c=mix(c,vec3(.98),smoothstep(.91,.99,p));
 gl_FragColor=vec4(c,1.);
}`

export default function EyeIntro({ done }: { done: () => void }) {
  const wrap = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  const [p, setP] = useState(0)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const cv = canvas.current!, gl = cv.getContext('webgl')
    if (!gl) { setFailed(true); return }
    const prog = gl.createProgram()!
    const add = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s) }
    add(gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}')
    add(gl.FRAGMENT_SHADER, frag)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setFailed(true); return }
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const R = gl.getUniformLocation(prog, 'r'), P = gl.getUniformLocation(prog, 'p')
    let cur = 0
    const draw = () => { gl.uniform1f(P, cur); gl.drawArrays(gl.TRIANGLES, 0, 3) }
    const size = () => {
      const k = Math.min(devicePixelRatio, 1.6)
      cv.width = cv.clientWidth * k; cv.height = cv.clientHeight * k
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(R, cv.width, cv.height); draw()
    }
    size(); addEventListener('resize', size)
    const st = ScrollTrigger.create({ trigger: wrap.current, start: 'top top', end: 'bottom bottom',
      onUpdate: s => { cur = s.progress; setP(cur); draw() } })
    return () => { st.kill(); removeEventListener('resize', size) }
  }, [])
  return (
    <section ref={wrap} className="intro">
      <div className="stage">
        <canvas ref={canvas} aria-label="An eye that opens as you scroll" />
        {failed && <p className="msg">Your browser can’t show the 3D opening. Skip to the shop.</p>}
        {p < 0.12 && <p className="msg">A new way to see.<small>Scroll to open</small></p>}
        {p > 0.6 && <div className="mark" style={{ opacity: Math.min(1, (p - 0.6) * 8), color: p > 0.93 ? '#070D1C' : '#fff' }}>
          <b>MOH</b>{p > 0.78 && <span>Mahalakshmi Optical Hub</span>}</div>}
        <button className="skip" onClick={done}>{p > 0.97 ? 'Enter store' : 'Skip intro'}</button>
      </div>
    </section>
  )
}
