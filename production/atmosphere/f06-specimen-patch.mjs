import {readFileSync} from 'node:fs';
import {createF06Geometry} from './f06-specimen-geometry.mjs';
import {createF06Index} from './f06-specimen-index.mjs';
import {createF06Corrals} from './f06-specimen-corrals.mjs';

export function patchF06Specimens(patch){
  const roster=JSON.parse(readFileSync(new URL('./f06-formal-roster.json',import.meta.url),'utf8')).map(({id,name,domain,silhouette})=>({id,name,domain,silhouette}));
  const anchor='const palBGProof=new URLSearchParams(window.location.search).has("background-proof");';
  patch(anchor,anchor+`
const palFormalStockT={Group:x,Mesh:W,Geometry:MP,Attribute:UD,Standard:aA,Color:RA,Vector3:G,Raycaster:bQ.constructor};
const palFormalRoster=${JSON.stringify(roster)};
const palFormalGeometry=(${createF06Geometry.toString()})(palFormalStockT);
const palFormalCorrals=(${createF06Corrals.toString()})(palFormalStockT,palFormalGeometry,palFormalRoster);
const palFormalIndex=(${createF06Index.toString()})(palFormalGeometry,palFormalRoster,G,palFormalCorrals);
`);
  const seat='Y.name="F06 independently revolving sourced specimen",z.add(Y);';
  patch(seat,seat+`const formalCard=new x;
formalCard.name="F06 mounted formal specimen index paper tab";
formalCard.position.set(.38,.222,1.64);
C.add(formalCard);
Hi(formalCard,1.16,.25,true)("SPECIMEN INDEX");
const formal=palFormalIndex.bind(z,Y,formalCard,C,Hi);formal.setInFolio(true);`);
  const update='let sP=l.update(zA.era,wA,PA);Object.assign(g.root.userData,{era:rA,ledgerEra:rA,specimenId:d,';
  patch(',Z(d+"  "+Ii[d].name.toUpperCase());let uA',';let uA');
  patch(update,'const formalStudy=formal.step(wA,PA,Z);if(!formalStudy)Z(d+"  "+Ii[d].name.toUpperCase());'+update+'formalStudy,formalCorrals:formal.corrals.summary,');
  const projection='crossingDispatch:t,terrainGust:d,specimenAtlas:n})';
  patch(projection,'crossingDispatch:t,terrainGust:d,specimenAtlas:n,formalStudy:C.root.userData.formalStudy??null,formalCorrals:C.root.userData.formalCorrals??null})');
  const pose='D.set(-.28*j,8.32*j,7.85*j),w.set(0,.41,-.1)';
  patch(pose,'D.set(-.28*j,8.32*j,7.85*j),w.set(0,.80,-.45)');
  const dispose='specimenPerformance:pA,specimenAtlas:AA,...sP})},dispose(){t&&XB(t),Q.dispose(),w.length=0}';
  patch(dispose,'specimenPerformance:pA,specimenAtlas:AA,...sP})},dispose(){formal.dispose();t&&XB(t),Q.dispose(),w.length=0}');
}
