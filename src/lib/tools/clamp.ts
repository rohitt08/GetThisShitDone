export interface ClampInput {
  minValPx: number;
  maxValPx: number;
  minViewportPx: number;
  maxViewportPx: number;
  rootPx: number;
  property: string;
}

export function buildCssClamp(input: ClampInput) {
  const root = Math.max(8, input.rootPx || 16);
  const minW = input.minViewportPx;
  const maxW = Math.max(minW + 1, input.maxViewportPx);
  const slope = (input.maxValPx - input.minValPx) / (maxW - minW);
  const yAxisRem = (input.minValPx - slope * minW) / root;
  const vwPart = (slope * 100).toFixed(4);
  const remMin = (input.minValPx / root).toFixed(4);
  const remMax = (input.maxValPx / root).toFixed(4);
  const low = Math.min(Number(remMin), Number(remMax)).toFixed(4);
  const high = Math.max(Number(remMin), Number(remMax)).toFixed(4);
  const sign = yAxisRem < 0 ? "-" : "+";
  const absY = Math.abs(yAxisRem).toFixed(4);
  const preferred = `${absY}rem ${sign} ${vwPart}vw`;
  const clampExpr = `clamp(${low}rem, ${preferred}, ${high}rem)`;
  const cssDecl = `${input.property || "font-size"}: ${clampExpr};`;
  return { clampExpr, cssDecl, slopeVw: vwPart, interceptRem: yAxisRem.toFixed(4) };
}
