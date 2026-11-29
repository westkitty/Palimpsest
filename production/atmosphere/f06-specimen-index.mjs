// F06 formal reference study, kept distinct from the native campaign mechanism.
export function createF06Index(geometry,roster,Vector3,corralFactory) {
  const domains=[...new Set(roster.map(row=>row.domain))];
  const views={front:0,'three-quarter':.66,right:Math.PI/2,rear:Math.PI,left:-Math.PI/2};
  const inspectCorrals=new URLSearchParams(window.location.search).has('f06-corral-proof');
  const ui=document.createElement('section');
  ui.id='f06-formal-study';
  ui.hidden=true;
  ui.setAttribute('aria-label','F06 formal Drakken specimen index');
  const openTag=document.createElement('button');
  openTag.type='button';openTag.className='index-tab';openTag.textContent='Formal specimen index';
  openTag.setAttribute('aria-expanded','false');openTag.setAttribute('aria-controls','f06-formal-controls');
  const panel=document.createElement('div');
  panel.id='f06-formal-controls';panel.hidden=true;
  const strap=document.createElement('p');
  strap.textContent='F06 · Reference plates, not campaign records';
  const labels={domain:'Domain',entry:'Specimen',view:'View',form:'Earthbinder form'};
  const widgets={};
  for(const [key,label] of Object.entries(labels)){
    const row=document.createElement('label'),title=document.createElement('span'),select=document.createElement('select');
    title.textContent=label;
    select.id='f06-study-'+key;row.append(title,select);panel.append(row);
    widgets[key]={row,select};
  }
  widgets.form.row.hidden=true;
  const status=document.createElement('p');status.id='f06-study-status';status.setAttribute('aria-live','polite');
  panel.prepend(strap);panel.append(status);
  ui.append(openTag,panel);document.getElementById('book-stage')?.append(ui);
  const css=document.createElement('style');
  css.textContent=`
    #f06-formal-study[hidden],#f06-formal-study [hidden]{display:none!important}
    #f06-formal-study{position:fixed;z-index:50;inset:0;font:14px/1.3 Georgia,serif;color:#3b322d;pointer-events:none}
    #f06-formal-study .index-tab{position:absolute;color:transparent;background:transparent;border:0;cursor:pointer}
    #f06-formal-study .index-tab:focus-visible{outline:2px solid #f5e3bf;outline-offset:1px}
    #f06-formal-controls{position:absolute;top:12px;right:16px;width:min(247px,calc(100vw - 33px));box-sizing:border-box}
    #f06-formal-study .index-tab,#f06-formal-study select{pointer-events:auto;min-height:36px;}
    #f06-formal-study select{border:1px solid #79634b;color:#30261e;background:#f5e3bf;border-radius:3px 10px 2px 2px;font:inherit}
    #f06-formal-controls{pointer-events:auto;margin-top:5px;padding:8px 10px;background:#e0cba5;border:1px solid #b6a183;border-left:4px solid #785846;border-radius:2px;box-shadow:3px 4px 0 #261f1b80}
    #f06-formal-controls label{display:grid;grid-template-columns:79px 1fr;align-items:center;gap:3px;margin:2px 0}
    #f06-formal-controls select{min-width:0;width:100%;padding:2px 3px}
    #f06-formal-controls p{font-size:11px;margin:0 0 4px}
    #f06-formal-controls #f06-study-status{margin:5px 0 0}
    @media(max-width:640px){#f06-formal-controls{right:9px;top:9px;width:min(228px,calc(100vw - 18px))}#f06-formal-study .index-tab{min-height:40px}}
  `;
  document.head.append(css);
  let enabled=false,active=null,domain=domains[0],entry=roster[0],view='three-quarter',form='geologic';
  let api=null,disposals=0;
  function options(select, choices, selected) {
    select.replaceChildren(...choices.map(([value,label])=>{
      const option=document.createElement('option');option.value=value;option.textContent=label;return option;
    }));select.value=selected;
  }
  const refresh=()=>{
    const list=roster.filter(row=>row.domain===domain);
    options(widgets.entry.select,list.map(row=>[row.id,row.name]),entry.id);
    widgets.form.row.hidden=entry.id!=='earthbinder';
    status.textContent=entry.name+' · '+entry.silhouette;
  };
  options(widgets.domain.select,domains.map(d=>[d,d]),domain);
  options(widgets.view.select,[['front','Front'],['three-quarter','Three-quarter'],['right','Right'],['rear','Rear'],['left','Left']],view);
  options(widgets.form.select,[['geologic','Geologic'],['volcanic','Volcanic']],form);
  refresh();
  widgets.domain.select.addEventListener('change',e=>{domain=e.target.value;entry=roster.find(row=>row.domain===domain);refresh();});
  widgets.entry.select.addEventListener('change',e=>{entry=roster.find(row=>row.id===e.target.value)??entry;refresh();});
  widgets.view.select.addEventListener('change',e=>{view=e.target.value;});
  widgets.form.select.addEventListener('change',e=>{form=e.target.value;});
  // Native global key handlers must never turn a page or advance B while a
  // reader is operating the reference controls.
  ui.addEventListener('keydown',e=>{if(e.key==='Escape'){toggle(false);openTag.focus();}e.stopPropagation();});
  function toggle(value){
    enabled=value&&Boolean(api);panel.hidden=!enabled;openTag.setAttribute('aria-expanded',String(enabled));
    if(!enabled)api?.clear();
  }
  openTag.addEventListener('click',()=>{toggle(!enabled);if(enabled)widgets.domain.select.focus();});
  function bind(seat,campaign,tag,book,print){
    const corrals=corralFactory.mount(book,print);
    let local=null,age=0;
    const clear=()=>{
      if(local){local.rig.dispose();local=null;disposals++;}
      campaign.visible=true;
      seat.userData.formalSpecimen=null;
    };
    const stage={
      clear,tag,corrals,
      setInFolio(value){
        if(value){api=stage;openTag.disabled=false;}
        else if(api===stage){toggle(false);api=null;}
      },
      step(dt,reduced,print){
        if(!enabled||api!==stage){if(local)clear();return null;}
        const variant=entry.id==='earthbinder'?form:undefined,key=entry.id+'|'+(variant??'');
        if(!local||local.key!==key){
          clear();
          const rig=geometry.build(entry,variant);seat.add(rig.mount);
          local={key,rig};age=0;
        }
        const {rig}=local;
        campaign.visible=false;
        const yaw=views[view];
        rig.mount.rotation.y=yaw;
        age+=Math.max(0,Math.min(.12,dt));rig.step(age,reduced);
        print(entry.domain.toUpperCase()+'  '+entry.name.toUpperCase());
        const proof={id:entry.id,form:variant??null,count:roster.length,domain:entry.domain,view,
          triangles:rig.triangles,scale:rig.presentationScale,bounds:rig.bounds,contactY:0,disposals};
        seat.userData.formalSpecimen=proof;
        return proof;
      },
      dispose(){
        clear();corrals.dispose();
        tag.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
        tag.removeFromParent();
        if(api===stage){toggle(false);api=null;}
      }
    };
    return stage;
  }
  const anchor=new Vector3(), left=new Vector3(), right=new Vector3();
  function route(i,open,camera,canvas){
    const inFolio=i===5&&open;
    if(!inFolio&&enabled)toggle(false);
    const hidden=!inFolio||!api;
    if(ui.hidden!==hidden)ui.hidden=hidden;
    if(openTag.disabled===Boolean(api))openTag.disabled=!api;
    if(!inFolio||!api){
      if(inspectCorrals)delete window.__palF06Corrals;
      return;
    }
    if(inspectCorrals&&!window.__palF06Corrals)window.__palF06Corrals=()=>api.corrals.audit(camera,canvas);
    const r=canvas.getBoundingClientRect();
    api.tag.updateWorldMatrix(true,false);
    api.tag.getWorldPosition(anchor).project(camera);
    api.tag.localToWorld(left.set(-.58,0,0)).project(camera);
    api.tag.localToWorld(right.set(.58,0,0)).project(camera);
    const tx=r.x+(anchor.x*.5+.5)*r.width, ty=r.y+(.5-anchor.y*.5)*r.height;
    const w=Math.max(68,Math.min(183,Math.hypot((right.x-left.x)*r.width,(right.y-left.y)*r.height)*.52));
    const intersects=anchor.z>-1&&anchor.z<1&&tx>=0&&tx<=innerWidth&&ty>=0&&ty<=innerHeight;
    if(openTag.hidden===intersects)openTag.hidden=!intersects;
    if(!intersects){if(enabled)toggle(false);return;}
    const placement=[Math.round(tx-w/2)+'px',Math.round(ty-20)+'px',Math.round(w)+'px'];
    if(openTag.style.left!==placement[0])openTag.style.left=placement[0];
    if(openTag.style.top!==placement[1])openTag.style.top=placement[1];
    if(openTag.style.width!==placement[2])openTag.style.width=placement[2];
  }
  return {bind,route};
}
