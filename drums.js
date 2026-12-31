// Гранёные барабаны игровых автоматов: восемь карточек на барабане, картинка карточки меняется, пока она сзади.
import * as THREE from 'three';import {SAFE,U} from './look.js';
const N=8,A=Math.PI*2/N,mod=(a,b)=>((a%b)+b)%b;
export class Drums{
  // q: место из карты {m,w,h}; n барабанов; names: порядок рисунков; paint(g,имя,размер): рисует картинку на карточке
  constructor(ctx,q,n,names,paint,o){const s=ctx.low?128:192,cols=4,rows=Math.ceil(names.length/cols),c=document.createElement('canvas');c.width=s*cols;c.height=s*rows;const g=c.getContext('2d');names.forEach((k,i)=>{g.save();g.translate(i%cols*s,Math.floor(i/cols)*s);paint(g,k,s,i);g.restore();});
    this.t=new THREE.CanvasTexture(c);this.t.colorSpace=THREE.NoColorSpace;this.t.anisotropy=ctx.low?2:8;this.cols=cols;this.rows=rows;this.n=n;this.root=new THREE.Group();this.root.matrixAutoUpdate=false;this.root.matrix.set(...q.m,0,0,0,1);ctx.world.add(this.root);
    const fh=.205,ap=fh/2/Math.tan(A/2),w=q.w/n,W=w-.012;this.ap=ap;this.r=[];this.cur=[];
    for(let i=0;i<n;i++){const P=[],Nn=[],uv=[],ix=[],e=[];for(let j=0;j<N;j++){const a=j*A,cy=-Math.sin(a),cz=Math.cos(a),uy=Math.cos(a),uz=Math.sin(a),b=j*4;for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){P.push(x*W/2,cy*ap+uy*y*fh/2,cz*ap+uz*y*fh/2);Nn.push(0,cy,cz);uv.push(0,0);e.push(x,y);}ix.push(b,b+1,b+2,b,b+2,b+3);}
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('e',new THREE.Float32BufferAttribute(e,2));G.setIndex(ix);
      const m=new THREE.Mesh(G,new THREE.ShaderMaterial({uniforms:{map:{value:this.t},sp:{value:0},hl:{value:0},uA:U.uA,cell:{value:new THREE.Vector2(1/cols,1/rows)},tint:{value:new THREE.Color(o.tint)}},vertexShader:'attribute vec2 e;varying vec2 v,q;varying vec3 n;void main(){v=uv;q=e;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:SAFE+`uniform sampler2D map;uniform float sp,hl,uA;uniform vec2 cell;uniform vec3 tint;varying vec2 v,q;varying vec3 n;void main(){vec3 c=vec3(0.);float b=min(.42,abs(sp)*.02);for(int i=0;i<5;i++){float d=(float(i)-2.)*.25*b;float y=clamp((q.y*.5+.5)+d,.02,.98);c+=pw(texture2D(map,vec2(v.x,v.y+(y-(q.y*.5+.5))*cell.y)).rgb,vec3(2.2));}c*=.2;vec3 N=nz(n);float f=max(0.,dot(N,nz(vec3(0.,.35,1.))));float up=max(0.,dot(N,nz(vec3(0.,1.,.3))));float edge=smoothstep(1.,.93,max(abs(q.x),abs(q.y)));gl_FragColor=vec4(c*tint*(.16+1.25*f*f+.35*up)*(.25+.75*edge)*(.7+.3*uA)*(1.+hl),1.);}`}));
      m.position.set(-q.w/2+w*(i+.5),0,-ap-.045);this.root.add(m);this.r.push(m);this.cur.push(Array(N).fill(-1));}}
  // off: номер карточки по центру (дробный), sym(p): что на карточке p, sp: скорость для смаза
  set(i,off,sym,sp=0,hl=0){const m=this.r[i];m.rotation.x=-off*A;m.material.uniforms.sp.value=sp;m.material.uniforms.hl.value=hl;const uv=m.geometry.attributes.uv;let ch=false;
    for(let j=0;j<N;j++){const p=j+N*Math.round((off-j)/N),k=sym(p);if(this.cur[i][j]===k)continue;this.cur[i][j]=k;ch=true;const u0=(k%this.cols)/this.cols,v1=1-Math.floor(k/this.cols)/this.rows,du=1/this.cols,dv=1/this.rows;uv.setXY(j*4,u0,v1-dv);uv.setXY(j*4+1,u0+du,v1-dv);uv.setXY(j*4+2,u0+du,v1);uv.setXY(j*4+3,u0,v1);}if(ch)uv.needsUpdate=true;}
}
export{mod};
