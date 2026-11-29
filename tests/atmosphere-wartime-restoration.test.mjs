import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {restoreWartimeFolios} from '../production/atmosphere/restore-f05-f08.mjs';
import {restageF05} from '../production/atmosphere/f05-foundry-restaging.mjs';
import {F05_CENTER,f05FoundryCue,mountCenteredF05} from '../src/vnext/proof/f05FoundrySequence.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {f08Cue,f08ThresholdCue} from '../src/vnext/f08Motion.ts';

const source=gunzipSync(readFileSync(new URL('../production/atmosphere/baseline/encore.html.gz',import.meta.url))).toString();
let release=restoreWartimeFolios(source);
restageF05((a,b)=>{
  assert.equal(release.split(a).length,2,'one authored F05 production binding');
  release=release.replace(a,()=>b);
});
const f05=release.slice(release.indexOf('function V2(A)'),release.indexOf('function E2(A)'));

test('F05 relocates the complete native construction stage without changing authored pivots or jobs',()=>{
  const scene=readFileSync(new URL('../src/vnext/proof/assets/palimpsest-f05.glb',import.meta.url));
  const gltf=JSON.parse(scene.subarray(20,20+scene.readUInt32LE(12)));
  const nodes=gltf.nodes;
  const stand=nodes.find(n=>n.name==='Tapered brass planet stand');
  const spheres=nodes.filter(n=>/Fallenstar Prime · (?:living surface|after conquest)/.test(n.name));
  const orbit=nodes.find(n=>n.name.includes('planet orbital comparison pivot'));
  assert.equal(spheres.length,2);
  assert.equal(stand.translation[0],-3.25);
  assert.deepEqual(spheres.map(o=>o.translation),[orbit.translation,orbit.translation]);
  assert.equal(gltf.animations.find(a=>a.name===orbit.name).channels.some(c=>c.target.path==='rotation'),true,'mixer owns authored starting rotation');
  assert.ok(source.includes('i.position.x=T.position.x=B.position.x=.38'));
  assert.ok(!release.includes('i.position.x=T.position.x=B.position.x=.38'));
  assert.ok(release.includes('left material lifter",-4.06,1.28,.78'));
  assert.ok(release.includes('Front cut-stock foundry crew step'));
  assert.ok(release.includes('Station offcut, local paper only'));
});

test('F05 B steps hand one batch from living planet to drained husk and only then the orbit',()=>{
  const manual=[0,1,2,3,4].map(i=>f05FoundryCue(i,false,0,9,false));
  assert.deepEqual(manual.map(x=>x.phase),['living','intake','drawdown','extrusion','bound']);
  assert.deepEqual(manual.map(x=>+x.drain.toFixed(2)),[0,.21,.63,.92,1]);
  assert.deepEqual(manual.map(x=>x.assembly),[0,0,0,0,1]);
  const trace=Array.from({length:681},(_,i)=>f05FoundryCue(0,true,i*.013,0,false));
  assert.deepEqual([...new Set(trace.map(s=>s.phase))],['intake','drawdown','extrusion','dispatch','binding','bound']);
  assert.ok(trace.every((c,i)=>!i||c.drain+1e-10>=trace[i-1].drain),'replay never adds life back');
  assert.ok(trace.every(c=>c.assembly===0||c.shipment>.99),'pre-assembly requires physical shipment');
  assert.equal(f05FoundryCue(2,true,99,4,false).phase,'drawdown','A cannot bypass manual B');
  for(let i=1;i<=4;i++)assert.deepEqual(f05FoundryCue(i,false,0,0,true),manual[i]);
});

