import type { Category } from "./types"

export const categories: readonly Category[] = [
  {
    id: "digital-io",
    name: "Digital IO",
    description: "Discrete signal wiring, input modules, output modules, and field reliability.",
  },
  {
    id: "plc-fundamentals",
    name: "PLC Fundamentals",
    description: "Input modules, scan behavior, function blocks, and control patterns.",
  },
  {
    id: "analog-signals",
    name: "Analog Signals",
    description: "Current loops, voltage signals, scaling, conversion, and noise behavior.",
  },
  {
    id: "motion-control",
    name: "Motion Control",
    description: "PLCopen motion concepts, homing, moves, power, and servo faults.",
  },
  {
    id: "troubleshooting",
    name: "Troubleshooting",
    description: "Practical checks for alarms, interlocks, debounce, and following error.",
  },
] as const
