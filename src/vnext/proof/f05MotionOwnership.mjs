// Three's PropertyMixer skips unchanged key values. Its last scene write is
// not a reliable base for procedural overlays on a held authored detent.
export function collectF05AuthoredPose(clips) {
  const map = new Map();
  for (const clip of clips) {
    if (!/^[AB]/.test(clip.name)) continue;
    for (const track of clip.tracks) {
      if (/\.(quaternion|position)$/.test(track.name)) map.set(track.name, track.createInterpolant());
    }
  }
  return map;
}

export function sampleF05AuthoredPose(map, node, property, frame, fps) {
  const interpolant = map.get(node.name + '.' + property);
  if (!interpolant) throw new Error('Missing F05 authored transform: ' + node.name + '.' + property);
  node[property].fromArray(interpolant.evaluate((frame - 1) / fps));
}
