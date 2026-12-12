import * as THREE from './vendor/three.module.js';
import { furniture } from './viewer.js';
let previewRenderer;const previewCache=new Map();
document.addEventListener('studio-template-preview',event=>{
const {template:t,ready}=event.detail;
if(previewCache.has(t.id))return ready(previewCache.get(t.id));
try{
previewRenderer||=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
previewRenderer.setSize(480,340);previewRenderer.setPixelRatio(1);previewRenderer.shadowMap.enabled=true;previewRenderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#eeece7');
scene.add(new THREE.HemisphereLight(0xffffff,0x8c8171,2));const sun=new THREE.DirectionalLight(0xffffff,3);sun.position.set(-3,10,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const extent=Math.max(t.width,t.depth);sun.shadow.camera.left=-extent;sun.shadow.camera.right=extent;sun.shadow.camera.top=extent;sun.shadow.camera.bottom=-extent;scene.add(sun);
function box(w,h,d,x,y,z,color){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.85}));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
box(t.width,.12,t.depth,t.width/2,-.06,t.depth/2,'#c6b193');
for(let x=.3;x<t.width;x+=.3)box(.007,.003,t.depth,x,.003,t.depth/2,'#ad987d');
for(const wall of t.walls){const length=Math.hypot(wall.x2-wall.x1,wall.y2-wall.y1);const high=(wall.y1<.1&&wall.y2<.1)||(wall.x1<.1&&wall.x2<.1);const h=high?1.65:.22;const mesh=box(length,h,wall.thickness||.12,(wall.x1+wall.x2)/2,h/2,(wall.y1+wall.y2)/2,'#e6e0d5');mesh.rotation.y=-Math.atan2(wall.y2-wall.y1,wall.x2-wall.x1);}
for(const item of t.items){const row=catalog.find(r=>r.id===item.catalog_id);scene.add(furniture({...item,name:item.name||row?.name||item.shape||'Furniture',height:item.height||.75,rotation:item.rotation||0}));}
const camera=new THREE.PerspectiveCamera(35,480/340,.1,200);camera.position.set(t.width/2+extent*.95,extent*1.05,t.depth/2+extent*1.1);camera.lookAt(t.width/2,.2,t.depth/2);previewRenderer.render(scene,camera);const src=previewRenderer.domElement.toDataURL('image/png');previewCache.set(t.id,src);ready(src);scene.traverse(o=>{o.geometry?.dispose();if(o.material)o.material.dispose();});
}catch(error){console.warn('3D preview unavailable; using architectural plan.',error.message);}
});
// Promote real product photographs. Keep schematic tools available in a separate drawer.
const collected=document.querySelector('.collected-library');
if(collected){collected.open=true;collected.querySelector('summary').textContent='Product collection · 625 catalog products';library.prepend(collected);}
const samples=document.createElement('details');samples.className='sample-symbol-drawer';samples.innerHTML='<summary>Basic planning furniture · schematic models</summary>';const libraryRoot=document.querySelector('.planning-library');if(libraryRoot){libraryRoot.before(samples);samples.append(libraryRoot);}
const heading=document.createElement('div');heading.className='product-library-heading';heading.innerHTML='<small>MOCOF MATERIAL & FURNITURE LIBRARY</small><h3>Choose your products</h3><p>Browse product images, search names or model codes, and place fixed-size items in your design. Catalog images are references; 3D items use schematic geometry.</p>';library.prepend(heading);
$('collection').value='products';limit=24;renderCatalog();
