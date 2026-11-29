// Original cut-stock sculpture sheets. Each named recipe is individually staged;
// shared loft, fold and laminated-stock construction tools do not prescribe anatomy.
export function createF06Geometry(T) {
  const {Group,Mesh,Geometry,Attribute,Standard,Color,Vector3}=T;
  const TAU=2*Math.PI;
  const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]);
  const mul=(a,s)=>a.map(x=>x*s), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>mul(a,1/(Math.hypot(...a)||1));
  const point=(r,a,y,ox=0,oz=0)=>[ox+r*Math.cos(a),y,oz+r*Math.sin(a)];
  const stock={
    ember:0xf39650, ochre:0xbf6950, glow:0xffd29b, basalt:0x342d32, ash:0x706269, clay:0x90705b, cream:0xe1bb93,
    aqua:0x499a98, brine:0x28575d, mint:0xa8c8ae, ice:0xb1d1d9, teal:0x1b6873, jade:0x72936a,
    sky:0x91b8c4, light:0xe0ded3, steel:0x4c647b, cobalt:0x537999, white:0xe4d6c0, sand:0xb9a187, slate:0x66707a,
    void:0x261f30, ink:0x131520, lilac:0xa283a8, violet:0x66536f, mauve:0x8a748c, grey:0x9d969b,
  };
  function createSheet(){
    const trays=[{p:[],c:[]},{p:[],c:[]},{p:[],c:[]}];
    const pigment=new Color();
    const v=(layer,p,tone,shade=1)=>{
      trays[layer].p.push(...p);pigment.setHex(stock[tone]);trays[layer].c.push(pigment.r*shade,pigment.g*shade,pigment.b*shade);
    };
    const tri=(l,a,b,c,t,shade)=>{v(l,a,t,shade);v(l,b,t,shade);v(l,c,t,shade);};
    const quad=(l,a,b,c,d,t,shade=1)=>{tri(l,a,b,c,t,shade);tri(l,a,c,d,t,shade);};
    // A solid folded blank: the bent paper faces meet dyed double-stock edges.
    function fold(ps,front,edge,thickness=.028,l=0,d=[0,1,0]) {
      const off=mul(norm(d),thickness), back=ps.map(p=>sub(p,off));
      const center=mul(ps.reduce(add,[0,0,0]),1/ps.length), rear=sub(center,off);
      for(let i=0;i<ps.length;i++){
        const j=(i+1)%ps.length;
        tri(l,center,ps[i],ps[j],front,i%2?.89:1);
        tri(l,rear,back[j],back[i],edge,.77);
        quad(l,ps[i],back[i],back[j],ps[j],edge,i%2?.79:.95);
      }
    }
    // Cross-sections follow the bending centerline, retaining an actual rear and sides.
    function loft(path,rx,rz,colors,{n=7,l=0,cap=true,wave=.06,twist=0}={}){
      const sections=path.map((p,i)=>{
        const axis=norm(sub(path[Math.min(i+1,path.length-1)],path[Math.max(i-1,0)]));
        const ref=Math.abs(axis[1])>.91?[0,0,1]:[0,1,0], u=norm(cross(axis,ref)),w=norm(cross(axis,u));
        return Array.from({length:n},(_,j)=>{
          const a=(j/n+i*twist)*TAU, factor=1+wave*Math.sin(i*2.1+j*2.55);
          return add(p,add(mul(u,Math.cos(a)*rx[i]*factor),mul(w,Math.sin(a)*rz[i]*factor)));
        });
      });
      for(let i=0;i<sections.length-1;i++)for(let j=0;j<n;j++){
        const k=(j+1)%n,t=colors[(i+Math.floor(j/2))%colors.length];
        quad(l,sections[i][j],sections[i][k],sections[i+1][k],sections[i+1][j],t, .78+(j%4)*.065);
      }
      if(cap)for(let j=0;j<n;j++){
        const k=(j+1)%n,last=sections.length-1;
        tri(l,path[0],sections[0][k],sections[0][j],colors[0],.81);
        tri(l,path[last],sections[last][j],sections[last][k],colors.at(-1),.93);
      }
    }
    function blade(a,b,w,tone,edge,l=0,normal=[0,1,0],bias=.54){
      const axis=sub(b,a),side=mul(norm(cross(axis,normal)),w),m=add(a,mul(axis,bias));
      fold([a,add(m,side),b,sub(m,mul(side,.72))],tone,edge,.025,l,normal);
    }
    function shard(a,r,h,tone,edge,l=0,tilt=0,aspect=.7){
      loft([a,add(a,[tilt*.4,h*.31,tilt*.17]),add(a,[tilt,h,tilt*.28])],
        [r*.64,r,.012],[r*aspect*.62,r*aspect,.009],[tone,edge,tone],{n:5,l,twist:.03});
    }
    function path(points,w,tone,l=0){
      loft(points,points.map((_,i)=>w*(1-i/(points.length*3))),points.map(()=>w*.57),[tone],{n:5,l,wave:0});
    }
    function arc(r,y,a,b,width,rise,front,edge,l=0,ox=0,oz=0,segments=10){
      for(let j=0;j<segments;j++){
        const q=(b-a)/segments,aa=a+q*j,bb=aa+q*.96;
        const h=y+rise*j/segments, i=y+rise*(j+.96)/segments;
        fold([point(r-width,aa,h,ox,oz),point(r+width,aa,h+.036,ox,oz),
          point(r+width*.9,bb,i+.03,ox,oz),point(r-width*.92,bb,i,ox,oz)],front,edge,.025,l);
      }
    }
    function coil(r0,r1,y0,y1,a0,span,w,tone,edge,l=0,ox=0,oz=0,n=19){
      for(let j=0;j<n;j++){
        const u=j/n,v=(j+.985)/n, a=a0+span*u,b=a0+span*v;
        const r=r0+(r1-r0)*u,s=r0+(r1-r0)*v,y=y0+(y1-y0)*u,z=y0+(y1-y0)*v;
        fold([point(r-w,a,y,ox,oz),point(r+w,a,y+.05,ox,oz),
          point(s+w,b,z+.052,ox,oz),point(s-w,b,z,ox,oz)],tone,edge,.031,l);
      }
    }
    function section(x,y,z,wx,wy,wz,front,edge,l=0){
      const a=[x-wx,y,z-wz], b=[x+wx*.8,y+wy*.2,z-wz*.83], c=[x+wx,y+wy*.7,z+wz*.65], d=[x-wx*.7,y+wy,z+wz];
      fold([a,b,c,d],front,edge,.05,l);
    }
    function fin(a,b,width,tone,edge,l=0){blade(a,b,width,tone,edge,l,[0,0,1]);}
    function core(x,y,z,r,h,tone,edge,l=0){
      loft([[x,y,z],[x-.02,y+h*.20,z],[x+.03,y+h*.56,z-.025],[x,y+h,z]],
        [r*.31,r,r*.87,r*.24],[r*.30,r*.73,r*.81,r*.22],[tone,edge,tone],{n:8,l,twist:.037});
    }
    function pedestal(){
      // A separate narrow mount stays firmly in contact with the instrument seat.
      loft([[0,0,0],[0,.018,0],[0,.037,0]],[.49,.49,.43],[.31,.31,.27],['clay','basalt','cream'],{n:10});
    }
    function mesh() {
      const group=new Group(), sub=new Group();
      group.add(sub);
      const batches=trays.map(({p,c},i)=>{
        if(!p.length)return null;
        const g=new Geometry();
        g.setAttribute('position',new Attribute(new Float32Array(p),3));
        g.setAttribute('color',new Attribute(new Float32Array(c),3));
        g.computeVertexNormals();g.computeBoundingBox();
        const m=new Standard({vertexColors:true,roughness:.91,metalness:.05,side:2,flatShading:true});
        const mesh=new Mesh(g,m);mesh.castShadow=i===0;mesh.receiveShadow=true;mesh.raycast=()=>{};
        (i===0?group:sub).add(mesh);
        return mesh;
      });
      return {group,sub,batches};
    }
    return {tri,fold,loft,blade,shard,path,arc,coil,section,fin,core,pedestal,mesh};
  }
  const noMotion=(o,t)=>{o.rotation.set(0,0,0);o.position.set(0,0,0);};
  function drift(a,b,c=.5){return (o,t)=>{o.rotation.set(Math.sin(t*b)*a,Math.cos(t*c)*a*.7,0);o.position.set(0,0,0);};}
  function breathe(a,b){return(o,t)=>{o.rotation.set(0,0,0);o.position.set(0,Math.sin(t*b)*a,0);};}
  function curl(a,b){return(o,t)=>{o.rotation.set(0,Math.sin(t*b)*a,0);o.position.set(0,0,0);};}
  function slope(a,b){return(o,t)=>{o.rotation.set(0,0,Math.sin(t*b)*a);o.position.set(0,0,0);};}
  const recipes={
    'cinder-spear':(s)=>{
      s.pedestal();
      s.loft([[.03,.038,0],[.01,.08,0],[.04,.15,0]], [.39,.43,.26],[.23,.25,.17],['basalt','ash','ochre'],{n:11});
      for(let j=0;j<3;j++)s.coil(.11,.46,.17,1.27,j*TAU/3,TAU*.79,.075,['ember','ochre','glow'][j],'basalt',1);
      for(let j=0;j<11;j++)s.shard(point(.28,j*TAU/11,.11),.039,.08+(j%3)*.04,'ochre','ember',0,.025);
      s.path([[.025,.12,0],[.035,.55,.02],[.023,1.15,.03]],.029,'ochre');
      return curl(.37,1.12);
    },
    'forge-heart':(s)=>{
      s.pedestal();
      s.loft([[0,.04,0],[0,.22,.015],[0,.62,0],[.01,.88,-.02],[0,1.22,-.02]],[.36,.48,.44,.52,.2],[.22,.34,.29,.32,.17],['basalt','ash','ochre'],{n:10});
      for(const side of [-1,1]){
        s.loft([[side*.21,.062,.06],[side*.32,.27,.04],[side*.52,.73,-.08],[side*.33,1.02,-.07]],[.13,.2,.23,.12],[.13,.18,.21,.11],['basalt','ash','clay'],{n:6});
        s.fin([side*.15,.43,.27],[side*.51,.95,.19],.125,'ash','basalt');
        s.path([[side*.14,.42,.31],[side*.25,.59,.31],[side*.13,.77,.33]],.029,'ember',1);
      }
      s.core(0,.51,.32,.17,.29,'glow','ember',1);
      return breathe(.018,1.12);
    },
    'vitriol':(s)=>{
      s.pedestal();
      s.loft([[0,.037,0],[0,.14,.05],[-.06,.30,0]],[.36,.49,.32],[.22,.31,.19],['ash','ochre','basalt'],{n:11});
      for(let j=0;j<46;j++){
        const a=j*2.39996,r=.14+Math.sqrt(j/45)*.59,y=.16+(1-r)*(.14+(j%9)*.075);
        const o=point(r,a,y,.04,0);o[2]*=.58;
        s.shard(o,.025+(j%4)*.015,.065+(j%7)*.049,j%6===0?'glow':j%3===0?'ember':'ash',j%2?'clay':'basalt',j%3?1:0,Math.sin(j)*.05,.47);
      }
      return drift(.064,.63,.43);
    },
    'sinter-walker':(s)=>{
      s.pedestal();
      s.loft([[-.78,.28,.03],[-.57,.44,0],[-.23,.46,0],[.15,.53,0],[.52,.59,.02],[.7,.48,.02]],
        [.13,.19,.2,.27,.23,.12],[.09,.15,.16,.19,.18,.08],['basalt','clay','ochre'],{n:7});
      for(let i=0;i<4;i++)for(const side of [-1,1]){
        const x=-.55+i*.34,z=.19*side;
        s.path([[x,.43,z*.55],[x+.05,.3,z],[x-.14,.083,z*1.5]],.052,'basalt');
        s.section(x-.14,.068,z*1.5,.105,-.015,.066,'ochre','glow');
      }
      s.path([[-.77,.069,.04],[-.55,.053,.04],[-.31,.049,.034],[-.09,.046,.02]],.019,'ember',1);
      s.fin([.38,.55,.02],[.75,.73,.02],.102,'ochre','basalt');
      return breathe(.013,1.86);
    },
    'solaris':(s)=>{
      s.pedestal();
      s.core(0,.07,0,.24,.37,'basalt','ochre');
      s.core(0,.35,0,.43,.79,'glow','ember',1);
      for(let k=0;k<3;k++)for(let j=0;j<7;j++){
        const a=(j+k*.32)*TAU/7, r=[.28,.43,.35][k],h=.48+k*.24;
        const P=(w,f,y)=>point(w,a+f,y);
        s.fold([P(r-.06,-.38,h-.12),P(r+.09,-.31,h-.025),P(r+.08,.03,h+.13),P(r+.05,.36,h+.019),P(r-.04,.33,h-.11)],'basalt','ochre',.055,0,[Math.cos(a),.1,Math.sin(a)]);
      }
      s.shard([-.07,1.02,-.04],.17,.34,'basalt','ochre',0,.075);
      return breathe(.022,1.22);
    },
    'pyro-aerid':(s)=>{
      s.pedestal();
      for(let a=0;a<3;a++){
        const q=a*TAU/3;
        for(let j=0;j<5;j++){
          const p=point(.66-j*.07,q,.3+j*.157), m=point(.10,q+.36,.17+j*.15), b=point(.55-j*.04,q+2.79,.24+j*.158);
          s.fold([p,add(m,[0,.068,0]),b,sub(m,[0,.06,0])],j%2?'ochre':'ember','basalt',.032,a===1?1:0,[Math.sin(q),.07,Math.cos(q)]);
          s.path([mul(p,.965),m,mul(b,.965)],.02,j%2?'cream':'glow',a===1?1:0);
        }
      }
      s.core(0,.045,0,.17,.73,'basalt','ember');
      return curl(.18,1.4);
    },
    'fissure-mind':(s)=>{
      s.pedestal();
      for(let i=0;i<7;i++){
        const x=(i-3)*.204,z=Math.sin(i*1.11)*.13;
        s.section(x,.10,z,.25,.055,.35,i%2?'clay':'ash','basalt');
        s.loft([[x,.13,z],[x-.033,.32+Math.sin(i*.44)*.12,z],[x+.068,.45+Math.sin(i*.44)*.1,z+.02]],
          [.158,.17,.046],[.22,.21,.058],['basalt','ash','ochre'],{n:5,wave:.11,l:i%3===0?1:0});
        if(i>0)s.path([[x-.075,.157,z+.3],[x-.025,.14,z+.15],[x-.08,.12,z-.045]],.014,'ember');
      }
      return slope(.038,1.18);
    },
    'deluge-engine':(s)=>{
      s.pedestal();
      const p=[[-.65,.13,.15],[-.43,.19,-.07],[-.20,.47,-.22],[.09,.67,-.22],[.40,.60,.04],[.50,.77,.20],[.35,1.01,.22],[.15,1.14,.18]];
      s.loft(p,[.072,.10,.145,.156,.145,.122,.16,.075],[.078,.102,.147,.12,.135,.10,.14,.067],['ice','aqua','mint'],{n:8,twist:.042});
      for(const z of [-.09,.09])s.path(p.map(([x,y,k],i)=>[x,y+.045,k+z*(.5+i*.08)]),.020,'teal',1);
      // Three quiet scored gussets make the suspended layers physically readable.
      s.fold([[-.31,.033,-.08],[-.44,.18,-.055],[-.31,.25,-.103],[-.12,.036,-.11]],'brine','cream',.031,0,[0,.08,1]);
      s.fold([[.11,.035,.12],[.33,.038,.112],[.47,.53,.093],[.24,.49,.10]],'teal','cream',.028,0,[0,.06,1]);
      s.fold([[.34,.043,-.086],[.45,.045,-.075],[.43,.56,.012],[.26,.57,-.04]],'brine','mint',.026,0,[.54,.06,1]);
      s.fin([.41,.87,.26],[.2,1.18,.29],.13,'ice','brine',1);
      return slope(.053,.84);
    },
    'typhoon-weaver':(s)=>{
      s.pedestal();
      for(let i=0;i<3;i++){
        const x=[-.33,.31,.04][i],z=[.03,.055,-.24][i];
        s.coil(.055,.30,.12,.93+i*.1,i*2.25,TAU*1.68,.044,i===1?'sky':'aqua','brine',i%2,x,z,23);
        s.coil(.27,.20,.78,1.07+i*.1,i*2.25,TAU*.85,.034,'ice','teal',i%2,x,z,14);
      }
      s.shard([0,.047,0],.12,.36,'teal','mint');
      for(const [x,z] of [[-.33,.03],[.31,.055],[.04,-.24]]){
        s.fold([[x*.72,.034,z*.65],[x+.026,.15,z],[x+.06,.235,z],[x*.44,.035,z*.88]],'brine','mint',.026,0,[.1,0,1]);
      }
      return curl(.48,1.48);
    },
    'abyssal-bloom':(s)=>{
      s.pedestal();
      s.core(0,.04,0,.31,.70,'brine','teal');
      for(let i=0;i<9;i++){
        const a=i*TAU/9,h=.35+(i%3)*.11;
        const p=point(.12,a,h-.17),m=point(.34,a,h),q=point(.47,a,h+.37);
        s.blade(p,q,.119,i%2?'teal':'aqua','ink',0,[Math.cos(a),.4,Math.sin(a)]);
        s.path([m,point(.47,a+.1,h+.21),q],.018,'mint');
        s.shard(q,.023,.13,'ice','mint',1,Math.sin(a)*.04);
      }
      return breathe(.024,1.02);
    },
    'brine-scribe':(s)=>{
      s.pedestal();
      const p=[[0,.039,0],[-.08,.26,0],[.07,.59,.04],[-.085,.92,-.04],[0,1.12,.01]];
      s.loft(p,[.16,.29,.33,.25,.09],[.15,.16,.22,.17,.085],['teal','ice','brine'],{n:9,twist:.071});
      for(let i=0;i<9;i++){
        const a=i*TAU/9;
        const start=point(.18,a,.27),center=point(.37,a+.45,.54),end=point(.26,a+.81,1.02);
        s.path([start,center,end],.021,i%3===0?'mint':'aqua',1);
        s.blade(start,end,.057,'ice','aqua',1,[0,1,.2],.68);
      }
      return curl(.3,.91);
    },
    'sky-sea-slab':(s)=>{
      s.pedestal();
      s.core(0,.06,0,.17,.85,'teal','mint');
      // Paired broad cut planes meet at a deeply bowed blue underside.
      s.loft([[0,.62,0],[0,.75,0],[0,.89,-.021],[0,.95,-.03]],[.34,.65,.89,.84],[.19,.36,.47,.43],['teal','aqua','ice'],{n:13,wave:.022});
      for(let j=0;j<6;j++){
        const x=(j-2.5)*.23;
        s.path([[x,.845,-.28],[x+.05,.72,0],[x-.014,.82,.27]],.022,'mint',1);
      }
      return breathe(.018,.77);
    },
    'aqueo-umbral':(s)=>{
      s.pedestal();
      s.loft([[0,.037,0],[0,.12,0],[0,.25,0]],[.36,.55,.39],[.30,.48,.34],['ink','void','teal'],{n:13});
      for(let j=0;j<5;j++)s.coil(.59,.11,.90,.21,j*TAU/5,TAU*.62,.064,j%2?'brine':'ice','ink',1,0,0,16);
      s.arc(.36,.26,0,TAU,.036,.009,'violet','ink');
      return curl(.35,1.25);
    },
    'micro-plankton':(s)=>{
      s.pedestal();
      s.loft([[0,.037,0],[.045,.105,.02],[-.06,.181,.03]],[.48,.79,.63],[.32,.45,.39],['brine','jade','teal'],{n:14,wave:.16});
      for(let i=0;i<59;i++){
        const a=i*2.39996,r=.07+Math.sqrt(i/59)*.57,x=Math.cos(a)*r,z=Math.sin(a)*r*.55;
        const y=.17+.065*Math.sin(i*.31);
        if(i%13===0)s.core(x,y,z,.073,.137,'jade','mint',0);
        s.shard([x,y,z],.015+(i%3)*.012,.042+i%6*.018,i%3?'jade':'mint','aqua',i%3===1?1:0,.018);
      }
      return breathe(.021,2.12);
    },
    'earthbinder':(s,o)=>{
      s.pedestal();
      const volatile=o==='volcanic', seam=volatile?'ember':'violet';
      s.loft([[0,.038,0],[0,.19,0],[.02,.52,-.05],[-.04,.78,-.06],[-.02,1.05,-.055]],[.45,.51,.44,.39,.19],[.35,.32,.36,.3,.18],['clay','basalt','ash'],{n:11,twist:.044});
      for(const side of [-1,1]){
        s.loft([[side*.23,.054,.28],[side*.49,.24,.13],[side*.42,.49,-.08],[side*.32,.77,-.12]],[.20,.25,.18,.14],[.18,.21,.17,.15],['basalt','clay','ash'],{n:6});
        s.shard([side*.40,.63,-.12],.26,volatile&&side===1?.64:.34,'ash','basalt',0,side*.076);
        for(let j=0;j<4;j++)s.path([[side*.15,.22+j*.155,.27],[side*.32,.18+j*.155,.31],[side*.51,.23+j*.155,.197]],.017,seam,1);
      }
      s.core(-.04,.92,.012,.21,.31,'basalt','clay');
      return volatile?breathe(.013,.82):noMotion;
    },
    'shift-lizard':(s)=>{
      s.pedestal();
      const p=[[-.72,.13,.00],[-.47,.18,-.12],[-.18,.33,-.13],[.14,.37,.03],[.37,.33,.05],[.66,.28,.075]];
      s.loft(p,[.034,.065,.16,.19,.14,.061],[.035,.064,.12,.17,.12,.06],['clay','ash','sand'],{n:6});
      for(const x of [-.15,.32])for(const z of [-1,1]){
        s.path([[x,.29,z*.1],[x-.05,.20,z*.24],[x+.06,.059,z*.37]],.054,'clay');
        s.section(x+.10,.062,z*.37,.063,.011,.038,'sand','basalt');
      }
      s.path([[-.62,.074,.26],[-.4,.08,.13],[-.19,.080,.23],[-.07,.075,.06]],.026,'ochre',1);
      s.path([[.38,.37,.13],[.48,.34,.145],[.55,.326,.13]],.011,'ember');
      return breathe(.012,2.83);
    },
    'ore-seeker':(s)=>{
      s.pedestal();
      s.loft([[0,.15,0],[.16,.52,0],[.11,.76,0],[.26,.98,.02],[.33,1.19,.02]],[.17,.26,.31,.23,.103],[.14,.2,.23,.19,.105],['steel','clay','slate'],{n:7,l:0});
      for(const side of [-1,1]){
        s.path([[side*.09,.56,side*.12],[side*.26,.34,side*.16],[side*.44,.063,side*.07]],.11,'basalt');
        s.fin([side*.12,.53,side*.14],[side*.45,.75,side*.21],.108,'slate','steel');
      }
      for(let j=0;j<19;j++){
        const v=j/18,a=j*2.39996,r=.74-.39*v;
        s.shard(point(r,a,.21+v*.74),.026+(j%5)*.01,.075+(j%3)*.03,j%4===0?'cream':'steel','clay',1,.027);
      }
      return curl(.25,1.08);
    },
    'deep-lung':(s)=>{
      s.pedestal();
      s.loft([[0,.039,0],[0,.10,0],[0,.20,0]],[.44,.65,.56],[.31,.44,.40],['clay','basalt','ash'],{n:9});
      const centers=[[-.32,.032,-.09],[-.066,.073,.15],[.31,.068,-.06]];
      centers.forEach(([x,y,z],i)=>{
        s.loft([[x,.141,z],[x+.08,.29,z],[x,.49,z],[x-.029,.58+i*.12,z]],[.14,.16,.091,.139],[.13,.15,.076,.122],['basalt','ash','clay'],{cap:false,n:9});
        const end=.58+i*.12;
        s.arc(.116,end-.019,0,TAU,.035,.008,'ochre','ink',0,x-.029,z,11);
        for(let j=0;j<5;j++)s.arc(.077+(j%3)*.044,end+.06+j*.083,j*1.6,j*1.6+4.03,.037,.031,j%2?'ash':'cream','clay',1,x-.029+Math.sin(j)*.035,z,8);
      });
      return breathe(.045,.98);
    },
    'crag-maker':(s)=>{
      s.pedestal();
      for(let j=0;j<7;j++){
        const x=(j-3)*.139,h=.30+.54*Math.sin(j/6*Math.PI);
        s.loft([[x,.039,0],[x-.04,h*.46,.05],[x+.01,h,-.10],[x+.126,h+.083,-.15]],
          [.15,.21,.13,.04],[.35,.33,.27,.21],['ash','sand','clay'],{n:5,l:j>=3?1:0,wave:.04});
        for(let k=0;k<3;k++)s.path([[x-.11,h*.24+k*.08,.23],[x,h*.31+k*.08,.30],[x+.10,h*.38+k*.08,.25]],.014,'basalt',j>=3?1:0);
      }
      return(o,t)=>{o.position.set(0,.029*(1-Math.cos(t*.89))*.5,0);o.rotation.set(0,0,0);};
    },
    'gravity-well':(s)=>{
      s.pedestal();
      s.fold([[-.30,.033,.087],[.32,.034,.075],[.21,.25,.08],[-.14,.28,.067]],'basalt','violet',.032,0,[0,0,1]);
      s.fold([[-.23,.034,-.09],[.26,.035,-.108],[.12,.29,-.07],[-.12,.28,-.065]],'ash','ink',.027,0,[.07,0,1]);
      s.loft([[.07,.13,0],[-.036,.41,0],[.045,.70,-.01],[.08,1.04,0]],[.21,.33,.28,.07],[.25,.4,.27,.06],['ink','void','basalt'],{n:5,twist:.093});
      for(let i=0;i<5;i++)s.coil(.73-i*.093,.28-i*.025,.36+i*.067,.91-i*.060,i*.7,TAU*.92,.035,i%2?'violet':'steel','ink',1,0,0,21);
      return curl(.48,.82);
    },
    'tellur-aeric':(s)=>{
      s.pedestal();
      for(const x of [-.29,.29])s.loft([[x,.039,.02],[x*.93,.24,.012],[x*.82,.51,.03],[x*.7,.77,0]],
        [.195,.18,.12,.14],[.21,.18,.15,.13],['ash','basalt','clay'],{n:6});
      s.core(0,.45,-.04,.31,.64,'basalt','ash');
      for(let i=0;i<8;i++)s.coil(.60-i*.034,.38,.34+i*.078,.51+i*.079,i*.53,TAU*.82,.06,i%3===0?'clay':'sand','ash',1);
      return curl(.23,.64);
    },
    'jet-driver':(s)=>{
      s.pedestal();
      s.path([[0,.057,0],[0,.38,0],[0,.61,-.02]],.035,'steel');
      s.loft([[0,.59,-.57],[0,.72,-.28],[.014,.77,.12],[0,.69,.61]],[.048,.12,.144,.071],[.047,.09,.1,.046],['sky','steel','ice'],{n:7});
      for(const side of [-1,1])for(let j=0;j<6;j++){
        const z=-.30+j*.13,x=side*(.24+j*.09),y=.73+Math.sin(j*.4)*.09;
        s.path([[0,.74,z],[x*.55,y+.07,z-.07],[x,y,z-.21]],.033,j%3?'sky':'light');
        s.blade([x*.48,y+.002,z-.085],[x*1.02,y-.14,z-.35],.04,'ice','steel',1);
      }
      return slope(.055,1.07);
    },
    'sonic-skinner':(s)=>{
      s.pedestal();
      s.loft([[0,.044,0],[0,.14,0],[-.03,.235,0],[0,.36,0]],[.14,.23,.21,.06],[.18,.25,.20,.07],['steel','sky','cobalt'],{n:7});
      for(let j=0;j<7;j++){
        const r=.14+j*.087, h=.40-Math.abs(j-2)*.024;
        s.arc(r,h,-Math.PI*.92,Math.PI*.98,.026,0,j%2?'sky':'ice','steel',j%3===1?1:0,0,0,9);
        for(const side of [-1,1])s.fin([side*r,.087,.17],[side*r,h,.10],.034,'cobalt','steel',j%3===1?1:0);
      }
      return breathe(.037,2.13);
    },
    'frost-breath':(s)=>{
      s.pedestal();
      s.loft([[-.49,.15,-.08],[-.18,.25,-.12],[.14,.32,0],[.28,.49,.12],[.32,.67,.18]],[.09,.15,.21,.19,.08],[.08,.13,.16,.13,.05],['ice','sky','light'],{n:7});
      for(let j=0;j<19;j++){
        const q=j/18;
        s.shard([.32-.48*q+.11*Math.sin(j*2),.62+q*.30,.16+Math.cos(j)*q*.31],.034+j%5*.018,.19+j%3*.065,j%4?'ice':'light','sky',1,-.10-q*.09);
      }
      for(let j=0;j<7;j++)s.shard([-.49+j*.096,.28,0],.063,.16-j*.008,'sky','steel');
      return drift(.069,1.22,.81);
    },
    'cumulus-binder':(s)=>{
      s.pedestal();
      for(const x of [-.48,.48]){
        s.loft([[x,.04,.03],[x,.356,.02],[x*.89,.70,-.06],[x*.9,.84,-.06]],[.10,.078,.07,.17],[.10,.095,.06,.1],['steel','sky','cobalt'],{n:5});
        s.fin([x,.10,.01],[x*.44,.78,-.06],.070,'cobalt','steel');
      }
      for(let j=0;j<5;j++){
        const y=.77+j*.11, z=-.16+j*.065;
        s.section(.014,y,z,.67-j*.060,.07,.28+(j%2)*.08,j%2?'ice':'light','steel',j>=3?1:0);
        s.path([[-.47,y+.062,z+.04],[0,y+.036,z+.27],[.47,y+.018,z-.028]],.014,'sky',j>=3?1:0);
      }
      return breathe(.023,.96);
    },
    'gale-lord':(s)=>{
      s.pedestal();
      s.core(0,.038,0,.13,1.10,'sky','steel');
      for(let j=0;j<9;j++){
        const a=j*TAU/9;
        s.coil(.09,.87,.99,.51,a,TAU*.42,.075,j%3===0?'sky':'light','steel',j%2,0,0,14);
        s.coil(.15,.48,.88,.33,a,TAU*.43,.042,'ice','sky',j%2,0,0,10);
      }
      return curl(.43,.73);
    },
    'signal-siphon':(s)=>{
      s.pedestal();
      for(let j=0;j<5;j++)s.fin([-.56+j*.27,.056,-.07],[-.28+j*.15,.60,-.09],.080,'steel','ink');
      s.loft([[0,.53,0],[0,.62,0],[0,.76,-.04]],[.51,.77,.6],[.29,.45,.35],['ink','void','steel'],{n:8});
      for(let j=0;j<6;j++){
        const x=-.52+j*.21;
        s.fold([[x,.10,.26],[x+.067,.19,.23],[x+.069,.31,.18],[x+.11,.42,.20],[x+.13,.52,.07],[x+.06,.34,.13],[x-.011,.21,.24]],j%2?'ice':'sky','steel',.021,1,[.15,0,1]);
      }
      return breathe(.016,2.92);
    },
    'wind-shear':(s)=>{
      s.pedestal();
      for(let j=0;j<4;j++){
        const z=(j-1.5)*.172,h=.155+j*.069,p=[[-.68,h+.01,z],[-.3,h+.085,z-.03],[.02,h,z],[.31,h-.033,z+.055],[.59,h+.105,z+.04]];
        s.loft(p,[.073,.103,.081,.064,.099],[.050,.068,.059,.051,.084],['sky','light','steel'],{n:7,cap:false,l:j%2});
        s.path(p.map(([x,y,z])=>[x,y+.052,z+.03]),.018,'ice',j%2);
      }
      return slope(.063,3.19);
    },
    'shadow-carver':(s)=>{
      s.pedestal();
      const p=[[-.19,.055,.02],[-.35,.29,0],[-.35,.68,-.01],[-.13,1.12,.03],[.14,1.18,-.01],[.35,.95,0],[.31,.62,.02],[.16,.44,.03],[.22,.18,.087],[.064,.065,.08]];
      s.fold(p,'ink','violet',.16,0,[0,0,1]);
      s.path([...p.slice(0,6).map(([x,y,z])=>[x-.014,y,z+.024]),[.36,.92,.025]],.019,'lilac',1);
      s.fin([.36,.86,.02],[.54,.92,-.05],.102,'violet','ink');
      s.fin([-.32,.456,0],[-.55,.47,-.1],.064,'violet','ink');
      return curl(.162,.71);
    },
    'echo-eater':(s)=>{
      s.pedestal();
      s.loft([[0,.34,-.37],[0,.41,-.21],[0,.49,.035],[0,.42,.31]],[.21,.37,.33,.25],[.21,.27,.32,.18],['violet','ink','void'],{n:10,cap:false});
      for(let j=0;j<6;j++){
        const z=.37+j*.083, r=.235+j*.049;
        s.loft([[0,.42,z],[0,.44,z-.037]],[r,r-.012],[r*.63,r*.65],['lilac','violet'],{n:12,cap:false,l:j%2});
      }
      s.fin([0,.046,0],[0,.43,.01],.105,'ink','violet');
      return breathe(.029,.85);
    },
    'veil-stealer':(s)=>{
      s.pedestal();
      for(let j=0;j<3;j++){
        const z=-.11+j*.137;
        s.fold([[-.35,.069,z],[.21,.10,z],[.42,.33,z],[.31,.63,z],[.51,.98,z],[.29,1.21,z],[-.02,.89,z],[-.094,.53,z],[-.39,.37,z]],j===2?'ink':'void','violet',.067,0,[0,0,1]);
      }
      for(let j=0;j<13;j++){
        const x=-.19-j*.035,y=.98+Math.sin(j*1.1)*.20,z=.2+Math.sin(j*.4)*.07;
        s.section(x,y,z,.026+(j%4)*.016,.032,.035,j%3===0?'lilac':'violet','ink',1);
      }
      return drift(.07,.94,1.07);
    },
    'fear-monolith':(s)=>{
      s.pedestal();
      s.loft([[0,.04,0],[-.034,.16,0],[.085,.68,.02],[.01,1.2,.005],[-.11,1.38,-.04]],[.28,.25,.23,.17,.063],[.35,.24,.24,.18,.06],['ink','void','violet'],{n:4,twist:.016});
      for(let j=0;j<4;j++){
        const shift=j*.035, z=.22+j*.062;
        s.fold([[-.45+shift,.075,z],[-.24+shift,.083,z-.04],[.08+shift,.072,z+.017],[.29+shift,.098,z+.086],[.06+shift,.069,z+.184],[-.43+shift,.061,z+.091]],j%2?'ink':'violet','ink',.018,1);
      }
      return curl(.114,.67);
    },
    'chroma-drain':(s)=>{
      s.pedestal();
      for(let j=0;j<10;j++){
        const x=(j-4.5)*.131,h=.34+.46*Math.sin(j*Math.PI/9);
        s.loft([[x,.05,.18],[x-.032,.29,.08],[x-.10,h,-.19],[x-.114,h+.096,-.30]],[.082,.087,.079,.018],[.094,.085,.095,.034],[
          j<=4?['ochre','cream','mauve','jade','sky'][j]:'grey',j<=4?'cream':'violet','ink'],{n:5,l:j===4||j===5?1:0});
      }
      s.section(-.14,.058,.10,.69,.034,.35,'violet','ink');
      return slope(.089,.71);
    },
    'void-glass':(s)=>{
      s.pedestal();
      s.loft([[0,.052,0],[0,.125,0],[0,.18,-.03]],[.69,.85,.81],[.4,.56,.50],['ink','void','violet'],{n:8,wave:.01});
      for(let j=0;j<8;j++){
        const xy=point(.58,j*TAU/8,.191);xy[2]*=.63;
        s.blade([xy[0]*.34,xy[1],xy[2]*.29],xy,.028,j%3?'void':'lilac','ink',1);
      }
      s.fin([-.08,.20,0],[.44,.29,.15],.051,'violet','ink');
      return curl(.20,1.04);
    },
    'null-specter':(s)=>{
      s.pedestal();
      for(let j=0;j<7;j++){
        const x=(j-3)*.19,y=.19+.13*(1-Math.abs(j-3)/4),a=[x-.17,.06,.09],b=[x-.055,y,-.04],c=[x+.21,y+.11,-.12];
        s.blade(a,c,.067,j%2?'violet':'ink','void',j%2,[.03,.5,1]);
        s.path([a,b,c],.016,j%2?'lilac':'mauve',j%2);
      }
      for(let j=0;j<31;j++){
        const x=(j-15)*.036,z=Math.sin(j*1.8)*.29;
        s.shard([x,.058,z],.017+j%3*.006,.04+(j%4)*.028,'violet','ink',1,.018);
      }
      return breathe(.024,3.58);
    },
  };
  function build(spec,variant){
    const recipe=recipes[spec.id];
    if(!recipe)throw Error('Missing formal Drakken sculpture '+spec.id);
    const sheet=createSheet(),motion=recipe(sheet,variant);
    const {group,sub,batches}=sheet.mesh();
    group.name='F06 formal specimen · '+spec.name+(variant?' ('+variant+')':'');
    group.updateMatrixWorld(true);
    const bounds={min:new Vector3(Infinity,Infinity,Infinity),max:new Vector3(-Infinity,-Infinity,-Infinity)};
    for(const mesh of batches)if(mesh){
      bounds.min.min(mesh.geometry.boundingBox.min);bounds.max.max(mesh.geometry.boundingBox.max);
    }
    group.userData.formalId=spec.id;
    const size=new Vector3().subVectors(bounds.max,bounds.min);
    const center=new Vector3().addVectors(bounds.max,bounds.min).multiplyScalar(.5);
    // All clearances use actual stock bounds. Never distort specimen proportions.
    group.scale.setScalar(Math.min(1.18,1.24/Math.hypot(size.x,size.z),.98/size.y));
    const show=new Group();
    show.name='F06 bound formal study mount';show.add(group);
    // The existing spindle anchor is measured against the modeled contact plane.
    group.position.set(-center.x*group.scale.x,-bounds.min.y*group.scale.y,-center.z*group.scale.z);
    const triangles=batches.reduce((acc,m)=>acc+(m?.geometry.getAttribute('position').count??0)/3,0);
    return {
      mount:show,model:group,triangles,presentationScale:group.scale.x,bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()},
      step(t,reduced){motion(sub,reduced?0:t);},
      dispose(){show.removeFromParent();for(const m of batches)if(m){m.geometry.dispose();m.material.dispose();}},
    };
  }
  return {ids:Object.keys(recipes),build};
}
