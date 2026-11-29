import {collectF05AuthoredPose,sampleF05AuthoredPose} from '../../src/vnext/proof/f05MotionOwnership.mjs';

// Restore the pinned production edition at its authored ownership boundaries.
// The unchanged original input stays compressed and integrity-checked; these
// exact anchors must be reconsidered explicitly if a new Encore is adopted.
export function restoreWartimeFolios(html) {
  function replace(label, original, restored) {
    if (html.split(original).length !== 2) throw new Error('Unbound restoration anchor: ' + label);
    html = html.replace(original, () => restored);
  }

  // Encore moved the complete exhibit into the factory and collapsed the
  // plinth dimensions. Keep the source asset's own registrations for the
  // globe, alternate globe, spinner, plinth, foot, stand, labels and slider.
  replace('F05 left-hand station support',
    '/^(?:planetgluedsteppedplinth|brassdockingfoot|taperedbrassplanetstand)/.test(n)&&(d.position.x=.38,d.position.z=-1.23,n.startsWith("planetgluedsteppedplinth")&&d.scale.set(.68,1,.58));let k=',
    'let k=');
  replace('F05 shared authored orbital center',
    'i.position.x=T.position.x=B.position.x=.38,i.position.z=T.position.z=B.position.z=-1.23;let u=new W(new QA(2.84,.096,.67)',
    'let u=new W(new QA(2.84,.096,.67)');
  // The original plinth now occupies its left leaf again. Move only the
  // Encore lifter's *station* to the otherwise clear front outer margin.
  replace('F05 outer lifter clearance',
    'v("F05 \\xB7 left material lifter",-3.2,.13,.78)',
    'v("F05 \\xB7 left material lifter",-4.06,1.28,.78)');
  // Keep two opaque bonded segments but do not shrink or skew their inner
  // curve into the globe. Arc one occupies local -Z, its mate local +Z.
  // Their opening displacement only increases radial globe clearance.
  replace('F05 non-penetrating assembly',
    'let M=iA.smoothstep(j,0,1),i=(1-M)*.71+.015;return C.forEach((T,B)=>{let e=B===0?-1:1;T.position.set(e*i,(1-M)*.2*e,e*i*.45),T.rotation.y=(1-M)*e*.43,T.scale.setScalar(.63+.37*M)}),i',
    'let M=iA.smoothstep(j,0,1),i=(1-M)*.295;return C.forEach((T,B)=>{let e=B===0?-1:1;T.position.set(0,(1-M)*.09*e,e*i);T.rotation.y=0;T.scale.setScalar(1)}),i');
  // Do not compose from the prior frame at a static authored key: Three's
  // mixer can skip writing unchanged keyed values. Sample the named original
  // GLB transforms before each procedural orbit, inspection or slurry overlay.
  replace('F05 authored pose helper serialization',
    'var t2=24,N2=[42,65,85,105,126]',
    collectF05AuthoredPose.toString()+'\n'+sampleF05AuthoredPose.toString()+'\nvar t2=24,N2=[42,65,85,105,126]');
  replace('F05 authored pose bindings',
    'c,m,y=[];D.userData.assetState="loading";function Y(V)',
    'c,m,y=[],authoredPose;D.userData.assetState="loading";function Y(V)');
  replace('F05 original clips for overlay sampling',
    'z.position.y=.07,M=new rw(z);for(let d of Z.animations)',
    'z.position.y=.07,M=new rw(z),authoredPose=collectF05AuthoredPose(Z.animations);for(let d of Z.animations)');
  replace('F05 audited transform track targets',
    '!Q||e.length!==8||w.length!==3||g.A.length!==2||g.B.length!==17||g.C.length!==2||!l.length){console.error("Incomplete F05',
    '!Q||e.length!==8||w.length!==3||g.A.length!==2||g.B.length!==17||g.C.length!==2||!l.length||!authoredPose.has(i.name+".quaternion")||!authoredPose.has(Q.name+".position")||s.some(({node})=>!authoredPose.has(node.name+".quaternion"))){console.error("Incomplete F05');
  replace('F05 orbit phase relative to this authored key only',
    'i.rotateOnAxis(Z2,u?0:v*uB%(2*Math.PI))',
    'sampleF05AuthoredPose(authoredPose,i,"quaternion",a[0],t2),i.rotateOnAxis(Z2,u?0:v*uB%(2*Math.PI))');
  replace('F05 local B overlays relative to their own current authored key',
    's.forEach(({node:f,bay:PA})=>{a[1]>53+PA*20&&f.rotateX(.086*$(PA))})',
    's.forEach(({node:f,bay:PA})=>{sampleF05AuthoredPose(authoredPose,f,"quaternion",a[1],t2);a[1]>53+PA*20&&f.rotateX(.086*$(PA))})');
  replace('F05 material cursor height is not cumulative',
    'Q&&(Q.position.y+=.026*$(1.55))',
    'Q&&(sampleF05AuthoredPose(authoredPose,Q,"position",a[1],t2),Q.position.y+=.026*$(1.55))');
  // F08 has two kinds of visually similar stock. The red B-only fragments
  // are documented comparator pieces around Tiger; preserve those. The seven
  // slate forms in the A route are the light-response hinges. Make them read
  // as one supported track, not free debris, before and during ignition.
  replace('F08 low-profile threshold stock',
    'TQ=[[-1.62,.435,.27,.2],[-1.18,.77,.3,.29],[-.69,1.09,.34,.33],[-.15,1.345,.27,.32],[.39,1.49,.29,.27],[.91,1.53,.26,.25],[1.32,1.49,.22,.2]]',
    'TQ=[[-1.62,.435,.16,.20],[-1.18,.77,.18,.23],[-.69,1.09,.19,.25],[-.15,1.345,.165,.25],[.39,1.49,.17,.22],[.91,1.53,.15,.20],[1.32,1.49,.135,.18]]');
  replace('F08 bond between hinge and track',
    'let m=new x;m.name="F08 actual top edge leans, foot stays",c.add(m);',
    'i(c,"F08 bronze pin across the response foot",[OD(-l*.51,.015,-.041),OD(l*.51,.015,-.041),OD(l*.51,.015,.014),OD(-l*.51,.015,.014)],v);let m=new x;m.name="F08 actual top edge leans, foot stays",c.add(m);');
  replace('F08 continuous track through all seven pins',
    'i(D,"Pressed stock join, physically part of the lower margin",Y(.041,.041),g);let E=z(3194331)',
    'i(D,"F08 laminated threshold track",Y(.098,.041),j);i(D,"F08 contrasting central paper score",Y(.053,.043),C);let E=z(3194331)');
  replace('F08 hinge reacts after plasma onset',
    'z8(1.35+v*.085,1.82+v*.11,A)',
    'z8(1.49+v*.065,1.82+v*.11,A)');
  // The GLB uses near-zero visibility scales. Also hard-gate the three native
  // B fracture roots at the exact comparison detent, independently from A/C.
  replace('F08 companion fragment binding',
    'let w=D.scene,g=[],I=[];if(w.traverse(s=>{/^C_world_',
    'let w=D.scene,g=[],I=[],fractureRoots=new Set; if(w.traverse(s=>{/^C_world_');
  replace('F08 companion fracture anchor',
    's.parent.position.add(new G(-1.51,-.4,1.52));let Q=',
    '(s.parent.position.add(new G(-1.51,-.4,1.52)),fractureRoots.add(s.parent));let Q=');
  replace('F08 B-only fracture detent',
    'w.parent.userData.comparison=B.B===1?"intact":B.B>=69?"fractured":"sliding",w.parent.userData.rings=g.length',
    'w.parent.userData.comparison=B.B===1?"intact":B.B>=69?"fractured":"sliding",fractureRoots.forEach(fragment=>{fragment.visible=B.B>=69}),w.parent.userData.rings=g.length');
  // Maintain the independently staged margin beats without asking them to
  // occupy the restored plinth, title line, or main threshold response.
  replace('F05 margin die outside the plinth',
    '"name":"A rejected crimson strip flattens underneath a secondary die","type":"press","x":-3.14,"z":0.21,"y":0.198,"size":0.96',
    '"name":"A rejected crimson strip flattens underneath a secondary die","type":"press","x":-4.15,"z":1.74,"y":0.198,"size":0.60');
  replace('F05 marginal score outside the plinth',
    '"label":"Secondary die · a dry score arm presses a loose paper piece","action":"press","x":-3.37,"y":0.198,"z":0',
    '"label":"Secondary die · a dry score arm presses a loose paper piece","action":"press","x":-3.64,"y":0.198,"z":1.81');
  replace('F05 marginal transfer outside the plinth',
    '"label":"Secondary die · a small slip crosses between two slots and rests","action":"transfer","x":-2.66,"y":0.198,"z":0.49',
    '"label":"Secondary die · a small slip crosses between two slots and rests","action":"transfer","x":-2.48,"y":0.198,"z":1.69');
  replace('F08 rear crew on the outer service apron',
    '"name":"The rear service crew walk toward one another, acknowledge, and fan back out","type":"walk","x":-2.9,"z":1.2,"y":0.23,"size":0.96',
    '"name":"The rear service crew walk toward one another, acknowledge, and fan back out","type":"walk","x":-3.72,"z":0.67,"y":0.23,"size":0.62');
  replace('F08 heat shield clear of the witness',
    '"name":"The small groundward paper heat shield flexes as traffic goes past","type":"leaf","x":3.54,"z":0.74,"y":0.23,"size":0.9',
    '"name":"The small groundward paper heat shield flexes as traffic goes past","type":"leaf","x":3.88,"z":0.71,"y":0.23,"size":0.64');
  // In isolated renders, the remaining apparent rubble is the blue-gray
  // Encore margin miniatures, not a new event. Leave the other Encore beats
  // unchanged and park the close foreground units at reading-safe side
  // strip registrations; preserve their motion curves and identifiers.
  replace('F08 foreground Encore margins',
    'all.set(root,{row,t:0,i});',
    `if(i===7){
      const stations=[
        ["Rear service crew · a dry score arm",-3.90,.93],
        ["Rear service crew · a small slip",-3.63,1.26],
        ["Approach signal · a scored stock edge",-4.04,1.33],
        ["Approach signal · a receiving flap",-3.88,1.74],
        ["Return supply road · a dry score arm",4.01,.65],
        ["Return supply road · a small slip",3.78,.98],
        ["Outgoing cargo hatch · a scored stock edge",4.14,1.04],
        ["Outgoing cargo hatch · a receiving flap",3.98,1.41],
      ];
      for(const [label,x,z] of stations){
        const unit=row.find(({d})=>d.label.startsWith(label));
        if(!unit)throw new Error('Missing F08 Encore station: '+label);
        unit.base.position.x=x;unit.base.position.z=z;unit.base.scale.setScalar(.64);
      }
    }
    all.set(root,{row,t:0,i});`);
  return html;
}
