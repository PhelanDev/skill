---
name: hardware-as-code
description: Use when designing, routing, verifying, or manufacturing PCBs, enclosures, and embedded firmware as code with AI agents (Python design.py/layout.py, KiCad CLI/Python API, JLCPCB Gerber/BOM/CPL checks, build123d enclosures, SPICE, and QEMU firmware testing)
---

# Hardware as Code (AI-Driven Closed-Loop Hardware Pipeline)

Treat PCBs, enclosures, and embedded firmware like testable software so AI agents can edit text, run headless CLI checks, inspect numeric reports, and iterate to zero violations before ordering hardware. Distilled from Chieh-Min Wang's Antigravity-built `StuffyMeter` pipeline (`cmwang.dev`).

**Pair with domain skills:** Use `pcb-mcu-hardware-design`, `pcb-high-speed-design`, `pcb-emc-emi-noise-reduction` for electrical design rules, and `cad` / `dxf` / `dfam-check` for `build123d` mechanical modeling and 3D-print checks.

## Core Rule: Every Step Must Be a CLI Command With a Numeric Report

- Never leave critical steps trapped in GUI clicking — an agent cannot close the loop without deterministic CLI output.
- Replace "looks good" with hard numeric targets: `0` ERC errors, `0` DRC violations, `0` unconnected pads, pad-level CPL alignment `<= 0.05 mm` and `<= 0.5 deg`, all SPICE and QEMU test cases passing.

## 1. Single Source of Truth (`design.py` + `layout.py`)

Split the hardware definition cleanly into two Python source files:

1. **`design.py` (Electrical Intent & BOM):**
   - **Part catalogue:** Bind `value`, KiCad schematic symbol, KiCad PCB footprint, and fab part number (e.g. JLCPCB/LCSC `Cxxxxx`) in one record per part type.
   - **Declarative netlist:** Map component pins to net names (`add('U4', 'ME6211', {'1': 'VSYS', '2': 'GND', '3': 'LDO_CE', '5': '+3V3_SENS'})`) with zero wire coordinates.
   - **Inline engineering rationale:** Record voltage/current/safety constraints directly beside the components as comments (e.g. why a `100k` series resistor keeps `LDO_CE <= Vin + 0.3 V` during low-battery states).
2. **`layout.py` (Shared Physical Geometry):**
   - Define board outline, mounting holes, keepouts, and `(x, y, rotation)` placement for every component.
   - **Coupled mechanical CAD:** The `build123d` enclosure script imports the exact same `layout.py` so moving a USB connector, switch, or display automatically moves its enclosure cutout and bosses.

## 2. Headless Generation & Hybrid PCB Routing

- Run KiCad headless via `kicad-cli` and KiCad's Python API (locally on KiCad 10+ or inside Docker) in one reproducible pipeline:
  1. Generate schematic -> run `kicad-cli` ERC and export netlist.
  2. Place parts from `layout.py` -> route -> run `kicad-cli` DRC and schematic-to-PCB netlist parity check.
  3. Export Gerbers, BOM, and CPL -> run pad-level CPL cross-check (`check_cpl.py`).
- **Routing strategy for AI agents:** Do not rely on an auto-router (such as Freerouting) to route all signals on dense 2-layer boards. Instead:
  - Author all signal traces explicitly as data: `(net, width_mm, layer, [(x1, y1), (x2, y2), ...])` and vias `(net, x, y, diameter_mm, drill_mm)`.
  - Mark agent-authored signal traces as **locked** on the board.
  - Restrict Freerouting strictly to connecting `GND` pads to ground planes, followed by copper pours.

## 3. The 6 Mandatory Pre-Order Verification Gates

Run all 6 gates on every revision before sending Gerbers/BOM/CPL to fabrication (see `references/verification-gates.md` for failure case studies and scripts):

1. **Live Part Search (Dependency Resolution):** Query live distributor/JLCPCB stock via API, and always sanity-check empty search results by broadening overly specific queries (e.g. `"18650"` instead of `"18650 holder"`).
2. **ERC + DRC + Netlist Parity (Type Checker / Linter):** Zero ERC errors, zero DRC violations, zero unconnected pads; catches stale hand-written traces shorting rails after pin swaps.
3. **Pad-Level CPL Verification (`check_cpl.py`, Deployment Test):** Place the fab's own footprint library geometry at each CPL `(x, y, rotation)` and compare every pad against the KiCad PCB. Fail if offset `> 0.05 mm` or angle `> 0.5 deg` (catches 90-degree rotation differences on drop-in substitute ICs).
4. **SPICE Simulation (Circuit Unit Tests):** Simulate power paths, back-feeding, ESD leakage, and brownout cutoffs before fab (e.g. catching MCU USB pull-ups back-feeding VBUS through ESD diodes while on battery).
5. **3D Mechanical Fit vs Real Datasheets (Integration Test):** Check enclosure clearances in `build123d`, and verify critical heights and folded flex-cable dimensions against real manufacturer datasheets — never blindly trust library 3D models or unfolded FPC footprints.
6. **Independent Reviewer Agent (`GO / NO-GO`):** Run a separate read-only reviewer agent that wrote **zero** lines of the design to audit schematic, layout, BOM/CPL, and datasheets and issue a strict `GO` or `NO-GO` verdict.

## 4. Pre-Hardware Firmware Testing (QEMU + Behavioral Models)

Write and test real production firmware before boards arrive:

- Boot the real firmware image (Web API, OTA, MQTT, state machine) in **QEMU** (e.g. ESP32-C3 target), swapping only low-level sensor/ADC drivers for realistic software models.
- Preserve real hardware timing (sampling cadence, sensor warm-up windows) and expose test hooks (`inject(...)`) to simulate I2C hangs (verify bus reset + sensor power-cycle recovery) and battery drain/USB unplug cutoffs (verify clean reboot reason).
- Render UI screens directly on the PC from the exact same display rendering code used on the MCU.

## 5. Multi-Agent Team Pattern (`git worktree`)

For full board + enclosure + firmware revisions:

- **Coordinator:** Owns the shared spec (architectural trade-offs, MCU pin map, acceptance metrics).
- **Parallel Specialists (isolated `git worktree` per domain):** PCB agent, Firmware agent, `build123d` Enclosure agent, and Monitoring/Backend agent.
- **Independent Reviewer:** Audits the integrated deliverables solely to issue `GO / NO-GO`.
- **Human Owner:** Decides product trade-offs (battery chemistry, ergonomics, switches) and signs off final manufacturing orders.
