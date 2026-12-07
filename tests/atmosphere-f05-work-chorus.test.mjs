import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';
import {createF06Geometry} from '../production/atmosphere/f06-specimen-geometry.mjs';
import {createF05WorkChorus} from '../production/atmosphere/f05-work-chorus.mjs';

import {f05SpecimenGesture,f05IndividualRecord} from '../production/atmosphere/f05-individual-record.mjs';

const roster=JSON.parse(await readFile(new URL('../production/atmosphere/f06-formal-roster.json',import.meta.url),'utf8'));
const T={Group:THREE.Group,Mesh:THREE.Mesh,Box:THREE.BoxGeometry,Geometry:THREE.BufferGeometry,Attribute:THREE.BufferAttribute,Standard:THREE.MeshStandardMaterial,Color:THREE.Color,Vector3:THREE.Vector3};
const geometry=createF06Geometry(T);

test('all 35 formal models mount at once, once per F05 and never on an unrelated folio',()=>{
  const module=createF05WorkChorus(T,geometry,roster,f05SpecimenGesture);
  const other=new THREE.Group(); module.mount(other,5);
  assert.equal(other.children.length,0);
  const folio=new THREE.Group();module.mount(folio,4);module.mount(folio,4);
  assert.equal(folio.children.length,1);
  const bank=folio.children[0];
  const specimens=bank.children.filter(n=>n.name.startsWith('F05 work paper · '));
  assert.equal(specimens.length,35);
  assert.equal(new Set(specimens.map(n=>n.name)).size,35);
  assert.deepEqual(new Set(specimens.map(n=>n.name.split(' · ')[1])),new Set(roster.map(r=>r.name)));
  assert.ok(specimens.every(n=>n.visible&&n.children.length>0));
  assert.equal(bank.children.filter(n=>n.name.startsWith('Pinned gallery foot')).length,10);
  for(const fig of specimens){
    const min=new THREE.Box3().setFromObject(fig,true).min.y;
    assert.ok(Math.abs(fig.position.y-min)<1e-6,fig.name+' sits on its stock bench');
  }
});

test('factory performers share one phase without drift; reduced motion stays still',()=>{
  const module=createF05WorkChorus(T,geometry,roster,f05SpecimenGesture);
  const folio=new THREE.Group();module.mount(folio,4);
  const read=(t,reduced=false)=>module.step(folio,4,{t,reduced,proof:true});
  for(const t of [0,.17,.8,2.5,10.33,34656]){
    const a=read(t),b=read(t);
    assert.deepEqual(a,b);
    assert.equal(a.count,35);
    assert.equal(a.distinct,35);
    assert.equal(a.synchronized,true);
    assert.ok(a.triangles>10000&&a.triangles<100000);
  }
  assert.notEqual(read(.17).push,read(.48).push);
  assert.deepEqual(read(.42,true),read(14,true));
});

test('the stage focuses different performers without cloning the same pose or changing reduced motion',()=>{
  for(let stage=1;stage<=4;stage++){
    const poses=roster.map((_,i)=>f05SpecimenGesture(i%7,Math.floor(i/7),stage,.37,false));
    assert.equal(new Set(poses.map(p=>JSON.stringify(p))).size,35);
  }
  for(let i=0;i<35;i++){
    const args=[i%7,Math.floor(i/7)];
    assert.deepEqual(f05SpecimenGesture(...args,3,.37,true),{yaw:0,scale:1,roll:0,localTime:0});
  }
  assert.equal(f05IndividualRecord.length,5);
  assert.match(f05IndividualRecord[0][1],/no names or individual testimony/);
  assert.match(f05IndividualRecord[4][1],/not a witness account/);
});
