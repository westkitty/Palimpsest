// Reading notes for the Living Folios teaching model, not new testimony.
export const f05IndividualRecord = [
  ['Before the Ring', 'Fallenstar Prime was a place people lived. The surviving account describes a population, but this plate supplies no names or individual testimony.'],
  ['I · Taken from the world', 'The record says ninety percent of the population was forced into bioforges. The first bay shows where the diagram turns people and their world into an input.'],
  ['II · Gorevault (044)', 'The conversion bay combines what was taken with material drawn from the oceans and biosphere. Gorevault is shown at the work it performs, not as a stand-in for the people it consumes.'],
  ['III · Ringthroat (029)', 'Ringthroat shapes and extrudes the prepared material toward orbit. The finished crimson band is solid glass and iron, not light.'],
  ['IV · What the Ring leaves out', 'The closed band makes conquest visible from the ground. It does not tell you who lived there. The Drakken inscription names what the conquerors wanted their survivors to see; it is not a witness account.'],
];

export function updateF05IndividualRecord(index, phase, entries) {
  const note=document.querySelector('#f05-individual-record');
  if(!note)return;
  note.hidden=index!==4;
  if(note.hidden)return;
  const stage=({intake:1,drawdown:2,extrusion:3,dispatch:4,binding:4,bound:4})[phase]??0;
  if(note.dataset.stage===String(stage))return;
  note.dataset.stage=String(stage);
  note.querySelector('summary').textContent=entries[stage][0];
  note.querySelector('p').textContent=entries[stage][1];
}

export function f05SpecimenGesture(slot, domain, stage, phase, reduced) {
  // A demonstration score, not a historical assignment of all 35 strains.
  // The common pulse stays audible visually; each model takes it differently.
  if(reduced)return {yaw:0,scale:1,roll:0,localTime:0};
  const beat=2*Math.PI*phase;
  const pulse=Math.sin(beat);
  const local=Math.sin(beat-slot*.13-domain*.075);
  const focus=stage>0&&slot%4===stage-1?1:.42;
  const yaw=[.18,-.12,.05,.14,-.19,.08,-.07][slot];
  const fold=[.105,.075,.025,.082,.035,.054,.014][slot];
  const roll=[.02,.008,-.043,.016,.035,-.023,.054][slot];
  return {
    yaw:.095*pulse+yaw*local*focus,
    scale:1+fold*local*focus,
    roll:roll*local*focus,
    localTime: (phase+.13*slot+.07*domain)*1.8,
  };
}
