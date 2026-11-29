// Five folded holding ranks behind the native demonstration instruments.
// Their advertised inhabitants are the actual formal paper meshes, not proxy
// sprites. Read-only copies are baked per rank; the foreground rig remains live.
export function createF06Corrals(T, geometry, roster) {
  const {Group,Mesh,Geometry,Attribute,Standard,Color,Vector3,Raycaster}=T;
  const ranks=[
    {domain:'Pyric',rail:0x91614c,inside:0x6e5146,edge:0xd5a67a},
    {domain:'Aqueous',rail:0x527479,inside:0x4b6768,edge:0x91b9b2},
    {domain:'Telluric',rail:0x82715e,inside:0x71665c,edge:0xcab188},
    {domain:'Aeric',rail:0x5e7584,inside:0x556779,edge:0x9bbcc8},
    {domain:'Umbral',rail:0x786681,inside:0x6d6178,edge:0xbc9cb4},
  ];
  const pitch=.90, firstX=-2.54, rankY=.91, rankZ=-2.53;
  const deckHalf=3.60, deckDepth=.304, stepY=.35, stepZ=.53;
  const yaw=[.32,-.51,.44,-.48,.43,-.38,.37];
  const draftAngles={
    'deluge-engine': .77, 'echo-eater': .88, 'sky-sea-slab': .38,
    'fear-monolith': .43, 'jet-driver': -.28,
  };

  function mount(parent,print){
    const root=new Group();
    root.name='F06 folded formal Drakken holding corrals';
    parent.add(root);
    const stockOwners=[], labels=[], programs=[];
    function batch(){
      const positions=[], colors=[], p=new Vector3(), color=new Color();
      function put(v,c){positions.push(...v);colors.push(c.r,c.g,c.b);}
      function quad(a,b,c,d,tone){
        color.setHex(tone);[a,b,c,a,c,d].forEach(v=>put(v,color));
      }
      function plate(x0,x1,y0,y1,z0,z1,face,edge){
        if(!(x0<x1&&y0<y1&&z0<z1))throw Error('Malformed F06 corral stock');
        quad([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],face);
        quad([x0,y0,z0],[x0,y0,z1],[x1,y0,z1],[x1,y0,z0],edge);
        quad([x0,y1,z1],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],edge);
        quad([x0,y1,z0],[x1,y1,z0],[x1,y0,z0],[x0,y0,z0],edge);
        quad([x0,y1,z0],[x0,y1,z1],[x0,y0,z1],[x0,y0,z0],edge);
        quad([x1,y1,z0],[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],edge);
      }
      function copyRig(rig,scale){
        rig.mount.scale.setScalar(scale);
        rig.mount.updateMatrixWorld(true);
        rig.mount.traverse(n=>{
          if(!n.isMesh)return;
          const xyz=n.geometry.getAttribute('position'), ink=n.geometry.getAttribute('color');
          for(let i=0;i<xyz.count;i++){
            p.fromBufferAttribute(xyz,i).applyMatrix4(n.matrixWorld);
            positions.push(p.x,p.y,p.z);
            colors.push(ink.getX(i),ink.getY(i),ink.getZ(i));
          }
        });
      }
      function finish(name){
        const geo=new Geometry();
        geo.setAttribute('position',new Attribute(new Float32Array(positions),3));
        geo.setAttribute('color',new Attribute(new Float32Array(colors),3));
        geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
        const material=new Standard({vertexColors:true,side:2,roughness:.91,metalness:.03,flatShading:true});
        const mesh=new Mesh(geo,material);mesh.name=name;mesh.receiveShadow=true;
        // The seated figures have modest contact contrast from the folded ink
        // stock, but no duplicate shadow-map pass for all 35 study figures.
        root.add(mesh);stockOwners.push(mesh);
        return mesh;
      }
      return {positions,quad,plate,copyRig,finish};
    }
    const base=batch();
    const bookFold=0x412f2b, midFold=0x5b4743, coreFold=0xa38266;
    for(const side of [-1,1]){
      // Bond the accordion to the original rear paper stock with a visible
      // tongue, then brace vertically at every scored fold of the raised rank.
      let x=side*3.38;
      base.plate(x-.113,x+.113,.206,.248,-2.69,-1.86,coreFold,midFold);
      for(let row=0;row<5;row++){
        const y=rankY+row*stepY,z=rankZ-row*stepZ,previousY=row===0?.235:y-stepY;
        const p=[x,previousY,z+deckDepth],q=[x-.11,y-.044,z+deckDepth],r=[x+.025,y-.044,z-deckDepth];
        base.quad(p,q,r,[x+.11,previousY,z-deckDepth],midFold);
        base.quad([p[0]-.067,p[1],p[2]],[q[0]-.067,q[1],q[2]],[r[0]-.067,r[1],r[2]],[x+.043,previousY,z-deckDepth],bookFold);
      }
    }
    // Stock behind the trays never intersects the forward title, geography, or
    // the moving chronology/ledger assemblies. Leave an air gap over the
    // original rear paper to preserve its existing folds.
    for(let rank=0;rank<ranks.length;rank++){
      const {domain,rail,inside,edge}=ranks[rank], row=batch();
      const y=rankY+rank*stepY,z=rankZ-rank*stepZ;
      const front=z+deckDepth;
      base.plate(-deckHalf,deckHalf,y-.054,y,z-deckDepth,front,inside,rail);
      base.plate(-deckHalf,deckHalf,y-.069,y-.048,front-.007,front+.013,edge,edge);
      base.plate(-deckHalf,deckHalf,y-.147,y-.068,front-.031,front-.002,rail,bookFold);
      base.plate(-deckHalf,deckHalf,y,y+.074,z-deckDepth-.016,z-deckDepth+.023,edge,rail);
      if(domain==='Umbral'){
        // Dark specimens need a witness behind their contour. This is an
        // unprinted matte paper rise, not emission or a new display overlay.
        base.plate(-deckHalf+.036,deckHalf-.036,y+.069,y+.209,z-deckDepth-.020,z-deckDepth+.008,0xb29aad,0x8e7f8c);
        base.plate(-deckHalf+.036,deckHalf-.036,y+.208,y+.227,z-deckDepth-.018,z-deckDepth+.005,0xb7a5b4,0xab93a6);
      }
      base.plate(-deckHalf,-deckHalf+.056,y,y+.073,z-deckDepth,front,edge,rail);
      base.plate(deckHalf-.056,deckHalf,y,y+.073,z-deckDepth,front,edge,rail);
      base.plate(-deckHalf,-3.035,y+.001,y+.028,z-.118,z+.185,rail,inside);
      const label=new Group();label.name='F06 unnumbered rank card · '+domain;
      label.position.set(-3.31,y+.035,z+.105);label.rotation.x=.32;
      root.add(label);labels.push(label);
      print(label,.57,.172,true)(domain.toUpperCase());
      const records=[];
      roster.filter(r=>r.domain===domain).forEach((spec,i)=>{
        const x=firstX+pitch*i;
        const sideMark=x-pitch*.5;
        base.plate(sideMark-.014,sideMark+.014,y,y+.063,z-deckDepth,front-.070,edge,rail);
        base.plate(sideMark-.032,sideMark+.032,y,y+.101,front-.115,front-.055,edge,rail);
        if(i===6){
          const sx=x+pitch*.5;
          base.plate(sx-.014,sx+.014,y,y+.063,z-deckDepth,front-.070,edge,rail);
          base.plate(sx-.031,sx+.031,y,y+.101,front-.115,front-.055,edge,rail);
        }
        // Front opening remains clear. Flanking cut marks delineate stalls
        // without covering low stock or suggesting serialized labels.
        base.plate(x-.31,x-.135,y+.003,y+.013,front-.06,front-.029,edge,rail);
        base.plate(x+.135,x+.31,y+.003,y+.013,front-.06,front-.029,edge,rail);
        const rig=geometry.build(spec,spec.id==='earthbinder'?'geologic':undefined);
        rig.step(0,true);
        rig.mount.position.set(x,y+.003,z-.014);
        rig.mount.rotation.y=draftAngles[spec.id]??yaw[(i+rank*2)%7];
        const start=row.positions.length/9;
        row.copyRig(rig,.494);
        const end=row.positions.length/9;
        if(end-start!==rig.triangles)throw Error('F06 folded specimen triangles lost: '+spec.id);
        records.push({id:spec.id,domain,start,end,contact:y+.003});
        rig.dispose();
      });
      if(records.length!==7)throw Error('F06 holding rank requires seven source specimens');
      const mesh=row.finish('F06 seven formal 3D specimens · '+domain);
      programs.push({mesh,records});
    }
    base.finish('F06 bonded accordion holding stairs and open paper corral fencing');
    const summary=Object.freeze({count:programs.reduce((n,r)=>n+r.records.length,0),rankCounts:programs.map(p=>p.records.length),draws:programs.length,
      physicalStock:true,numbered:false,layout:'folded rear holding corrals',triangles:programs.reduce((n,p)=>n+p.mesh.geometry.attributes.position.count/3,0)});
    function audit(camera,canvas){
      parent.updateWorldMatrix(true,true);camera.updateMatrixWorld(true);
      const casters=[];
      parent.traverseVisible(n=>{if(n.isMesh&&n.material?.visible!==false&&n.material?.opacity!==0)casters.push(n);});
      const cast=new Raycaster(),v=new Vector3(),read=new Vector3();
      const size=canvas.getBoundingClientRect();
      return programs.flatMap(({mesh,records})=>records.map(({id,domain,start,end,contact})=>{
        const pos=mesh.geometry.attributes.position, p=new Vector3();
        let minX=1,minY=1,maxX=-1,maxY=-1,visible=0,taps=0;
        const measure=i=>{
          p.fromBufferAttribute(pos,i).applyMatrix4(mesh.matrixWorld).project(camera);
          if(p.z<=-1||p.z>=1)return;
          minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);
        };
        for(let k=start*3;k<end*3;k++)measure(k);
        const hop=Math.max(1,Math.floor((end-start)/32));
        for(let tri=start;tri<end;tri+=hop){
          const k=tri*3;
          // Merely seeing a stand is not proof that the creature appears.
          if(Math.max(pos.getY(k),pos.getY(k+1),pos.getY(k+2))<=contact+.024)continue;
          v.fromBufferAttribute(pos,k);
          v.add(read.fromBufferAttribute(pos,k+1)).add(read.fromBufferAttribute(pos,k+2)).multiplyScalar(1/3).applyMatrix4(mesh.matrixWorld).project(camera);
          if(Math.abs(v.x)>=1||Math.abs(v.y)>=1||Math.abs(v.z)>=1)continue;
          taps++;
          cast.setFromCamera(v,camera);
          const first=cast.intersectObjects(casters,false)[0];
          if(first?.object===mesh&&first.faceIndex>=start&&first.faceIndex<end)visible++;
        }
        return {id,domain,triangles:end-start,visible,taps,inFrame:minX>-1&&maxX<1&&minY>-1&&maxY<1,
          cssWidth:Math.round((maxX-minX)*size.width*.5),cssHeight:Math.round((maxY-minY)*size.height*.5),
          rect:[minX,maxY,maxX,minY]};
      }));
    }
    function dispose(){
      root.removeFromParent();
      for(const m of stockOwners){m.geometry.dispose();m.material.dispose();}
      for(const label of labels)label.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
    }
    return {root,summary,audit,dispose};
  }
  return {mount};
}
