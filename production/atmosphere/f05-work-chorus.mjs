// Formal reference stock is staged as an Administration teaching chorus,
// not testimony that every formal strain served at Fallenstar Prime.
export function createF05WorkChorus(T,geometry,roster,gesture) {
  const {Group,Mesh,Box,Standard,Vector3,Raycaster}=T;
  const marker=new Vector3();
  const owners=new WeakMap();
  const TAU=Math.PI*2;
  const doOcclusion=typeof location!=='undefined'&&new URLSearchParams(location.search).has('work-visibility-proof');
  function audit(root,state,camera){
    root.updateWorldMatrix(true,true);camera.updateMatrixWorld();
    const casters=[];
    root.traverseVisible(n=>{
      if(!n.isMesh||Math.min(n.scale.x,n.scale.y,n.scale.z)<.012)return;
      const materials=Array.isArray(n.material)?n.material:[n.material];
      if(materials.some(m=>m&&m.visible!==false&&m.opacity!==0&&!m.transparent))casters.push(n);
    });
    const original=casters.map(node=>[node,node.raycast]);
    for(const node of casters)node.raycast=Mesh.prototype.raycast;
    const ray=new Raycaster(),pt=new Vector3(),a=new Vector3();
    try{return state.figures.map(({rig,spec})=>{
      const body=[];rig.mount.traverseVisible(n=>{if(n.isMesh)body.push(n);});
      let seen=0,tests=0;const blocked={};
      for(const n of body){
        const attr=n.geometry.attributes.position;if(n.geometry.index)continue;
        const hop=Math.max(1,Math.floor(attr.count/3/16));
        for(let f=0;f<attr.count/3;f+=hop){
          const k=f*3;
          if(Math.max(attr.getY(k),attr.getY(k+1),attr.getY(k+2))<(rig.bounds.min[1]+.065))continue;
          pt.fromBufferAttribute(attr,k).add(a.fromBufferAttribute(attr,k+1)).add(a.fromBufferAttribute(attr,k+2)).multiplyScalar(1/3);
          pt.applyMatrix4(n.matrixWorld).project(camera);
          if(Math.abs(pt.x)>=1||Math.abs(pt.y)>=1||Math.abs(pt.z)>=1)continue;
          tests++;
          ray.setFromCamera(pt,camera);
          const hit=ray.intersectObjects(casters,false)[0]?.object;
          if(body.includes(hit))seen++;else {const name=hit?.name||hit?.type||"no-hit";blocked[name]=(blocked[name]||0)+1;}
        }
      }
      return {id:spec.id,seen,tests,blocked};
    });}finally{for(const [node,method] of original)node.raycast=method;}
  }
  const titles=['Pyric','Aqueous','Telluric','Aeric','Umbral'];
  // Two shallow reading galleries leave the upper centre open for the globe.
  // Each of the 35 is the actual formal sculpture, not an outline or a number.
  const banks=[
    [-2.93,-.93,.82,.50],
    [ 2.93,-.93,.82,.50],
    [-2.87,-1.83,1.17,.51],
    [ 2.87,-1.83,1.17,.51],
    [ 0.00, 1.61,.23,.54],
  ];
  const xOffsets=[-1.20,-.80,-.40,0,.40,.80,1.20];
  function mount(root,index) {
    if(index!==4||owners.has(root))return;
    const chorus=new Group(); chorus.name='F05 · unnumbered instruction chorus';
    root.add(chorus);
    const papers=new Standard({color:0x4a3030,roughness:.96,flatShading:true});
    const apron=new Standard({color:0xc1a079,roughness:.93,flatShading:true});
    const score=new Standard({color:0xb38a59,roughness:.86,flatShading:true});
    const figures=[];
    function stock(name,w,h,d,x,y,z,mat){
      const part=new Mesh(new Box(w,h,d),mat);part.name=name;part.position.set(x,y,z);chorus.add(part);return part;
    }
    for(const [i,domain] of titles.entries()){
      const [x,z,y,scale]=banks[i];
      const width=i===4?3.55:2.76;
      stock('Bonded paper gallery · '+domain,width,.050,.37,x,y-.026,z,i===4?apron:papers);
      stock('Scored gallery lip · '+domain,width,.033,.030,x,y-.008,z+.164,score);
      for(const side of [-1,1]){
        const stanchionX=x+side*(width*.39);
        const foot=.091, height=y-.025-foot;
        stock('Folded stock riser · '+domain,.069,height,.34,stanchionX,foot+height*.5,z+.018,papers);
        stock('Pinned gallery foot · '+domain,.22,.026,.38,stanchionX,foot,z+.01,score);
        if(i!==4){
          const gusset=stock('Locked accordion brace · '+domain,.040,height*.69,.175,stanchionX,foot+height*.31,z-.054,score);
          gusset.rotation.x=.24;
        }
      }
      const set=roster.filter(row=>row.domain===domain);
      if(set.length!==7)throw new Error('Incomplete F05 demonstration chorus: '+domain);
      for(const [j,spec] of set.entries()){
        const rig=geometry.build(spec);
        rig.mount.name='F05 work paper · '+spec.name;
        rig.mount.position.set(x+xOffsets[j]*(i===4?1.17:1),y,z+(j%2?.035:-.035));
        rig.mount.scale.setScalar(i===4?scale*.66:Math.min(.32,scale*.68));
        chorus.add(rig.mount);
        figures.push({rig,spec,index:i,slot:j,restYaw:i===4?.05:Math.sign(x)*-.13});
      }
    }
    owners.set(root,{chorus,figures,clock:0,triangles:figures.reduce((n,{rig})=>n+rig.triangles,0)});
  }
  function step(root,index,ctx) {
    const state=owners.get(root);
    if(index!==4||!state)return;
    const {figures}=state;
    state.clock=ctx.t;
    const tempo=1.37; // All stock shares one push / release / lift count.
    const phase=ctx.reduced?0:state.clock*tempo%1;
    const push=ctx.reduced?0:Math.sin(phase*TAU);
    const foundry=root.getObjectByName('F05 · Blender-authored crimson ring and inspection works');
    const stage=foundry?.userData.sequence?.step??0;
    const gestures=ctx.proof?[]:null;
    // The common beat is unmistakable, while every stock layer retains its
    // authored deformation. No free limbs, incremental Euler drift, or hops.
    for(const {rig,spec,restYaw,index,slot} of figures){
      const pose=gesture(slot,index,stage,phase,ctx.reduced);
      // Keep individual geometry rooted. Authored movement is layered on
      // the existing mount, and the whole figure remains on its paper foot.
      // Use the continuous clock for authored inner motion, not a sawtooth.
      const localTime=ctx.reduced?0:state.clock*tempo*1.8+pose.localTime-phase*1.8;
      rig.step(localTime,ctx.reduced);
      rig.mount.rotation.y=restYaw+pose.yaw;
      rig.mount.rotation.z=pose.roll;
      rig.mount.scale.y=rig.mount.scale.x*pose.scale;
      if(gestures)gestures.push({id:spec.id,slot,domain:index,stage,...pose});
    }
    if(ctx.proof){
      const mounted=figures.filter(({rig})=>rig.mount.parent===state.chorus&&rig.mount.visible&&rig.model.visible);
      const inside=ctx.camera?mounted.filter(({rig})=>{
        rig.mount.getWorldPosition(marker).project(ctx.camera);
        return Math.abs(marker.x)<1&&Math.abs(marker.y)<1&&Math.abs(marker.z)<1;
      }).length:mounted.length;
      if(doOcclusion&&ctx.camera&&ctx.reduced&&!ctx.turn){
        const stage=root.getObjectByName('F05 · Blender-authored crimson ring and inspection works');
        const phaseKey=stage?.userData.sequence?.phase;
        if(stage?.userData.assetState==='ready'&&phaseKey!==undefined&&state.auditPhase!==phaseKey){
          state.occlusion=audit(root,state,ctx.camera);
          state.auditPhase=phaseKey;
        }
      }
      return {gestures,stage,count:figures.length,mounted:mounted.length,inCamera:inside,distinct:new Set(mounted.map(v=>v.spec.id)).size,
        triangles:state.triangles,synchronized:mounted.every(v=>Math.abs(v.rig.mount.rotation.y-v.restYaw-gesture(v.slot,v.index,stage,phase,ctx.reduced).yaw)<1e-8),
        stations:titles,phase,push,auditPhase:state.auditPhase,occlusion:state.occlusion};
    }
  }
  return {mount,step};
}