test('F05 actual native mesh construction, color and center own both leaves',async()=>{
  const b=readFileSync(new URL('../src/vnext/proof/assets/palimpsest-f05.glb',import.meta.url));
  const native=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
  const stage=mountCenteredF05({Group:THREE.Group,Mesh:THREE.Mesh,Box:THREE.BoxGeometry,Octahedron:THREE.OctahedronGeometry,
    Standard:THREE.MeshStandardMaterial,Color:THREE.Color,Vector3:THREE.Vector3},native,F05_CENTER);
  const clean=(name)=>name.replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
  const find=(str)=>{let hit;native.traverse(n=>{if(clean(n.name).startsWith(str))hit??=n;});return hit;};
  const orbit=find('aaplanetorbitalcomparisonpivot');
  const planet=find('afallenstarprimelivingsurface');
  const color=planet.children[0].material.color;
  const first=stage.update(f05FoundryCue(0,false,0,0,true),orbit,null,true);
  const green=color.clone();
  assert.deepEqual(planet.position.toArray(),F05_CENTER);
  assert.equal(planet.scale.x,1.30);
  assert.equal(find('gorevault044source').parent,stage.folder);
  assert.equal(find('ringthroat029source').parent,stage.folder);
  assert.ok(first.stations[0][0]<-2.5&&first.stations[3][0]>2.5);
  const mid=stage.update(f05FoundryCue(3,false,0,0,true),orbit,null,true);
  assert.ok(!color.equals(green));assert.equal(mid.spent,false);
  const finished=stage.update(f05FoundryCue(4,false,0,0,true),orbit,null,true);
  assert.equal(finished.spent,true);assert.equal(finished.crystalCount,22);
  assert.equal(orbit.scale.x,1.22);
});

