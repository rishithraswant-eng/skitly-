import * as THREE from './vendor/three.module.js';

export function createGarden(container){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let dark=document.documentElement.dataset.theme==='dark',active=false,raf=0,last=0,t=0,pointer={x:0,y:0};
 let renderer;try{renderer=new THREE.WebGLRenderer({alpha:false,antialias:innerWidth>600,powerPreference:'low-power'});}catch{container.style.background='radial-gradient(ellipse at 90% 10%,#f7b6d2,#fff5f8 70%)';return {setActive(){},setTheme(){}};}
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;container.append(renderer.domElement);
 const scene=new THREE.Scene();scene.background=new THREE.Color('#fff1f6');scene.fog=new THREE.FogExp2('#fff1f6',.025);
 const camera=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,.1,70);camera.position.set(0,1.7,16);camera.lookAt(0,2,0);
 scene.add(new THREE.HemisphereLight('#fff3fa','#bd7c9a',3));const sun=new THREE.DirectionalLight('#fff7e9',3);sun.position.set(-5,10,8);scene.add(sun);const rim=new THREE.DirectionalLight('#ff9dc8',2);rim.position.set(8,5,-4);scene.add(rim);
 let seed=482;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const bark=new THREE.MeshStandardMaterial({color:'#926a7d',roughness:.85});const blossomMaterials=[new THREE.MeshStandardMaterial({color:'#ffd1e4',roughness:.54,metalness:.04,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:'#f7a6ca',roughness:.6,side:THREE.DoubleSide}),new THREE.MeshStandardMaterial({color:'#fff1f6',roughness:.45,side:THREE.DoubleSide})];
 const petalShape=new THREE.Shape();petalShape.moveTo(0,0);petalShape.bezierCurveTo(-.1,.09,-.11,.22,-.035,.25);petalShape.quadraticCurveTo(0,.23,.02,.25);petalShape.bezierCurveTo(.13,.23,.11,.09,0,0);const petalGeometry=new THREE.ShapeGeometry(petalShape,6);
 const trees=[],flowerPositions=[];
 function branch(group,start,direction,length,radius,depth){const end=start.clone().add(direction.clone().multiplyScalar(length));const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius*.57,radius,length,7),bark);mesh.position.copy(start).lerp(end,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);group.add(mesh);
  if(depth<=1){for(let i=0;i<9;i++){const u=.2+rand()*.8;flowerPositions.push({group,position:start.clone().lerp(end,u).add(new THREE.Vector3((rand()-.5)*.7,(rand()-.5)*.6,(rand()-.5)*.65)),size:.55+rand()*.7});}}
  if(depth>0)for(let i=0;i<(depth===4?2:3);i++){const next=direction.clone().add(new THREE.Vector3((rand()-.5)*1.2,rand()*.45-.12,(rand()-.5)*.85)).normalize();branch(group,end,next,length*(.57+rand()*.19),radius*.58,depth-1);}
 }
 for(const [x,y,z,lean,scale]of [[-8,-4,-3,.5,1.2],[8,-3,-1,-.65,1.1],[-11,-2,-11,.45,1.2],[10,-3,-10,-.45,1.4]]){const group=new THREE.Group();group.position.set(x,y,z);group.scale.setScalar(scale);scene.add(group);branch(group,new THREE.Vector3(),new THREE.Vector3(lean,1,0).normalize(),3,.21,4);trees.push(group);}
 const dummy=new THREE.Object3D();
 for(const tree of trees){const buds=flowerPositions.filter(p=>p.group===tree);for(let m=0;m<3;m++){const selected=buds.filter((_,i)=>i%3===m);const flowers=new THREE.InstancedMesh(petalGeometry,blossomMaterials[m],selected.length*5);let index=0;for(const bud of selected){const tiltX=(rand()-.5)*2,tiltY=(rand()-.5)*2;const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX,tiltY,rand()*6));for(let k=0;k<5;k++){dummy.position.copy(bud.position);dummy.quaternion.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),k*Math.PI*2/5));dummy.scale.setScalar(bud.size);dummy.updateMatrix();flowers.setMatrixAt(index++,dummy.matrix);}}tree.add(flowers);}}
 const count=innerWidth<600?45:90,petals=new THREE.InstancedMesh(petalGeometry,blossomMaterials[1],count),floating=[];petals.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(petals);
 for(let i=0;i<count;i++)floating.push({x:(rand()-.5)*30,y:rand()*17-4,z:rand()*15-7,s:.35+rand()*.7,phase:rand()*6,speed:.13+rand()*.17});
 const glowGeometry=new THREE.SphereGeometry(.035,6,4),glows=new THREE.InstancedMesh(glowGeometry,new THREE.MeshBasicMaterial({color:'#ffe9be',transparent:true,opacity:.6}),25);for(let i=0;i<25;i++){dummy.position.set((rand()-.5)*24,rand()*9,rand()*10-6);dummy.scale.setScalar(.7+rand());dummy.updateMatrix();glows.setMatrixAt(i,dummy.matrix);}scene.add(glows);
 function frame(now){if(!active){raf=0;return;}const dt=Math.min((now-last)/1000,.05)||.016;last=now;if(!reduced.matches)t+=dt;
  for(let i=0;i<trees.length;i++){trees[i].rotation.z=Math.sin(t*.24+i)*.008;trees[i].rotation.y=Math.sin(t*.16+i)*.015;}
  for(let i=0;i<count;i++){const p=floating[i];const y=((p.y-t*p.speed+8)%18+18)%18-7;dummy.position.set(p.x+Math.sin(t*.3+p.phase)*1.2,y,p.z);dummy.rotation.set(t*.45+p.phase,t*.25+p.phase,Math.sin(t*.4+p.phase)*1.5);dummy.scale.setScalar(p.s);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix);}petals.instanceMatrix.needsUpdate=true;
  if(!reduced.matches){camera.position.x+=(pointer.x*.28-camera.position.x)*.015;camera.position.y+=(1.7-pointer.y*.2-camera.position.y)*.015;}camera.lookAt(0,2,0);renderer.render(scene,camera);if(!reduced.matches&&!document.hidden)raf=requestAnimationFrame(frame);else raf=0;
 }
 function kick(){if(active&&!raf){last=performance.now();raf=requestAnimationFrame(frame);}}
 const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();kick();};addEventListener('resize',resize);addEventListener('pointermove',e=>{pointer={x:e.clientX/innerWidth-.5,y:e.clientY/innerHeight-.5};},{passive:true});document.addEventListener('visibilitychange',kick);reduced.addEventListener('change',kick);
 return {setActive(value){active=value;if(value)kick();},setTheme(value){dark=value;const bg=new THREE.Color(dark?'#211525':'#fff1f6');scene.background=bg;scene.fog.color.copy(bg);sun.intensity=dark?.85:3;rim.intensity=dark?2.4:2;bark.color.set(dark?'#754d69':'#926a7d');kick();}};
}
