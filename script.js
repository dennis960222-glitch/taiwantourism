import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const spots = [
 {id:1,name:'台北 101',region:'北部',area:'台北市',category:'城市地標',tag:'北部・城市風景',desc:'從城市高處欣賞台北天際線，感受繁華都會與山景交織的風貌。',x:0.49,y:0.86,color:0xe49a66},
 {id:2,name:'九份老街',region:'北部',area:'新北市',category:'山城老街',tag:'北部・山城風情',desc:'漫步在依山而建的巷弄間，欣賞紅燈籠、茶樓與海岸山景。',x:0.59,y:0.91,color:0xd58d62},
 {id:3,name:'日月潭',region:'中部',area:'南投縣',category:'湖泊風景',tag:'中部・湖光山色',desc:'搭船或沿著湖畔步道欣賞湖面景色，感受群山環繞的寧靜。',x:0.48,y:0.53,color:0x5d9f91},
 {id:4,name:'阿里山',region:'中部',area:'嘉義縣',category:'森林山景',tag:'中部・森林鐵道',desc:'探索森林步道與山林景觀，體驗阿里山獨特的自然風貌。',x:0.43,y:0.43,color:0x699b78},
 {id:5,name:'安平古堡',region:'南部',area:'台南市',category:'歷史古蹟',tag:'南部・歷史文化',desc:'認識台南早期的歷史故事，感受古蹟建築與老城區文化。',x:0.38,y:0.27,color:0xd9a36e},
 {id:6,name:'駁二藝術特區',region:'南部',area:'高雄市',category:'藝文景點',tag:'南部・港灣藝術',desc:'走訪由舊倉庫改造的藝文空間，欣賞展覽、裝置藝術與港灣風景。',x:0.34,y:0.22,color:0xd48c68},
 {id:7,name:'太魯閣周邊',region:'東部',area:'花蓮縣',category:'峽谷山景',tag:'東部・壯麗山谷',desc:'欣賞東部山脈與峽谷地形，出發前請留意官方最新開放資訊。',x:0.69,y:0.54,color:0x659a82},
 {id:8,name:'三仙台',region:'東部',area:'台東縣',category:'海岸風景',tag:'東部・海岸風光',desc:'欣賞太平洋海岸景觀與特色拱橋，感受東海岸的自然魅力。',x:0.69,y:0.29,color:0x5b9ca0}
];

