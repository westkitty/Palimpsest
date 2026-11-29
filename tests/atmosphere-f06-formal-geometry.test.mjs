import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import * as THREE from 'three';
import {createF06Geometry} from '../production/atmosphere/f06-specimen-geometry.mjs';
const roster=JSON.parse(await readFile(new URL('../production/atmosphere/f06-formal-roster.json',import.meta.url),'utf8'));
const T={Group:THREE.Group,Mesh:THREE.Mesh,Geometry:THREE.BufferGeometry,Attribute:THREE.BufferAttribute,
  Standard:THREE.MeshStandardMaterial,Color:THREE.Color,Vector3:THREE.Vector3};
const geometry=createF06Geometry(T);
const meshes=model=>{const out=[];model.traverse(n=>{if(n.isMesh)out.push(n);});return out;};
const signature=model=>{
  const digest=createHash('sha256');
  for(const mesh of meshes(model))digest.update(Buffer.from(mesh.geometry.getAttribute('position').array.buffer));
  return digest.digest('hex');
};
test('five formal domains, seven distinct named strains each, genesis nodes excluded',()=>{
  assert.equal(roster.length,35);
  assert.deepEqual([...new Set(roster.map(row=>row.domain))],['Pyric','Aqueous','Telluric','Aeric','Umbral']);
  for(const domain of new Set(roster.map(row=>row.domain)))assert.equal(roster.filter(r=>r.domain===domain).length,7);
  for(const row of roster){assert.match(row.source.page,/^\d+$/);assert.doesNotMatch(row.name,/^(Egg|The Egg|Mother)$/i);}
  assert.deepEqual(new Set(geometry.ids),new Set(roster.map(row=>row.id)));
});
test('formal paper meshes are distinct, contact-registered, finite, bounded and disposable',()=>{
  const hashes=new Set();
  const host=new THREE.Group();
  for(const spec of roster){
    const rig=geometry.build(spec,spec.id==='earthbinder'?'geologic':undefined);
    const hash=signature(rig.model);
    assert.ok(!hashes.has(hash),spec.id+' duplicate triangle positions even before color comparison');
    hashes.add(hash);
    host.add(rig.mount);
    const m=meshes(rig.model);
    assert.ok(m.length>=1&&m.length<=3);
    const box=new THREE.Box3().setFromObject(rig.mount,true);
    const size=box.getSize(new THREE.Vector3());
    assert.ok(Math.abs(box.min.y)<1e-6,spec.id+' normalized mount contact');
    assert.ok(size.x>.1&&size.y>.1&&size.z>.1,spec.id+' non-trivial volume');
    assert.ok(Math.hypot(size.x,size.z)<=1.241&&size.y<=.981,spec.id+' covered by neutral turntable bound');
    assert.ok(rig.triangles>100&&rig.triangles<20000);
    let disposedGeometry=0, disposedMaterial=0;
    for(const part of m){
      const p=part.geometry.getAttribute('position').array;
      assert.ok(p.every(Number.isFinite));
      assert.ok(part.geometry.getAttribute('normal').array.every(Number.isFinite));
      assert.equal(part.geometry.getAttribute('color').count,p.length/3);
      part.geometry.addEventListener('dispose',()=>disposedGeometry++);
      part.material.addEventListener('dispose',()=>disposedMaterial++);
    }
    rig.dispose();
    assert.equal(host.children.length,0);
    assert.equal(disposedGeometry,m.length);
    assert.equal(disposedMaterial,m.length);
  }
  const binder=roster.find(r=>r.id==='earthbinder');
  const geo=geometry.build(binder,'geologic'),volcano=geometry.build(binder,'volcanic');
  assert.notEqual(signature(geo.model),signature(volcano.model));
  geo.dispose();volcano.dispose();
});
test('authored animation detents are bounded; reduced motion is a stable rest state',()=>{
  const signatures=new Set();
  for(const spec of roster){
    const rig=geometry.build(spec);
    const moving=rig.model.children[0];
    const pose=()=>[...moving.position.toArray(),...moving.rotation.toArray().slice(0,3)];
    rig.step(0,true);const rest=pose();
    const across=[];
    for(const t of [1.4,3.5,8.7,17.2,27.9,8640000]){
      rig.step(t,false);
      const state=pose();
      assert.ok(state.every(p=>Number.isFinite(p)&&Math.abs(p)<.5),spec.id);
      across.push(state);
    }
    for(let frame=0;frame<85;frame++){
      rig.step(frame/7,false);
      const box=new THREE.Box3().setFromObject(rig.mount,true);
      assert.ok(box.min.y>=-.004&&box.max.y<=1.043,spec.id+' bounded above pedestal during idle');
    }
    signatures.add(JSON.stringify(across));
    rig.step(999,true);assert.deepEqual(pose(),rest);
    rig.dispose();
  }
  assert.ok(signatures.size>=30,'catalog does not share one skin motion');
});
