export interface ChmodState {
  owner: { r: boolean; w: boolean; x: boolean };
  group: { r: boolean; w: boolean; x: boolean };
  public: { r: boolean; w: boolean; x: boolean };
  special: { setuid: boolean; setgid: boolean; sticky: boolean };
}

function triadToNum(t: { r: boolean; w: boolean; x: boolean }): number {
  return (t.r ? 4 : 0) + (t.w ? 2 : 0) + (t.x ? 1 : 0);
}

function numToTriad(n: number): { r: boolean; w: boolean; x: boolean } {
  return { r: (n & 4) !== 0, w: (n & 2) !== 0, x: (n & 1) !== 0 };
}

export function chmodToStrings(state: ChmodState) {
  const s = (state.special.setuid ? 4 : 0) + (state.special.setgid ? 2 : 0) + (state.special.sticky ? 1 : 0);
  const o = triadToNum(state.owner);
  const g = triadToNum(state.group);
  const p = triadToNum(state.public);

  const octal3 = `${o}${g}${p}`;
  const octal4 = s > 0 ? `${s}${octal3}` : octal3;

  const symOwner = `${state.owner.r ? "r" : "-"}${state.owner.w ? "w" : "-"}${state.special.setuid ? (state.owner.x ? "s" : "S") : state.owner.x ? "x" : "-"}`;
  const symGroup = `${state.group.r ? "r" : "-"}${state.group.w ? "w" : "-"}${state.special.setgid ? (state.group.x ? "s" : "S") : state.group.x ? "x" : "-"}`;
  const symPub = `${state.public.r ? "r" : "-"}${state.public.w ? "w" : "-"}${state.special.sticky ? (state.public.x ? "t" : "T") : state.public.x ? "x" : "-"}`;
  const symbolic = `-${symOwner}${symGroup}${symPub}`;

  return { octal3, octal4, symbolic, command: `chmod ${octal4} file.sh` };
}

export function parseOctalChmod(octal: string): ChmodState | null {
  const clean = octal.trim();
  if (!/^[0-7]{3,4}$/.test(clean)) return null;
  const padded = clean.length === 3 ? `0${clean}` : clean;
  const s = Number(padded[0]);
  return {
    special: { setuid: (s & 4) !== 0, setgid: (s & 2) !== 0, sticky: (s & 1) !== 0 },
    owner: numToTriad(Number(padded[1])),
    group: numToTriad(Number(padded[2])),
    public: numToTriad(Number(padded[3])),
  };
}
