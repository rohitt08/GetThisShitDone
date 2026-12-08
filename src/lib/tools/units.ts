export type UnitCategory =
  | "length"
  | "mass"
  | "temperature"
  | "speed"
  | "area"
  | "volume"
  | "data";

export interface UnitDef {
  id: string;
  label: string;
  factorToBase: number;
}

export const UNIT_GROUPS: Record<UnitCategory, { label: string; units: readonly UnitDef[] }> = {
  length: {
    label: "Length",
    units: [
      { id: "m", label: "Meters (m)", factorToBase: 1 },
      { id: "km", label: "Kilometers (km)", factorToBase: 1000 },
      { id: "cm", label: "Centimeters (cm)", factorToBase: 0.01 },
      { id: "mm", label: "Millimeters (mm)", factorToBase: 0.001 },
      { id: "mi", label: "Miles (mi)", factorToBase: 1609.344 },
      { id: "yd", label: "Yards (yd)", factorToBase: 0.9144 },
      { id: "ft", label: "Feet (ft)", factorToBase: 0.3048 },
      { id: "in", label: "Inches (in)", factorToBase: 0.0254 },
    ],
  },
  mass: {
    label: "Weight / Mass",
    units: [
      { id: "kg", label: "Kilograms (kg)", factorToBase: 1 },
      { id: "g", label: "Grams (g)", factorToBase: 0.001 },
      { id: "mg", label: "Milligrams (mg)", factorToBase: 1e-6 },
      { id: "t", label: "Metric Tons (t)", factorToBase: 1000 },
      { id: "lb", label: "Pounds (lb)", factorToBase: 0.45359237 },
      { id: "oz", label: "Ounces (oz)", factorToBase: 0.028349523125 },
    ],
  },
  temperature: {
    label: "Temperature",
    units: [
      { id: "C", label: "Celsius (°C)", factorToBase: 1 },
      { id: "F", label: "Fahrenheit (°F)", factorToBase: 1 },
      { id: "K", label: "Kelvin (K)", factorToBase: 1 },
    ],
  },
  speed: {
    label: "Speed",
    units: [
      { id: "mps", label: "m/s", factorToBase: 1 },
      { id: "kph", label: "km/h", factorToBase: 1 / 3.6 },
      { id: "mph", label: "mph", factorToBase: 0.44704 },
      { id: "kn", label: "Knots (kn)", factorToBase: 0.514444 },
    ],
  },
  area: {
    label: "Area",
    units: [
      { id: "m2", label: "Square Meters (m²)", factorToBase: 1 },
      { id: "km2", label: "Square Km (km²)", factorToBase: 1e6 },
      { id: "sqft", label: "Square Feet (sq ft)", factorToBase: 0.09290304 },
      { id: "acre", label: "Acres", factorToBase: 4046.8564224 },
      { id: "ha", label: "Hectares (ha)", factorToBase: 10000 },
    ],
  },
  volume: {
    label: "Volume",
    units: [
      { id: "L", label: "Liters (L)", factorToBase: 1 },
      { id: "mL", label: "Milliliters (mL)", factorToBase: 0.001 },
      { id: "m3", label: "Cubic Meters (m³)", factorToBase: 1000 },
      { id: "gal", label: "US Gallons (gal)", factorToBase: 3.785411784 },
      { id: "floz", label: "US Fluid Oz", factorToBase: 0.02957352956 },
    ],
  },
  data: {
    label: "Digital Data / Bytes",
    units: [
      { id: "B", label: "Bytes (B)", factorToBase: 1 },
      { id: "KB", label: "Kilobytes (KB 10³)", factorToBase: 1000 },
      { id: "MB", label: "Megabytes (MB 10⁶)", factorToBase: 1e6 },
      { id: "GB", label: "Gigabytes (GB 10⁹)", factorToBase: 1e9 },
      { id: "TB", label: "Terabytes (TB 10¹²)", factorToBase: 1e12 },
      { id: "KiB", label: "Kibibytes (KiB 2¹⁰)", factorToBase: 1024 },
      { id: "MiB", label: "Mebibytes (MiB 2²⁰)", factorToBase: 1048576 },
      { id: "GiB", label: "Gibibytes (GiB 2³⁰)", factorToBase: 1073741824 },
    ],
  },
};

export function convertUnitValue(
  category: UnitCategory,
  fromId: string,
  value: number
): Array<{ id: string; label: string; value: number }> {
  if (category === "temperature") {
    const celsius =
      fromId === "F" ? ((value - 32) * 5) / 9 : fromId === "K" ? value - 273.15 : value;
    return [
      { id: "C", label: "Celsius (°C)", value: celsius },
      { id: "F", label: "Fahrenheit (°F)", value: (celsius * 9) / 5 + 32 },
      { id: "K", label: "Kelvin (K)", value: celsius + 273.15 },
    ];
  }
  const list = UNIT_GROUPS[category].units;
  const fromDef = list.find((u) => u.id === fromId) ?? list[0]!;
  const baseVal = value * fromDef.factorToBase;
  return list.map((u) => ({
    id: u.id,
    label: u.label,
    value: baseVal / u.factorToBase,
  }));
}
