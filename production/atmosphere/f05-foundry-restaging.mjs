import {F05_CENTER,f05FoundryCue,mountCenteredF05} from '../../src/vnext/proof/f05FoundrySequence.mjs';

// Encore is the published renderer. Keep changes in a separate, exact-anchor
// stage after the earlier pose-owner / non-intersecting ring repair.
export function restageF05(patch) {
  const owner='var t2=24,N2=[42,65,85,105,126]';
  patch(owner,`const centerF05=${JSON.stringify(F05_CENTER)};
${f05FoundryCue.toString()}
${mountCenteredF05.toString()}
`+owner);
  patch('c,m,y=[],authoredPose;D.userData.assetState="loading"',
    'c,m,y=[],authoredPose,centered,foundryTime=0,manualAge=0,lastManual=0;D.userData.assetState="loading"');
  patch('d.position.set(R===1?-.61:1.15,.338,.97),d.scale.multiplyScalar(1.22)',
    'd.position.set(R===1?.53:2.03,.334,.645),d.scale.multiplyScalar(1.22)');
  patch('let u=new W(new QA(2.84,.096,.67),new aA({color:5650999,roughness:.87}));',
    'centered=mountCenteredF05({Group:x,Mesh:W,Box:QA,Octahedron:PD,Standard:aA,Color:RA,Vector3:G},z,centerF05);let u=new W(new QA(2.84,.096,.67),new aA({color:5650999,roughness:.87}));');
  patch('u.position.set(.265,.269,.94),z.add(u)',
    'u.position.set(1.28,.269,.66),centered.folder.add(u)');
  patch('t.position.set(.265,.309,1.28),z.add(t),c=Y2(z),O=V2(z)',
    't.position.set(1.28,.309,.98),centered.folder.add(t),c=Y2(centered.folder),O=V2(z)');
  patch('new aA({color:8791340,metalness:.22,roughness:.57,side:2})',
    'new aA({color:11150656,metalness:.22,roughness:.57,side:2})');
  // The joining halves share the finished band's slimmer outer profile.
  // Preserve the inner arc and eliminate the chunky raised accent strip.
  patch('i.absarc(0,0,v+j,0,T,!1),i.lineTo((v-j)*Math.cos(T),(v-j)*Math.sin(T)),i.absarc(0,0,v-j,T,0,!0),i.lineTo(v+j,0)',
    'let edge=v+j-(v+j-1)*.19;i.absarc(0,0,edge,0,T,!1),i.lineTo((v-j)*Math.cos(T),(v-j)*Math.sin(T)),i.absarc(0,0,v-j,T,0,!0),i.lineTo(edge,0)');
  patch('let M=I(1.16,.064,D,v),i=I(1.16,.072,w,v),T=I(1.217,.011,g,v);return M.position.y=.014,i.position.y=-.024,T.position.y=.024,z.add(M,i,T),z',
    'let M=I(1.16,.064,D,v),i=I(1.16,.072,w,v);return M.position.y=.014,i.position.y=-.024,z.add(M,i),z');
  patch('P.visible=c>0,i.position.set(V.x,.492,.018)',
    'P.visible=!0,i.visible=c>0,i.position.set(V.x,.492,.018)');
  patch('let S=c?.(d.step,k,u),R=S?.rhythm;a=[t.active?38:20,N2[d.step]??42,n.active?159:132]',
    'foundryTime=t.active?foundryTime+k:0,manualAge=d.step===lastManual?manualAge+k:0,lastManual=d.step;let foundryCue=f05FoundryCue(d.step,t.active,foundryTime,manualAge,u),S=c?.(foundryCue.step,k,u),R=S?.rhythm;a=[20+18*foundryCue.assembly,N2[foundryCue.step]??42,n.active?159:132]');
  patch('PA===0?a[PA]+Math.sign(f-a[PA])*Math.min(Math.abs(f-a[PA]),k*5):PA===1',
    'PA===0?f:PA===1');
  patch('let h=o?.(v,u);for(let{mat:f,base:PA}of l)',
    'let sequence=centered.update(foundryCue,i,O.root,u),h=o?.(v,u);for(let{mat:f,base:PA}of l)');
  patch('let q=d.step>0&&!u&&R,','let q=foundryCue.step>0&&!u&&R,');
  patch('for(let f of y)f.visible=d.step===0;',
    'for(let f of y)f.visible=foundryCue.step===0;');
  patch('record:a[2]>=154,planetPhase:u?0:v*ZB',
    'record:a[2]>=154,sequence,planetPhase:u?0:v*ZB');
  patch('workerFront:b.map(({node:f})=>[f.position.x,f.position.z,f.scale.x])',
    'workerFront:b.map(({node:f})=>[centered.folder.position.x+f.position.x*centered.folder.scale.x,f.position.z+centered.folder.position.z,f.scale.x])');

  patch('gap:O,splitRead:o,margins:l,ringAnchor:a,workerFront:c}=C.root.userData;vA.dataset.f05CandidateState=JSON.stringify({ring:i,step:T,record:B,planetPhase:e,orbitalPhase:b,factory:s,nativeLineFrame:Q,formation:L,gap:O,splitRead:o,margins:l,ringAnchor:a,workerFront:c})',
    'gap:O,splitRead:o,margins:l,ringAnchor:a,workerFront:c,sequence:f05Sequence}=C.root.userData;vA.dataset.f05CandidateState=JSON.stringify({ring:i,step:T,record:B,planetPhase:e,orbitalPhase:b,factory:s,nativeLineFrame:Q,formation:L,gap:O,splitRead:o,margins:l,ringAnchor:a,workerFront:c,sequence:f05Sequence})');

  // Old margin machines would appear to be competing manufacture tracks.
  // Keep their moving jobs on the margins and let the native line own center.
  patch('v("F05 \\xB7 forward supply carriage",-2.05,1.32,1.12)',
    'v("F05 \\xB7 forward supply carriage",-4.04,.62,.76)');
}
