import { guests } from '../flow/hallWalk.js';

const clamp = (n) => Math.min(1, Math.max(0, n));
const pulse = (p) => (p === 1 ? 0 : Math.sin(Math.PI * p));

// All times are room-local, paused by the same covers as Hall movement.
// Assign every pose on every frame so leaving, replaying or switching to
// Reduce Motion never strands a guest mid-bite.
export function teaParty(art, progress, serving, still) {
  const { friends, pot, stream, bell, stand, cupcake, stars } = art;
  const party = progress('bell', 3.8);
  const dance = still ? 0 : pulse(party);
  stars.visible = party < 1;
  stars.rotation.y = still ? 0 : party * 2.5;
  stars.position.y = still ? 1.5 : 1 + dance * 1.8;
  bell.rotation.z = 0.57 * dance * Math.sin(43 * party);
  const spin = progress('stand', 1.9);
  stand.rotation.y = still ? 0 : pulse(spin) ** 2 * Math.PI + dance * 2;
  stand.scale.setScalar(still && spin < 1 ? 1.14 : 1);

  const pour = progress('pot', 1.85);
  const lift = still ? Number(pour < 1) : Math.min(1, pulse(pour) * 1.26);
  pot.rotation.z = -0.84 * lift;
  pot.position.y = 1.51 + 1.46 * lift;
  stream.visible = lift === 1;

  const serve = progress('cupcake', 2.55);
  const guest = guests[serving];
  const reach = still ? Number(serve < 1) : clamp(serve * 3.6);
  const chewing = clamp((serve - 0.3) / 0.56);
  const bites = serving === 0 ? 6 : 2;
  const eaten = serving === 2 || still ? 0 : Math.floor(chewing * bites) / bites;
  const scale = serving === 2 ? 2.03 : 1;
  const refill = !still && serve > 0.86 ? clamp((serve - 0.86) / 0.14) : 0;
  const onPlate = serve === 1 || refill > 0;
  cupcake.position.set(1.94, 1.58, 0.35);
  cupcake.scale.setScalar(onPlate ? refill || 1 : (1 - eaten) * (1 + reach * (scale - 1)));
  if (!onPlate) {
    cupcake.position.x += reach * (guest.x - 1.94);
    cupcake.position.z += reach * (guest.z + 1.4 - 0.35);
    cupcake.position.y += reach * (serving === 2 ? 0.22 : 0.83) + (still ? 0 : 0.68 * pulse(reach));
  }
  friends.forEach(({ doll, face, lobes, mug, size }, i) => {
    const { id, x, z } = guests[i];
    const tap = progress(id, 1.6);
    const sip = still ? 0 : pulse(tap);
    const bite = i === serving && !still ? Math.abs(Math.sin(Math.PI * bites * chewing)) : 0;
    const jump = dance * Math.abs(Math.sin(24 * party + i));
    doll.position.y = 0.97 + jump * 0.67 + (i === 1 ? sip * Math.abs(Math.sin(14 * tap)) * 0.24 : 0);
    doll.rotation.z = dance * 0.17 * Math.sin(24 * party + i);
    doll.scale.setScalar(size);
    face.rotation.x = -0.38 + bite * (i === 1 ? 0.73 : 0.25) - 0.16 * sip;
    face.position.y = 1.93 - bite * (i === 1 ? 0.44 : 0.08);
    lobes.rotation.z = 0.42 * sip * Math.sin(18 * tap);
    mug.position.set(x, 1.55 + sip * (size * 1.72 - 0.68), z + 1.56 - sip * 0.38);
    mug.rotation.x = -0.7 * sip;
    mug.visible = i !== serving || onPlate;
    // A single still pose gives muted, motion-sensitive players feedback.
    mug.scale.setScalar(still && tap < 1 ? 1.36 : 1);
  });
}
