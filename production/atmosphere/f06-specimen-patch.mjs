import {readFileSync} from 'node:fs';
import {createF06Geometry} from './f06-specimen-geometry.mjs';
import {createF06Index} from './f06-specimen-index.mjs';

export function patchF06Specimens(patch){
  const roster=JSON.parse(readFileSync(new URL('./f06-formal-roster.json',import.meta.url),'utf8')).map(({id,name,domain,silhouette})=>({id,name,domain,silhouette}));
  const anchor='const palBGProof=new URLSearchParams(window.location.search).has("background-proof");';
  patch(anchor,anchor+`
const palFormalIndex=(() => {
  const T={Group:x,Mesh:W,Geometry:MP,Attribute:UD,Standard:aA,Color:RA,Vector3:G};
  return (${createF06Index.toString()})((${createF06Geometry.toString()})(T),${JSON.stringify(roster)},G);
})();
`);
  const seat='Y.name="F06 independently revolving sourced specimen",z.add(Y);';
  patch(seat,seat+`const formalCard=new x;
formalCard.name="F06 mounted formal specimen index paper tab";
formalCard.position.set(.38,.222,1.64);
C.add(formalCard);
Hi(formalCard,1.16,.25,true)("SPECIMEN INDEX");
const formal=palFormalIndex.bind(z,Y,formalCard);formal.setInFolio(true);`);
  const update='let sP=l.update(zA.era,wA,PA);Object.assign(g.root.userData,{era:rA,ledgerEra:rA,specimenId:d,';
  patch(',Z(d+"  "+Ii[d].name.toUpperCase());let uA',';let uA');
  patch(update,'const formalStudy=formal.step(wA,PA,Z);if(!formalStudy)Z(d+"  "+Ii[d].name.toUpperCase());'+update+'formalStudy,');
  const projection='crossingDispatch:t,terrainGust:d,specimenAtlas:n})';
  patch(projection,'crossingDispatch:t,terrainGust:d,specimenAtlas:n,formalStudy:C.root.userData.formalStudy??null})');
  const dispose='specimenPerformance:pA,specimenAtlas:AA,...sP})},dispose(){t&&XB(t),Q.dispose(),w.length=0}';
  patch(dispose,'specimenPerformance:pA,specimenAtlas:AA,...sP})},dispose(){formal.dispose();t&&XB(t),Q.dispose(),w.length=0}');
}