const listEl=document.querySelector('#spotList'), regionEl=document.querySelector('#regionFilter'), searchEl=document.querySelector('#searchInput');
let selected=spots[0], trip=[], labelsVisible=true, scene,camera,renderer,controls, islandGroup, markerObjects=[], routeLine;
const mapEl=document.querySelector('#threeMap');
function renderList(){
 const q=searchEl.value.trim().toLowerCase(), region=regionEl.value;
 const filtered=spots.filter(s=>(region==='全部'||s.region===region)&&(`${s.name}${s.area}${s.category}`.toLowerCase().includes(q)));
 document.querySelector('#resultCount').textContent=`${filtered.length.toString().padStart(2,'0')} 個景點`;
 listEl.innerHTML=filtered.length?filtered.map(s=>`<button class="spot-item ${s.id===selected.id?'selected':''}" data-id="${s.id}"><span class="spot-number">${String(s.id).padStart(2,'0')}</span><span class="spot-info"><b>${s.name}</b><small>${s.area}・${s.category}</small></span></button>`).join(''):'<div class="no-results">找不到符合的景點</div>';
 listEl.querySelectorAll('[data-id]').forEach(b=>b.addEventListener('click',()=>selectSpot(Number(b.dataset.id),true)));
}
function selectSpot(id,focus=false){
 selected=spots.find(s=>s.id===id)||spots[0]; renderList();
 document.querySelector('#detailIndex').textContent=`${String(selected.id).padStart(2,'0')} / 08`;
 document.querySelector('#detailName').textContent=selected.name;
 document.querySelector('#detailRegion').textContent=`${selected.region} ${selected.area.toUpperCase()}`;
 document.querySelector('#detailTag').textContent=selected.tag;
 document.querySelector('#detailDescription').textContent=selected.desc;
 document.querySelector('#detailCategory').textContent=selected.category;
 document.querySelector('#addToTrip').textContent=trip.some(s=>s.id===id)?'✓ 已加入我的行程':'＋ 加入我的行程';
 if(focus&&camera&&controls){const p=spotPosition(selected);const target=new THREE.Vector3(p.x,p.y,0.3);controls.target.lerp(target,.65);}
 updateMarkers();
}
function spotPosition(s){return {x:(s.x-.5)*5.0,y:(s.y-.5)*8.1};}
function makeIsland(){
 const pts=[[-.16,-4.25],[-.62,-3.7],[-.77,-2.85],[-.91,-1.8],[-.83,-.8],[-.68,.25],[-.45,1.25],[-.31,2.35],[-.02,3.5],[.42,4.1],[.68,3.65],[.74,2.65],[.83,1.65],[.76,.55],[.67,-.55],[.52,-1.6],[.38,-2.55],[.2,-3.55]];
 const shape=new THREE.Shape(); shape.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>shape.lineTo(p[0],p[1]));shape.closePath();
 const geom=new THREE.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.09,bevelThickness:.08});
 const mesh=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color:0x83ad91,roughness:.95,flatShading:true}));mesh.position.z=-.16;mesh.castShadow=true;mesh.receiveShadow=true;islandGroup.add(mesh);
 // Faceted mountain ridges
 const mountainData=[[-.18,2.7,.72],[-.02,2.05,.82],[.12,1.25,.7],[-.08,.4,.8],[.05,-.45,.68],[-.12,-1.25,.78],[-.25,-2.2,.62],[.02,-2.9,.55],[.25,1.95,.48],[.22,-.25,.5]];
 mountainData.forEach(([x,y,r],i)=>{const h=.48+(i%4)*.17;const g=new THREE.ConeGeometry(r,h,5,1);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:i%2?0x638d78:0x729c80,flatShading:true,roughness:1}));m.position.set(x,y,.08+h/2);m.rotation.z=i*.53;m.castShadow=true;islandGroup.add(m);});
 // small coastal foothills
 for(let i=0;i<24;i++){const x=(Math.sin(i*8.13)*.55),y=(Math.cos(i*4.7)*3.4);const g=new THREE.ConeGeometry(.18+(i%3)*.06,.25+(i%4)*.08,4);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:i%2?0x9bb99a:0x7fa68c,flatShading:true}));m.position.set(x,y,.08);islandGroup.add(m);}
}
function init3D(){
 try{
 scene=new THREE.Scene();scene.background=new THREE.Color(0xd7e8df);
 camera=new THREE.PerspectiveCamera(36,mapEl.clientWidth/mapEl.clientHeight,.1,100);camera.position.set(8,-10,12);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(mapEl.clientWidth,mapEl.clientHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;mapEl.prepend(renderer.domElement);
 scene.add(new THREE.AmbientLight(0xffffff,1.8));const sun=new THREE.DirectionalLight(0xffffff,2.5);sun.position.set(-4,5,10);sun.castShadow=true;scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0xd7e8df,roughness:1}));floor.position.z=-.5;scene.add(floor);
 islandGroup=new THREE.Group();scene.add(islandGroup);makeIsland();
 // subtle map grid
 const grid=new THREE.GridHelper(30,30,0xaecbc0,0xc5dbd1);grid.rotation.x=Math.PI/2;grid.position.z=-.48;scene.add(grid);
 spots.forEach(s=>{const p=spotPosition(s),g=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.42,7),new THREE.MeshStandardMaterial({color:0xf4f0df}));stem.position.z=.24;g.add(stem);const ball=new THREE.Mesh(new THREE.SphereGeometry(.105,16,12),new THREE.MeshStandardMaterial({color:s.color,emissive:s.color,emissiveIntensity:.12}));ball.position.z=.48;g.add(ball);const ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.018,6,24),new THREE.MeshBasicMaterial({color:0xffffff}));ring.position.z=.47;g.add(ring);g.position.set(p.x,p.y,.25);g.userData.spotId=s.id;islandGroup.add(g);markerObjects.push(g);});
 controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.06;controls.enablePan=true;controls.minDistance=7;controls.maxDistance=23;controls.maxPolarAngle=Math.PI*.48;controls.target.set(0,0,0);
 const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2();
 renderer.domElement.addEventListener('click',e=>{const r=renderer.domElement.getBoundingClientRect();mouse.x=((e.clientX-r.left)/r.width)*2-1;mouse.y=-((e.clientY-r.top)/r.height)*2+1;raycaster.setFromCamera(mouse,camera);const hits=raycaster.intersectObjects(markerObjects,true);if(hits.length){let o=hits[0].object;while(o&&!o.userData.spotId)o=o.parent;if(o)selectSpot(o.userData.spotId);}});
 document.querySelector('#mapLoading').style.display='none';
 const animate=()=>{requestAnimationFrame(animate);controls.update();markerObjects.forEach(m=>{m.children[1].scale.setScalar(m.userData.spotId===selected.id?1.35:1);});renderer.render(scene,camera);};animate();
 window.addEventListener('resize',()=>{if(!renderer)return;camera.aspect=mapEl.clientWidth/mapEl.clientHeight;camera.updateProjectionMatrix();renderer.setSize(mapEl.clientWidth,mapEl.clientHeight);});
 }catch(err){document.querySelector('#mapLoading').textContent='3D 地圖載入失敗，請確認網路連線或使用新版瀏覽器。';console.error(err);}
}
function updateMarkers(){markerObjects.forEach(m=>{const active=m.userData.spotId===selected.id;m.children[1].material.emissiveIntensity=active?.5:.12;m.children[2].visible=active;});}
function renderTrip(){
 const el=document.querySelector('#tripList');document.querySelector('#tripCount').textContent=`${trip.length} 個景點`;
 el.innerHTML=trip.length?trip.map((s,i)=>`<div class="trip-row"><span><b>${String(i+1).padStart(2,'0')}.</b> ${s.name}<small>${s.area}</small></span><button class="remove-trip" data-remove="${s.id}" aria-label="移除${s.name}">×</button></div>`).join(''):'<div class="empty-trip">還沒有加入景點，從上方挑選一個喜歡的地方吧！</div>';
 el.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{trip=trip.filter(s=>s.id!==Number(b.dataset.remove));renderTrip();selectSpot(selected.id);}));
 document.querySelector('#addToTrip').textContent=trip.some(s=>s.id===selected.id)?'✓ 已加入我的行程':'＋ 加入我的行程';
}
regionEl.addEventListener('change',renderList);searchEl.addEventListener('input',renderList);
document.querySelector('#addToTrip').addEventListener('click',()=>{if(!trip.some(s=>s.id===selected.id))trip.push(selected);renderTrip();});
document.querySelector('#clearTrip').addEventListener('click',()=>{trip=[];renderTrip();});
document.querySelector('#copyTrip').addEventListener('click',async()=>{if(!trip.length){alert('請先加入至少一個景點！');return;}const txt='我的台灣小旅行\\n'+trip.map((s,i)=>`${i+1}. ${s.name}（${s.area}）`).join('\\n');try{await navigator.clipboard.writeText(txt);alert('行程已複製！');}catch{alert(txt);}});
document.querySelector('#resetView').addEventListener('click',()=>{if(controls){camera.position.set(8,-10,12);controls.target.set(0,0,0);controls.update();}});
document.querySelector('#toggleLabels').addEventListener('click',()=>{labelsVisible=!labelsVisible;markerObjects.forEach(m=>m.visible=labelsVisible);});
document.querySelector('#mobileMenu').addEventListener('click',()=>document.querySelector('.top-nav').classList.toggle('open'));
selectSpot(1);renderTrip();init3D();
