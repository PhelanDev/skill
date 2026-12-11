# Hardware-as-Code Verification Gates, Schemas & Failure Catalog

Concrete patterns and real bugs caught before fabrication in the `StuffyMeter` Hardware-as-Code workflow (`cmwang.dev`).

## 1. Reference File Schemas

### `design.py` (Catalogue + Pin-to-Net Mapping)

```python
# Part catalogue binds value, KiCad symbol, KiCad footprint, and fab stock ID
PARTS = {
    'ME6211': Part(
        value='ME6211C33M5G-N',
        symbol='Regulator_Linear:ME6211C33M5',
        footprint='Package_TO_SOT_SMD:SOT-23-5',
        lcsc='C82942',
    ),
}

# Declarative netlist: matching net names connect; keep rationale inline
# R14 limits LDO_CE current so CE never exceeds Vin + 0.3 V when battery droops
add('U4', 'ME6211', {'1': 'VSYS', '2': 'GND', '3': 'LDO_CE', '5': '+3V3_SENS'})
add('R14', 'R_100k', {'1': 'SENS_EN', '2': 'LDO_CE'})
add('U1', 'ESP32C3', {'16': 'SENS_EN'})
```

### Locked Signal Routing Data

```python
# Signal trace: (net, width_mm, layer 'F'|'B', [(x_mm, y_mm), ...])
TRACES = [
    ('+3V3', 0.4, 'F', [(31.95, 12.75), (33.35, 14.3)]),
    ('GND',  0.4, 'F', [(31.45, 14.3),  (30.2,  14.65)]),
]

# Via: (net, x_mm, y_mm, diameter_mm, drill_mm)
VIAS = [
    ('GND', 33.3, 11.2, 0.7, 0.4),
]
```

Lock all agent-authored signal traces before invoking Freerouting solely for `GND` connections and copper pours.

### QEMU Hardware-in-the-Loop Fault Injection Pattern

```python
# Simulate USB unplug, battery drain below cutoff, and recovery on USB replug
inject(api, usb="off", vbat=3.85)
until_state(api, "battery", volts=3.85)
inject(api, usb="off", vbat=3.25)
until_state(api, "empty", timeout=60)
inject(api, usb="on")
assert last_reboot(api) == "low_battery"
```

Model real timing constraints (e.g. sensor poll interval 5 s normal / 30 s low-power, 46 s VOC warm-up) and inject bus failures to verify recovery ladders (e.g. I2C bus reset after 3 timeouts, sensor rail power-cycle after 5 timeouts).

## 2. The 6 Gates & Real Failure Modes Caught

| Gate | Software Analogy | Pass Criteria | Real Failure Mode Caught |
| --- | --- | --- | --- |
| Live part search (JLCPCB/LCSC API) | Dependency resolution | Active stock & exact package verified | Discontinued `SGP30` replaced by `SGP40`; narrow query `"18650 holder"` falsely showed 0 stock while `"18650"` had thousands |
| `kicad-cli` ERC, DRC & netlist parity | Type checker & linter | `0` ERC errors, `0` DRC violations, `0` unrouted pads | Pin swap left a stale explicit trace shorting `+3.3 V` to `GND` |
| `check_cpl.py` pad overlay | Deployment test | Every pad delta `<= 0.05 mm` and `<= 0.5 deg` | Drop-in substitute charger IC rotated `90 deg` in JLCPCB's library vs KiCad |
| SPICE simulation | Unit tests | Rail voltages & leakages within spec across all states | ESP32 USB pull-up stayed on during battery mode, leaking through ESD IC to lift VBUS to `1.8 V` (breaking USB-present detection); 1 series diode dropped it to `0.01 V` |
| 3D mechanical fit + datasheet audit | Integration test | Positive clearance verified against datasheet drawings | Library 3D model for fuse was `0.54 mm` tall vs real `1.6 mm` part; display library footprint used unfolded FPC length (`~2 mm` offset + mirrored pin order when folded) |
| Independent Reviewer Agent | Code review | Explicit `GO` from agent that wrote zero design code | Issued `NO-GO` twice before fab, catching FPC folding/pin-mirror errors missed by design agents |

## 3. Headless KiCad 10 Pipeline Notes

- Standard headless sequence:
  1. Generate `.kicad_sch` from `design.py` -> `kicad-cli sch erc --exit-code-violations` + `kicad-cli sch export netlist`.
  2. Generate `.kicad_pcb` from `layout.py` + locked traces/vias -> optional GND-only autoroute + zone fill -> `kicad-cli pcb drc --exit-code-violations --severity-all`.
  3. Export Gerbers, drill files, BOM, and CPL -> run `check_cpl.py` comparing every fab footprint pad position against KiCad board pads.
- On Windows with KiCad 10 installed locally, `kicad-cli.exe` and KiCad's bundled Python live under `C:\Program Files\KiCad\10.0\bin\`; alternatively run inside an official KiCad Docker container for identical CI/local reproducibility.
