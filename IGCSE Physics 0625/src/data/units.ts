import type { UnitCategoryId } from '../types/syllabus';

export interface UnitDefinition {
  id: string;
  label: string;
  toSI: (value: number) => number;
  fromSI: (value: number) => number;
}

export interface UnitCategory {
  id: UnitCategoryId;
  name: string;
  siUnit: string;
  units: UnitDefinition[];
}

const linear = (id: string, label: string, factor: number): UnitDefinition => ({
  id,
  label,
  toSI: (v) => v * factor,
  fromSI: (v) => v / factor,
});

export const UNIT_CATEGORIES: Record<UnitCategoryId, UnitCategory> = {
  length: {
    id: 'length',
    name: 'Length / Distance / Wavelength',
    siUnit: 'm',
    units: [
      linear('m', 'm', 1),
      linear('km', 'km', 1000),
      linear('cm', 'cm', 0.01),
      linear('mm', 'mm', 0.001),
      linear('um', 'µm', 1e-6),
      linear('nm', 'nm', 1e-9),
      linear('mi', 'mi', 1609.344),
    ],
  },
  time: {
    id: 'time',
    name: 'Time',
    siUnit: 's',
    units: [
      linear('s', 's', 1),
      linear('ms', 'ms', 0.001),
      linear('min', 'min', 60),
      linear('h', 'h', 3600),
    ],
  },
  mass: {
    id: 'mass',
    name: 'Mass',
    siUnit: 'kg',
    units: [
      linear('kg', 'kg', 1),
      linear('g', 'g', 0.001),
      linear('mg', 'mg', 1e-6),
      linear('t', 'tonne', 1000),
    ],
  },
  speed: {
    id: 'speed',
    name: 'Speed / Velocity',
    siUnit: 'm/s',
    units: [
      linear('m/s', 'm/s', 1),
      linear('km/h', 'km/h', 1000 / 3600),
      linear('cm/s', 'cm/s', 0.01),
      linear('mph', 'mph', 0.44704),
    ],
  },
  acceleration: {
    id: 'acceleration',
    name: 'Acceleration',
    siUnit: 'm/s²',
    units: [
      linear('m/s²', 'm/s²', 1),
      linear('km/h/s', 'km/h/s', 1000 / 3600),
      linear('cm/s²', 'cm/s²', 0.01),
    ],
  },
  force: {
    id: 'force',
    name: 'Force / Weight',
    siUnit: 'N',
    units: [
      linear('N', 'N', 1),
      linear('kN', 'kN', 1000),
      linear('MN', 'MN', 1e6),
      linear('mN', 'mN', 0.001),
    ],
  },
  energy: {
    id: 'energy',
    name: 'Energy / Work',
    siUnit: 'J',
    units: [
      linear('J', 'J', 1),
      linear('kJ', 'kJ', 1000),
      linear('MJ', 'MJ', 1e6),
      linear('kWh', 'kWh', 3.6e6),
      linear('eV', 'eV', 1.602e-19),
    ],
  },
  power: {
    id: 'power',
    name: 'Power',
    siUnit: 'W',
    units: [
      linear('W', 'W', 1),
      linear('kW', 'kW', 1000),
      linear('MW', 'MW', 1e6),
      linear('mW', 'mW', 0.001),
    ],
  },
  pressure: {
    id: 'pressure',
    name: 'Pressure',
    siUnit: 'Pa',
    units: [
      linear('Pa', 'Pa', 1),
      linear('kPa', 'kPa', 1000),
      linear('MPa', 'MPa', 1e6),
      linear('bar', 'bar', 1e5),
      linear('atm', 'atm', 101325),
    ],
  },
  current: {
    id: 'current',
    name: 'Electric Current',
    siUnit: 'A',
    units: [
      linear('A', 'A', 1),
      linear('mA', 'mA', 0.001),
      linear('uA', 'µA', 1e-6),
      linear('kA', 'kA', 1000),
    ],
  },
  voltage: {
    id: 'voltage',
    name: 'Voltage / Potential Difference / EMF',
    siUnit: 'V',
    units: [
      linear('V', 'V', 1),
      linear('mV', 'mV', 0.001),
      linear('kV', 'kV', 1000),
    ],
  },
  resistance: {
    id: 'resistance',
    name: 'Resistance',
    siUnit: 'Ω',
    units: [
      linear('Ω', 'Ω', 1),
      linear('kΩ', 'kΩ', 1000),
      linear('MΩ', 'MΩ', 1e6),
      linear('mΩ', 'mΩ', 0.001),
    ],
  },
  charge: {
    id: 'charge',
    name: 'Electric Charge',
    siUnit: 'C',
    units: [
      linear('C', 'C', 1),
      linear('mC', 'mC', 0.001),
      linear('uC', 'µC', 1e-6),
    ],
  },
  frequency: {
    id: 'frequency',
    name: 'Frequency',
    siUnit: 'Hz',
    units: [
      linear('Hz', 'Hz', 1),
      linear('kHz', 'kHz', 1000),
      linear('MHz', 'MHz', 1e6),
      linear('GHz', 'GHz', 1e9),
    ],
  },
  angle: {
    id: 'angle',
    name: 'Angle',
    siUnit: '°',
    units: [
      linear('deg', '°', 1),
      linear('rad', 'rad', 180 / Math.PI),
    ],
  },
  temperature: {
    id: 'temperature',
    name: 'Temperature',
    siUnit: 'K',
    units: [
      { id: 'K', label: 'K', toSI: (v) => v, fromSI: (v) => v },
      { id: 'C', label: '°C', toSI: (v) => v + 273.15, fromSI: (v) => v - 273.15 },
      {
        id: 'F',
        label: '°F',
        toSI: (v) => ((v - 32) * 5) / 9 + 273.15,
        fromSI: (v) => ((v - 273.15) * 9) / 5 + 32,
      },
    ],
  },
  dimensionless: {
    id: 'dimensionless',
    name: 'Ratio / Refractive Index',
    siUnit: '',
    units: [linear('unit', '—', 1)],
  },
};

export const CONVERTER_CATEGORY_LIST: UnitCategory[] = Object.values(UNIT_CATEGORIES).filter(
  (c) => c.id !== 'dimensionless'
);

export function convertUnitValue(
  categoryId: UnitCategoryId,
  value: number,
  fromUnitId: string,
  toUnitId: string
): number {
  const cat = UNIT_CATEGORIES[categoryId];
  const from = cat.units.find((u) => u.id === fromUnitId) ?? cat.units[0];
  const to = cat.units.find((u) => u.id === toUnitId) ?? cat.units[0];
  if (!from || !to) return value;
  return to.fromSI(from.toSI(value));
}
