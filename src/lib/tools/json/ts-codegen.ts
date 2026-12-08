function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function toPascalCase(raw: string): string {
  const words = raw
    .replace(/[^A-Za-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "Item";
  const joined = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
  return /^[0-9]/.test(joined) ? `T${joined}` : joined;
}

function formatPropertyKey(key: string): string {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
}

interface CodegenState {
  declarations: string[];
  usedNames: Set<string>;
  indentUnit: string;
}

function uniqueName(state: CodegenState, base: string): string {
  const candidate = toPascalCase(base);
  if (!state.usedNames.has(candidate)) {
    state.usedNames.add(candidate);
    return candidate;
  }
  let suffix = 2;
  while (state.usedNames.has(`${candidate}${suffix}`)) {
    suffix += 1;
  }
  const finalName = `${candidate}${suffix}`;
  state.usedNames.add(finalName);
  return finalName;
}

function inferTsType(value: unknown, hintName: string, state: CodegenState): string {
  if (value === null) return "null";
  if (typeof value === "string") return "string";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";

  if (Array.isArray(value)) {
    if (value.length === 0) return "unknown[]";
    const elementTypes = new Set<string>();
    const objectItems: Record<string, unknown>[] = [];

    for (const item of value) {
      if (isPlainObject(item)) {
        objectItems.push(item);
      } else {
        elementTypes.add(inferTsType(item, `${hintName}Item`, state));
      }
    }

    if (objectItems.length > 0) {
      const mergedType = emitMergedObjectInterface(objectItems, `${hintName}Item`, state);
      elementTypes.add(mergedType);
    }

    const list = Array.from(elementTypes);
    if (list.length === 1) return `${list[0]}[]`;
    return `(${list.join(" | ")})[]`;
  }

  if (isPlainObject(value)) {
    return emitMergedObjectInterface([value], hintName, state);
  }

  return "unknown";
}

function emitMergedObjectInterface(
  objects: Record<string, unknown>[],
  hintName: string,
  state: CodegenState
): string {
  const interfaceName = uniqueName(state, hintName);
  const keyValues = new Map<string, unknown[]>();
  const keyPresence = new Map<string, number>();

  for (const obj of objects) {
    for (const [k, v] of Object.entries(obj)) {
      const arr = keyValues.get(k) ?? [];
      arr.push(v);
      keyValues.set(k, arr);
      keyPresence.set(k, (keyPresence.get(k) ?? 0) + 1);
    }
  }

  const lines: string[] = [];
  for (const [key, values] of keyValues.entries()) {
    const optional = (keyPresence.get(key) ?? 0) < objects.length;
    const typeSet = new Set<string>();
    const nestedObjects: Record<string, unknown>[] = [];

    for (const val of values) {
      if (isPlainObject(val)) {
        nestedObjects.push(val);
      } else {
        typeSet.add(inferTsType(val, `${interfaceName}${toPascalCase(key)}`, state));
      }
    }

    if (nestedObjects.length > 0) {
      typeSet.add(
        emitMergedObjectInterface(nestedObjects, `${interfaceName}${toPascalCase(key)}`, state)
      );
    }

    const propType = Array.from(typeSet).join(" | ") || "unknown";
    lines.push(`${state.indentUnit}${formatPropertyKey(key)}${optional ? "?" : ""}: ${propType};`);
  }

  const decl =
    lines.length === 0
      ? `export interface ${interfaceName} {\n${state.indentUnit}[key: string]: unknown;\n}`
      : `export interface ${interfaceName} {\n${lines.join("\n")}\n}`;

  state.declarations.push(decl);
  return interfaceName;
}

export function jsonToTypeScript(
  value: unknown,
  options: { rootName?: string; indent?: 2 | 4 } = {}
): string {
  const rootName = options.rootName?.trim() || "Root";
  const indentUnit = " ".repeat(options.indent ?? 2);
  const state: CodegenState = {
    declarations: [],
    usedNames: new Set<string>(),
    indentUnit,
  };

  if (isPlainObject(value)) {
    emitMergedObjectInterface([value], rootName, state);
  } else {
    const resolved = inferTsType(value, rootName, state);
    const safeAlias = uniqueName(state, rootName);
    state.declarations.push(`export type ${safeAlias} = ${resolved};`);
  }

  return state.declarations.slice().reverse().join("\n\n");
}
