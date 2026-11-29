// One source of truth for the archival paper model's stage and causality.
export const F05_CENTER = Object.freeze([0,2.12,-1.34]);
export function f05FoundryCue(manual,playing,time,age,reduced) {
  const E=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const second=reduced?999:Math.max(0,time);
  const cues=[1.36,2.94,4.36];
  const step=manual||(!playing?0:second<cues[0]?1:second<cues[1]?2:second<cues[2]?3:4);
  const at=manual?(reduced?999:Math.max(0,age)):second-(cues[step-2]??0);
  const drain=step===0?0:step===1?.21*E(at,.19,1.1):step===2?.21+.42*E(at,.1,1.12):step===3?.63+.29*E(at,.14,1.16):.92+.08*E(at,.1,.63);
  const outbound=step===1?E(at,.10,1.14):step===2?E(at,.08,1.0):step===3?E(at,.08,1.0):0;
  const shipment=step===4?E(at,.72,1.43):0;
  const assembly=step===4?E(at,1.40,2.58):0;
  const phase=step===0?'living':step===1?'intake':step===2?'drawdown':step===3?'extrusion':assembly===1?'bound':shipment===1?'binding':'dispatch';
  return {step,drain,outbound,shipment,assembly,phase};
}

export function mountCenteredF05(T,scene,center) {
  const {Group,Mesh,Box,Octahedron,Standard,Color,Vector3}=T;
  // Reduce only the local axis normal to the orbital plane; the full radial
  // span and silhouette of the ring in that plane are unchanged.
  const ringThickness=.55;
  const stock=new Standard({color:0x55372e,roughness:.93}),cream=new Standard({color:0xaf8960,roughness:.88}),
    wire=new Standard({color:0x854b37,roughness:.85,metalness:.15}),
    red=new Standard({color:0xc74e53,roughness:.49,metalness:.15,emissive:0x441016,emissiveIntensity:.07,flatShading:true}),
    ripe=new Standard({color:0xdfae53,roughness:.79,flatShading:true}),
    spark=new Standard({color:0xe98872,roughness:.48,emissive:0x771e16,emissiveIntensity:.18,flatShading:true});
  const folder=new Group();folder.name='F05 centered native conveyor assembly across both leaves';
  folder.position.set(-1.28*1.14,0,.38);folder.scale.x=1.14;scene.add(folder);
  const children=scene.children.slice();
  const start=children.findIndex(n=>n.name.startsWith('Factory_stepped_technical_bed'));
  const end=children.findIndex(n=>n.name.replace(/[^a-zA-Z0-9]/g,'').toLowerCase().startsWith('ccattributedquotationpaperfold'));
  if(start<0||end<=start||end-start<40)throw new Error('F05 foundry construction nodes are not bound');
  for(const node of children.slice(start,end))folder.add(node);
  function block(parent,name,w,h,d,material,x,y,z) {
    const m=new Mesh(new Box(w,h,d),material);m.name=name;m.position.set(x,y,z);
    m.castShadow=h>.11;m.receiveShadow=true;m.raycast=()=>{};parent.add(m);return m;
  }
  // Visible rails have their own small registration feet and divide exactly at
  // the gutter. The original animated pin strip and moving batch run inside.
  for(const dir of [-1,1]){
    const leg=new Group();leg.name='F05 '+(dir<0?'left':'right')+' folded belt rail and glued feet';folder.add(leg);
    const x=1.28+dir*1.52;
    block(leg,'Solid dark under-run',3.01,.061,.43,stock,x,.365,.015);
    for(const side of [-1,1])block(leg,'Top scored narrow rail',3.01,.043,.042,cream,x,.427,.015+side*.184);
    for(const offset of [-1.2,0,1.2])block(leg,'Glued runner saddle',.142,.232,.41,wire,x+offset,.255,.015);
  }
  block(folder,'Pale live gutter knuckle',.067,.055,.39,wire,1.28,.399,.015);
  const [cx,cy,cz]=center;
  let live,spent;
  const colors=[0x116e88,0x2da591,0x88b350,0xffd88c];
  const palate=[0x353942,0x524750,0x6c4b48,0x9c7463].map(v=>new Color(v));
  scene.traverse(n=>{
    const id=n.name.replace(/[^a-zA-Z0-9]/g,'').toLowerCase();
    if(/^planetgluedsteppedplinth|^brassdockingfoot|^taperedbrassplanetstand/.test(id)){
      n.position.x=cx;n.position.z=cz;
      if(id.startsWith('planetgluedsteppedplinth'))n.scale.set(.67,1,.47);
      if(id.startsWith('taperedbrassplanetstand')){n.scale.y=2.42;n.position.y=.91;}
    }
    if(/^aafallenstarprime|^afallenstarprime|^aaplanetorbitalcomparisonpivot/.test(id)){
      n.position.set(cx,cy,cz);
      if(id.startsWith('afallenstarprimelivingsurface'))live=n;
      if(id.startsWith('afallenstarprimeafterconquest'))spent=n;
      if(!id.startsWith('aaplanetorbitalcomparisonpivot'))n.scale.setScalar(1.30);
    }
    if(id.startsWith('stationtitle')){n.position.x=cx;n.position.z=-.79;n.position.y=.325;n.scale.setScalar(.82);}
    if(/^asliderinstruction|^actualsliderchannel|^sliderguidewall/.test(id))n.visible=false;
    if(id.startsWith('aamovablepaperlever'))n.visible=false;
    if(/^(?:aaphysicalopaquecrimsonglassironbloodring|aopaquerimshard)/.test(id)){
      n.position.y*=ringThickness;n.scale.y*=ringThickness;
    }
    if(id.startsWith('aaphysicalopaquecrimsonglassironbloodring')){
      n.traverse(r=>{if(!r.isMesh)return;for(const m of Array.isArray(r.material)?r.material:[r.material]){
        if(/crimson glass-iron/.test(m.name))m.color.set(0x9f2437);
        if(/rough red fracture/.test(m.name))m.color.set(0xdb3b53);
      }});
    }
  });
  if(!live||!spent)throw new Error('F05 native living and spent surfaces are required');
  const stocks=[];
  live.traverse(n=>{
    if(!n.isMesh)return;
    function assign(original){
      const palette=/Before globe palette (\d)/.exec(original.name);
      if(!palette)return original;
      const i=Number(palette[1]),m=original.clone(),vivid=new Color(colors[i]);
      m.flatShading=true;m.roughness=.95;stocks.push({m,vivid,ash:palate[i]});original.dispose();return m;
    }
    n.material=Array.isArray(n.material)?n.material.map(assign):assign(n.material);
  });
  if(stocks.length!==4)throw new Error('F05 requires four native living surface color cuts');
  const signal=new Group();signal.name='F05 physical receipt and return of extracted stock';scene.add(signal);
  const track=(name,waypoints,material)=>{
    const group=new Group();group.name=name;signal.add(group);
    const points=waypoints.map(a=>new Vector3(...a));
    const length=points.slice(1).map((b,i)=>b.distanceTo(points[i]));
    let cum=0;const total=length.reduce((a,b)=>a+b,0);
    points.slice(1).forEach((b,i)=>{
      const a=points[i],middle=a.clone().lerp(b,.5),beam=block(group,'Bonded embossed transfer seam',.023,length[i],.025,wire,middle.x,middle.y,middle.z);
      beam.quaternion.setFromUnitVectors(new Vector3(0,1,0),b.clone().sub(a).normalize());
      if(i>0)block(group,'Transfer seam pinned collar',.075,.075,.075,cream,a.x,a.y,a.z);
    });
    const matter=new Mesh(new Octahedron(.069,0),material);
    matter.name='Single material tracer held to the transfer seam';group.add(matter);matter.raycast=()=>{};
    return {
      set(progress,visible,reduced){
        group.visible=visible;matter.visible=visible;
        if(!visible)return;
        let dist=Math.min(total-1e-7,Math.max(0,progress)*total);
        cum=0;let i=0;
        for(;i<length.length-1&&dist>cum+length[i];i++)cum+=length[i];
        matter.position.copy(points[i]).lerp(points[i+1],(dist-cum)/length[i]);
        matter.rotation.z=reduced?0:progress*Math.PI*2;
      },
      receipt:points.at(-1).toArray(),
    };
  };
  const at=(x,y,z)=>[folder.position.x+x*folder.scale.x,y,z+folder.position.z];
  const factoryStations=[-.98,.53,2.03,3.53].map(x=>at(x,.61,.018));
  const intake=track('F05 draw-off conduit from living world to first bay',[[cx-.46,cy-.39,cz-.32],[-1.08,.94,-1.34],[-2.23,.52,-.88],factoryStations[0]],ripe);
  const closing=track('F05 return seam lifts pressed material to orbit',[factoryStations[3],[2.83,.61,-.34],[2.04,1.21,-1.17],[1.45,cy-.03,cz-.06]],red);
  const bindery=new Group();bindery.name='F05 faceted attached stock on the native opaque ring';scene.add(bindery);
  const teeth=Array.from({length:22},(_,i)=>{
    const a=i*2*Math.PI/22,mesh=new Mesh(new Octahedron(i%4===0?.096:.061,0),i%5===0?spark:red);
    mesh.name='Vitrified mineral tooth held in ring stock';mesh.position.set(1.226*Math.cos(a),.024,1.226*Math.sin(a));mesh.rotation.set(.22,a,-.18);mesh.scale.set(.91,1.2,.60);bindery.add(mesh);mesh.raycast=()=>{};return mesh;
  });
  return {
    folder,
    update(cue,orbit,split,reduced){
      for(const {m,vivid,ash} of stocks)m.color.copy(vivid).lerp(ash,Math.min(1,cue.drain*1.16));
      // Put the visible opaque structure at exactly the same scale and center
      // as the paired halves; don't resize the local axial animation itself.
      if(cue.assembly>0)orbit.scale.setScalar(1.22);
      if(split){
        split.scale.setScalar(1.22);
        // The assembler resets each half's scale every frame. Leave its path
        // untouched, and slim only the stacked material riding on that path.
        for(const half of split.children)half.scale.y=ringThickness;
      }
      live.visible=cue.drain<.953;spent.visible=!live.visible;
      intake.set(cue.outbound,cue.step===1,reduced);
      closing.set(cue.shipment,cue.step===4&&cue.assembly<1,reduced);
      bindery.visible=cue.assembly===1;
      bindery.position.copy(orbit.position);bindery.quaternion.copy(orbit.quaternion);bindery.scale.copy(orbit.scale);bindery.scale.y*=ringThickness;
      // Teeth remain bonded to the opaque band. No points orbit independently.
      for(const tooth of teeth)tooth.visible=bindery.visible;
      return {center:[...center],stations:factoryStations,drain:cue.drain,shipment:cue.shipment,phase:cue.phase,assembly:cue.assembly,spent:spent.visible,crystalCount:bindery.visible?22:0};
    },
  };
}
