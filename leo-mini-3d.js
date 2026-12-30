import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const stage = document.getElementById('leoMini3DStage');
if (stage && !stage.dataset.ready) {
  stage.dataset.ready = '1';
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 1.55, 6.6);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  stage.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xbadfff, 0x24123f, 2.0));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(3, 5, 5); scene.add(key);
  const rim = new THREE.PointLight(0x278cff, 22, 8); rim.position.set(-2, 2.2, -1); scene.add(rim);
  const pink = new THREE.PointLight(0xd64cff, 12, 7); pink.position.set(2, 1.3, 1); scene.add(pink);

  const mat = (color, roughness=.72, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const skin = mat(0xffd5c9), hair = mat(0x24152f), hairHi = mat(0x43234e), cloth = mat(0x171a31), blue = mat(0x20baff,.3,.45), purple = mat(0x9a4cff,.35,.25), white = mat(0xf4f5ff), eye = mat(0x32152a,.25), pinkMat = mat(0xff6ab5,.35);
  const root = new THREE.Group(); scene.add(root);
  const body = new THREE.Group(); root.add(body);
  const sphere = (parent, x,y,z, sx,sy,sz, material) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1,24,18), material); m.position.set(x,y,z); m.scale.set(sx,sy,sz); parent.add(m); return m; };
  const box = (parent,x,y,z,sx,sy,sz,material, radius=.12) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),material); m.position.set(x,y,z); parent.add(m); return m; };
  const cylinder = (parent,x,y,z,r1,r2,h,material) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),material); m.position.set(x,y,z); parent.add(m); return m; };

  // Shoes and legs
  for (const side of [-1,1]) {
    const x=side*.23;
    const leg = cylinder(body,x,.48,0,.105,.12,.58,cloth); leg.rotation.z=side*.04;
    sphere(body,x,.18,.08,.16,.10,.25,blue);
    sphere(body,x,.19,.12,.15,.09,.22,cloth);
    box(body,x,.11,.23,.27,.09,.38,white);
    box(body,x,.12,.24,.22,.045,.30,blue);
  }
  // torso and jacket
  sphere(body,0,1.13,0,.43,.53,.28,cloth);
  box(body,0,1.1,.255,.08,.68,.055,blue);
  sphere(body,0,1.54,0,.18,.13,.16,skin);
  // head and hair
  const head = new THREE.Group(); head.position.set(0,2.02,0); body.add(head);
  sphere(head,0,0,0,.57,.62,.48,skin);
  sphere(head,0,.22,-.12,.61,.58,.48,hair);
  sphere(head,0,.48,-.05,.58,.23,.44,hair);
  sphere(head,-.48,-.12,.04,.17,.48,.25,hair);
  sphere(head,.48,-.12,.04,.17,.48,.25,hair);
  // bangs
  for(let i=0;i<5;i++){ const b=sphere(head,-.34+i*.17,.35+Math.sin(i)*.05,.35,.13,.25,.12,hairHi); b.rotation.z=(i-2)*-.13; }
  // face eyes, highlights, mouth and blush
  const eyes=[];
  for(const side of [-1,1]){
    const e=sphere(head,side*.21,-.04,.405,.105,.145,.055,eye); eyes.push(e);
    sphere(head,side*.21+.025,.015,.45,.035,.045,.02,white);
    sphere(head,side*.34,-.20,.39,.09,.045,.025,pinkMat);
  }
  const mouth=sphere(head,0,-.25,.42,.09,.035,.025,eye);
  // headphone band and ear cups
  const band=new THREE.Mesh(new THREE.TorusGeometry(.56,.055,10,48,Math.PI),blue); band.rotation.z=Math.PI; band.position.set(0,.08,-.02); head.add(band);
  for(const side of [-1,1]){
    sphere(head,side*.57,-.02,.02,.14,.22,.15,cloth);
    sphere(head,side*.60,-.02,.13,.10,.16,.055,blue);
    // cat ears
    const ear=new THREE.Mesh(new THREE.ConeGeometry(.20,.36,3),cloth); ear.position.set(side*.36,.56,-.02); ear.rotation.z=side*-.22; head.add(ear);
    const inner=new THREE.Mesh(new THREE.ConeGeometry(.11,.23,3),purple); inner.position.set(side*.36,.57,.105); inner.rotation.z=side*-.22; head.add(inner);
  }
  // arms with pivot joints
  const arms=[];
  for(const side of [-1,1]){
    const pivot=new THREE.Group(); pivot.position.set(side*.39,1.43,0); body.add(pivot);
    cylinder(pivot,0,-.27,0,.105,.12,.55,cloth);
    sphere(pivot,0,-.56,.02,.12,.12,.12,skin);
    box(pivot,0,-.18,.08,.20,.12,.12,purple);
    arms.push(pivot);
  }
  const floor=new THREE.Mesh(new THREE.TorusGeometry(1.05,.018,8,64),blue); floor.rotation.x=Math.PI/2; floor.position.y=.02; root.add(floor);
  const glow=new THREE.Mesh(new THREE.CircleGeometry(1.05,48),new THREE.MeshBasicMaterial({color:0x1766aa,transparent:true,opacity:.13})); glow.rotation.x=-Math.PI/2; glow.position.y=.005; root.add(glow);
  root.position.y=-.1;

  let action='idle', actionUntil=0, nextAutonomous=performance.now()+5000, t=0;
  const actions={
    greet:()=>{action='greet';actionUntil=performance.now()+2600;},
    dance:()=>{action='dance';actionUntil=performance.now()+4500;},
    hug:()=>{action='hug';actionUntil=performance.now()+2200;},
    rest:()=>{action='rest';actionUntil=performance.now()+5000;},
    walk:()=>{action='walk';actionUntil=performance.now()+3500;},
    talk:()=>{action='talk';actionUntil=performance.now()+2200;}
  };
  window.leoMini3DAction=(name='greet')=>{ if(actions[name]) actions[name](); };
  window.leoMini3DSetMood=(mood)=>{ stage.dataset.mood=mood||'ceria'; };
  // Existing Living Character buttons now trigger 3D actions too.
  document.querySelectorAll('#living .living-controls button').forEach((btn,i)=>btn.addEventListener('click',()=>actions[['greet','dance','hug','rest'][i]]?.()));
  const resize=()=>{const w=Math.max(220,stage.clientWidth||260),h=Math.max(240,stage.clientHeight||280);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  new ResizeObserver(resize).observe(stage); resize();
  const clock=new THREE.Clock();
  function animate(){ requestAnimationFrame(animate); const dt=Math.min(clock.getDelta(),.04); t+=dt; const now=performance.now();
    if(now>actionUntil && action!=='idle'){action='idle';nextAutonomous=now+4500+Math.random()*6000;}
    if(action==='idle' && now>nextAutonomous){action=['greet','talk','walk','dance'][Math.floor(Math.random()*4)];actionUntil=now+(action==='dance'?3000:1800);nextAutonomous=now+8000+Math.random()*6000;}
    body.position.y=Math.sin(t*2.1)*.035; head.rotation.y=Math.sin(t*.7)*.10; head.rotation.z=Math.sin(t*1.1)*.025;
    arms[0].rotation.z=-.12; arms[1].rotation.z=.12;
    root.rotation.y=Math.sin(t*.45)*.10;
    if(action==='greet'){arms[1].rotation.z=-2.35+Math.sin(t*12)*.28;head.rotation.z=-.08;}
    if(action==='dance'){body.rotation.z=Math.sin(t*7)*.18;arms[0].rotation.z=-1.8+Math.sin(t*9)*.25;arms[1].rotation.z=1.8-Math.sin(t*9)*.25;root.position.x=Math.sin(t*7)*.12;}
    else {body.rotation.z*=.85;root.position.x*=.8;}
    if(action==='hug'){arms[0].rotation.z=-.8;arms[1].rotation.z=.8;body.scale.setScalar(1.04);}
    else body.scale.setScalar(1);
    if(action==='rest'){body.rotation.z=.18;head.rotation.z=.22;arms[0].rotation.z=-.9;arms[1].rotation.z=.9;}
    if(action==='walk'){root.position.x=Math.sin(t*7)*.22;arms[0].rotation.z=-.45+Math.sin(t*9)*.35;arms[1].rotation.z=.45-Math.sin(t*9)*.35;}
    if(action==='talk'){mouth.scale.y=.035+Math.abs(Math.sin(t*16))*.09;}
    else mouth.scale.y=.035;
    const blink=Math.sin(t*1.8)>0.985? .025:1; eyes.forEach(e=>e.scale.y=.145*blink);
    floor.material.opacity=.75+.2*Math.sin(t*2); renderer.render(scene,camera);
  }
  animate();
}
