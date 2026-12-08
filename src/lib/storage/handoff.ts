export interface ToolHandoffPayload {
  files?: File[];
  text?: string;
  source?: string;
}

const handoffMap = new Map<string, ToolHandoffPayload>();

export function setHandoff(toolId: string, payload: ToolHandoffPayload): void {
  handoffMap.set(toolId, payload);
}

export function peekHandoff(toolId: string): ToolHandoffPayload | undefined {
  return handoffMap.get(toolId);
}

export function clearHandoff(toolId?: string): void {
  if (toolId === undefined) {
    handoffMap.clear();
    return;
  }
  handoffMap.delete(toolId);
}