test('F05 halves, bonded band and crystals lose axial thickness without changing radial width',async()=>{
  const assemble=Function('x','aA','qP','oD','W','iA',f05+'\nreturn V2;')(
    THREE.Group,THREE.MeshStandardMaterial,THREE.Shape,THREE.ExtrudeGeometry,THREE.Mesh,THREE.MathUtils,
  );
  const b=readFileSync(new URL('../src/vnext/proof/assets/palimpsest-f05.glb',import.meta.url));
  const asset=(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
  const orbit=asset.children.find(n=>n.name.replace(/[^a-z]/gi,'').toLowerCase().includes('planetorbitalcomparisonpivot'));
  const prior=orbit.children.map(n=>({n,scale:n.scale.clone(),position:n.position.clone()}));
  const {update}=mountCenteredF05({Group:THREE.Group,Mesh:THREE.Mesh,Box:THREE.BoxGeometry,Octahedron:THREE.OctahedronGeometry,
    Standard:THREE.MeshStandardMaterial,Color:THREE.Color,Vector3:THREE.Vector3},asset,F05_CENTER);
  assert.equal(prior.length,9);
  for(const {n,scale,position} of prior){
    assert.deepEqual(n.scale.toArray(),[scale.x,scale.y*.55,scale.z]);
    assert.deepEqual(n.position.toArray(),[position.x,position.y*.55,position.z]);
  }
  const split=assemble(asset), phase=f05FoundryCue(4,false,0,0,true);
  split.update(orbit,.5,true);
  update(phase,orbit,split.root,true);
  for(const half of split.root.children)assert.deepEqual(half.scale.toArray(),[1,.55,1]);
  const teeth=asset.children.find(n=>n.name.includes('faceted attached stock'));
  assert.equal(teeth.children.length,22);
  assert.deepEqual(teeth.scale.toArray(),[orbit.scale.x,orbit.scale.y*.55,orbit.scale.z]);
  assert.equal(orbit.scale.x,1.22);
  const previous=teeth.scale.clone();update(phase,orbit,split.root,true);assert.ok(teeth.scale.equals(previous));
});

test('actual amplified ring faces cannot cut the enlarged native world before or after assembly',async()=>{
  const assemble=Function('x','aA','qP','oD','W','iA',f05+'\nreturn V2;')(
    THREE.Group,THREE.MeshStandardMaterial,THREE.Shape,THREE.ExtrudeGeometry,THREE.Mesh,THREE.MathUtils,
  );
  const bytes=readFileSync(new URL('../src/vnext/proof/assets/palimpsest-f05.glb',import.meta.url));
  const glb=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  const asset=glb.scene;asset.scale.set(.89,.96,1.035);asset.position.y=.07;
  const centered=mountCenteredF05({Group:THREE.Group,Mesh:THREE.Mesh,Box:THREE.BoxGeometry,Octahedron:THREE.OctahedronGeometry,
    Standard:THREE.MeshStandardMaterial,Color:THREE.Color,Vector3:THREE.Vector3},asset,F05_CENTER);
  const clean=(name)=>name.replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
  const orbit=asset.children.find(n=>clean(n.name).startsWith('aaplanetorbitalcomparisonpivot'));
  const globe=asset.children.find(n=>clean(n.name).startsWith('afallenstarprimeafterconquest'));
  const finalRing=orbit.children.find(n=>clean(n.name).startsWith('aaphysicalopaquecrimsonglassironbloodring'));
  const assertOpaque=m=>{assert.equal(m.transparent,false);assert.equal(m.opacity,1);};
  const result=assemble(asset);
  const point=new THREE.Vector3(),center=new THREE.Vector3(),triangle=new THREE.Triangle();
  let radius=0,minSplit=Infinity,minNative=Infinity,earlier=Infinity;
  asset.updateMatrixWorld(true);globe.getWorldPosition(center);
  globe.traverse(mesh=>{
    if(!mesh.isMesh)return;
    const positions=mesh.geometry.getAttribute('position');
    for(let n=0;n<positions.count;n++)radius=Math.max(radius,point.fromBufferAttribute(positions,n).applyMatrix4(mesh.matrixWorld).distanceTo(center));
  });
  function minFaceDistance(root){
    let closest=Infinity;
    root.traverse(mesh=>{
      if(!mesh.isMesh)return;
      for(const m of Array.isArray(mesh.material)?mesh.material:[mesh.material])assertOpaque(m);
      const index=mesh.geometry.getIndex(),points=mesh.geometry.getAttribute('position');
      for(let n=0;n<(index?.count??points.count);n+=3){
        [triangle.a,triangle.b,triangle.c].forEach((v,i)=>v.fromBufferAttribute(points,index?index.getX(n+i):n+i).applyMatrix4(mesh.matrixWorld));
        closest=Math.min(closest,triangle.closestPointToPoint(center,point).distanceTo(center));
      }
    });
    return closest;
  }
  const {collectF05AuthoredPose,sampleF05AuthoredPose}=await import('../src/vnext/proof/f05MotionOwnership.mjs');
  const authored=collectF05AuthoredPose(glb.animations),up=new THREE.Vector3(0,1,0);
  for(let i=0;i<=48;i++){
    const progress=i/48;
    for(let j=0;j<8;j++){
      sampleF05AuthoredPose(authored,orbit,'quaternion',20+18*progress,24);
      orbit.rotateOnAxis(up,j*Math.PI/4);
      const gap=result.update(orbit,progress,true);
      assert.ok(gap<=earlier);earlier=gap;
      centered.update({step:4,drain:1,outbound:0,shipment:1,phase:'binding',assembly:progress},orbit,result.root,false);
      asset.updateMatrixWorld(true);
      minSplit=Math.min(minSplit,minFaceDistance(result.root));
      if(i===48){
        const teeth=asset.getObjectByName('F05 faceted attached stock on the native opaque ring');
        minNative=Math.min(minNative,minFaceDistance(finalRing),minFaceDistance(teeth));
      }
    }
  }
  assert.ok(minSplit-radius>.10,`Split paper closest face ${minSplit.toFixed(4)} minus max world radius ${radius.toFixed(4)}`);
  assert.ok(minNative-radius>.10,`Finished paper closest face ${minNative.toFixed(4)} minus max world radius ${radius.toFixed(4)}`);
  console.log('F05 face clearances',JSON.stringify({radius,minSplit,minNative,poseTests:49*8}));
  assert.equal(earlier,0);
  assert.equal(result.update(orbit,1,false),0);
  assert.equal(result.root.visible,false,'assembling segments leave at the swap to the final authored ring');
});

test('F08 threshold uses bonded paper and never moves before aperture ignition',()=>{
  for(let i=0;i<=147;i++){
    const t=i/100;
    assert.equal(f08Cue(t,true).plasma,0);
    assert.ok(f08ThresholdCue(t,true).lean.every(x=>x===0));
  }
  assert.ok(f08ThresholdCue(1.65,true).lean[0]>0);
  assert.ok(release.includes('F08 bronze pin across the response foot'));
  assert.ok(release.includes('F08 laminated threshold track'));
  assert.ok(release.includes('z8(1.49+v*.065,1.82+v*.11,A)'));
  assert.ok(release.includes('fractureRoots.forEach(fragment=>{fragment.visible=B.B>=69})'));
  assert.ok(release.includes('w.parent.userData.rings=g.length'));
  assert.ok(release.includes('F08 travelling folded-card carrier'));
});

test('F05 overlays never accumulate at a held authored orbit or factory detent',async()=>{
  const {collectF05AuthoredPose,sampleF05AuthoredPose}=await import('../src/vnext/proof/f05MotionOwnership.mjs');
  const x=new THREE.Vector3(1,0,0), y=new THREE.Vector3(0,1,0), z=new THREE.Vector3(0,0,1);
  const initial=new THREE.Quaternion().setFromAxisAngle(z,.14);
  const rotation=node=>new THREE.QuaternionKeyframeTrack(node.name+'.quaternion',[0,1],[...initial,...initial]);
  const grow=()=>{const root=new THREE.Group(), orbit=new THREE.Group(),board=new THREE.Group(),feed=new THREE.Group();
    orbit.name='orbit';board.name='board';feed.name='feed';root.add(orbit,board,feed);
    const clips=[new THREE.AnimationClip('A orbit',1,[rotation(orbit)]),new THREE.AnimationClip('B workers',1,[rotation(board),
      new THREE.VectorKeyframeTrack('feed.position',[0,1],[.1,.4,-.2,.1,.4,-.2])])];
    const mixer=new THREE.AnimationMixer(root);
    for(const clip of clips){const action=mixer.clipAction(clip).play();action.paused=true;action.time=.5;}
    return {orbit,board,feed,clips,mixer};};
  const previous=grow();
  for(let i=0;i<100;i++){previous.mixer.update(0);previous.orbit.rotateOnAxis(y,.023);previous.board.rotateOnAxis(x,.018);previous.feed.position.y+=.026;}
  const expectedOrbit=initial.clone().multiply(new THREE.Quaternion().setFromAxisAngle(y,.023));
  assert.ok(previous.orbit.quaternion.angleTo(expectedOrbit)>1,'reproduce the old mixer-write suppression defect');
  assert.ok(previous.feed.position.y>2,'reproduce old feed-cursor runaway');
  const fixed=grow(), authoredPose=collectF05AuthoredPose(fixed.clips);
  const expectedBoard=initial.clone().multiply(new THREE.Quaternion().setFromAxisAngle(x,.018));
  for(let i=0;i<100;i++){
    fixed.mixer.update(0);
    sampleF05AuthoredPose(authoredPose,fixed.orbit,'quaternion',13,24);fixed.orbit.rotateOnAxis(y,.023);
    sampleF05AuthoredPose(authoredPose,fixed.board,'quaternion',13,24);fixed.board.rotateOnAxis(x,.018);
    sampleF05AuthoredPose(authoredPose,fixed.feed,'position',13,24);fixed.feed.position.y+=.026;
  }
  assert.ok(fixed.orbit.quaternion.angleTo(expectedOrbit)<.0005);
  assert.ok(fixed.board.quaternion.angleTo(expectedBoard)<.0005);
  assert.ok(Math.abs(fixed.feed.position.y-.426)<.000001);
  assert.ok(release.includes('sampleF05AuthoredPose(authoredPose,i,"quaternion",a[0],t2)'));
  assert.ok(release.includes('sampleF05AuthoredPose(authoredPose,f,"quaternion",a[1],t2)'));
  assert.ok(release.includes('sampleF05AuthoredPose(authoredPose,Q,"position",a[1],t2)'));
});

test('F05 additive bindings match the loaded asset’s exact Three.js property names',async()=>{
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
  const {collectF05AuthoredPose,sampleF05AuthoredPose}=await import('../src/vnext/proof/f05MotionOwnership.mjs');
  const file=readFileSync(new URL('../src/vnext/proof/assets/palimpsest-f05.glb',import.meta.url));
  const gltf=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength),'');
  const samples=collectF05AuthoredPose(gltf.animations);
  const bound=[];
  gltf.scene.traverse(node=>{
    const name=node.name;
    const prop=/orbital_comparison_pivot|rotating_punched_board/.test(name)?'quaternion':/red_slurry_cursor/.test(name)?'position':null;
    if(!prop)return;
    sampleF05AuthoredPose(samples,node,prop,38,24);
    assert.ok(node[prop].toArray().every(Number.isFinite));
    bound.push(name);
  });
  assert.equal(bound.length,6,'orbit, four boards, and feed cursor');
});
