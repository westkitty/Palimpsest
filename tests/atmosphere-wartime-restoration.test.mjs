import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {restoreWartimeFolios} from '../production/atmosphere/restore-f05-f08.mjs';
import {f08Cue,f08ThresholdCue} from '../src/vnext/f08Motion.ts';

const source=gunzipSync(readFileSync(new URL('../production/atmosphere/baseline/encore.html.gz',import.meta.url))).toString();
const release=restoreWartimeFolios(source);
const f05=release.slice(release.indexOf('function V2(A)'),release.indexOf('function E2(A)'));

test('F05 production retains the authored left-hand station, authored pivot track, and factory routines',()=>{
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

test('both real opaque F05 segments stay outside the globe at every sampled assembly step',()=>{
  const assemble=Function('x','aA','qP','oD','W','iA',f05+'\nreturn V2;')(
    THREE.Group,THREE.MeshStandardMaterial,THREE.Shape,THREE.ExtrudeGeometry,THREE.Mesh,THREE.MathUtils,
  );
  const asset=new THREE.Group();
  const orbit=new THREE.Group();orbit.position.set(-3.25,1.38,-.36);orbit.rotation.set(-.14,.22,.23);
  asset.add(orbit);
  const result=assemble(asset);
  const pos=new THREE.Vector3(), center=orbit.position;
  let clearance=Infinity, earlier=Infinity;
  for(let i=0;i<=48;i++){
    const progress=i/48;
    const gap=result.update(orbit,progress,true);
    assert.ok(gap<=earlier);earlier=gap;
    asset.updateMatrixWorld(true);
    for(const half of result.root.children)for(const mesh of half.children){
      assert.equal(mesh.material.transparent,false);assert.equal(mesh.material.opacity,1);
      assert.equal(mesh.material.emissive.getHex(),0);
      const points=mesh.geometry.getAttribute('position');
      for(let n=0;n<points.count;n++){
        pos.fromBufferAttribute(points,n).applyMatrix4(mesh.matrixWorld);
        clearance=Math.min(clearance,pos.distanceTo(center));
      }
    }
  }
  assert.ok(clearance>.95,`minimum segment radius ${clearance}; the globe radius is .70`);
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
