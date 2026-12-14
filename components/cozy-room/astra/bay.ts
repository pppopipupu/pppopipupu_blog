import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { World } from "./world";

export function bay(w: World) {
  const time = { value: 0 };
  const sky = new T.Mesh(
    new T.SphereGeometry(540, 48, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { time },
      vertexShader: `
      varying vec3 world;
      void main(){
        world=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 world;
      uniform float time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(53.13,247.79)))*14358.427);}
      void main(){
        vec3 d=normalize(world-cameraPosition);
        float y=d.y;
        vec3 col=mix(vec3(1.,.13,.25),vec3(.37,.018,.56),smoothstep(.0,.19,y));
        col=mix(col,vec3(.019,.002,.102),smoothstep(.12,.43,y));
        vec2 uv=vec2(atan(d.x,-d.z),asin(y));
        vec2 sun=uv-vec2(-.034,.137);
        float r=length(sun);
        col+=vec3(.8,.18,.035)*exp(-10.*r);
        float stripe=smoothstep(.06,.1,fract(sun.y*65.)+min(0.,sun.y*3.6));
        if(r<.123) col=mix(col,mix(vec3(1.,.036,.29),vec3(1.,.95,.31),smoothstep(-.1,.077,sun.y)),stripe);
        vec2 p=uv*91.;
        float h=hash(floor(p));
        vec2 q=abs(fract(p)-.5);
        float star=.003/(.002+q.x*q.x+q.y*q.y);
        if(h>.95) col+=star*(.66+.34*sin(time*2.+h*900.))*smoothstep(.14,.26,y);
        float band=sin(uv.y*220.+sin(uv.x*6.+time*.08)*1.7);
        col+=.08*vec3(1.,.23,.48)*smoothstep(.96,1.,band)*(1.-smoothstep(.05,.27,y));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  w.scene.add(sky);
  const sea = new Reflector(new T.PlaneGeometry(700, 700), {
    textureWidth: 768,
    textureHeight: 512,
    multisample: 0,
    shader: {
      uniforms: { textureMatrix: { value: null }, color: { value: null }, tDiffuse: { value: null }, time },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 mirror;
        varying vec2 p;
        void main(){
          p=position.xy;
          mirror=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec4 mirror;
        varying vec2 p;
        uniform sampler2D tDiffuse;
        uniform float time;
        void main(){
          vec2 uv=mirror.xy/mirror.w;
          float a=sin(4.*p.y+1.2*sin(p.x*.8+time)+time*1.5);
          float b=sin(13.*p.y+sin(p.x*2.-time)+time*2.);
          float ripple=a+b*.53+sin(p.y*41.+p.x+time*3.)*.27;
          uv+=vec2(.003*b,.013*ripple);
          vec3 c=texture2D(tDiffuse,uv).rgb;
          c=c*vec3(.64,.5,.85)+vec3(.028,.006,.097);
          c+=smoothstep(1.48,1.8,ripple)*vec3(.32,.09,.22);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`,
    },
  });
  sea.rotation.x = -Math.PI / 2;
  w.scene.add(sea);
  w.cleanups.push(() => sea.getRenderTarget().dispose());
  const water = sea.material as T.ShaderMaterial;
  w.ticks.push((t) => {
    time.value = t;
    water.uniforms.time.value = t;
  });
}
