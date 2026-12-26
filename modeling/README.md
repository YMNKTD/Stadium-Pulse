# Modeling

This folder contains the 3D models and fabrication files for the Stadium Pulse physical device: a model of London Stadium with two moving tifos and LED-lit entrances. Two servos in the base raise and lower the tifos to show stadium occupancy.

> **Not sure how the parts fit together?**
>
> Watch the two simulation videos in the [assets](../assets/) folder:
> - [Stadium_Pulse_Demo_1080p.mp4](../assets/Stadium_Pulse_Demo_1080p.mp4): the whole model in action, with moving tifos and changing LED colours.
> - [Stadium_Pulse_Tifo_Drive_1080p.mp4](../assets/Stadium_Pulse_Tifo_Drive_1080p.mp4): inside the base, showing how the servo, shaft and gears move a tifo.
>
> You can also open [Stadium_Pulse_Final.f3d](./3d-printing/Stadium_Pulse_Final.f3d) to check the position of each part (requires Autodesk Fusion 360).

## Folder Structure

| Folder | Contents |
|---|---|
| [3d-printing](./3d-printing/) | Full Fusion 360 model and STL files |
| [laser-cutting](./laser-cutting/) | Cutting files for the base, drive frame and pitch |
| [colored_paper_printing](./colored_paper_printing/) | Colour graphics for the tifos and pitch |

## 3D Printing

The stadium is printed in one piece and needs a print bed of at least 315 × 256 mm. The other parts form the mechanism that moves the tifos.

| File | Qty | Purpose |
|---|---|---|
| `Stadium_Pulse_London_Stadium_Model.stl` | 1 | Stadium stands and facade |
| `fixed_models/fixed_tifo.stl` | 2 | Moving tifo, driven by the gears |
| `fixed_models/fixed_Rail_South_East.stl` | 2 | Guides one side of a tifo |
| `fixed_models/fixed_Rail_South_West.stl` | 2 | Guides the other side of a tifo |
| `P13_Pinion_x4.stl` | 4 | Gear that drives the tifo |
| `P13_Hex_Shaft_103.7mm_x2.stl` | 2 | Shaft that turns the gears |
| `fixed_models/connecter2.stl` | 2 | Connects a servo to a shaft |
| `P13_Spacer_Long_43.6mm_x2.stl` | 2 | Sits between the two gears on a shaft |
| `P13_Spacer_Short_10.5mm_x4.stl` | 4 | Sits between a gear and the side frame |
| `P13_End_Collar_x2.stl` | 2 | Holds the end of a shaft in place |
| `P13_Tifo_Tray_x1.stl` | 1 | Supports the tifos at their lowest position |
| `fixed_models/light case.stl` | 10 | Holds an LED |

## Laser Cutting

These parts form the base, the frame that holds the mechanism, and the pitch.

| File | Material | Parts |
|---|---|---|
| `Stadium_Pulse_Laser_3mm_Acrylic_696x424mm_1to1.pdf` | 3 mm acrylic | Top panel, bottom panel and four side walls |
| `front_base_laser_cutting.pdf` | 3 mm bamboo board | Engraved front panel, used in place of one plain long wall |
| `Stadium_Pulse_Laser_5mm_Acrylic_396x126mm_1to1.pdf` | 5 mm acrylic | Drive frame and servo plates |
| `Stadium_Pulse_Pitch_Laser_Cutting.pdf` | 3 mm acrylic | Pitch, 103 × 66 mm |

## Paper Printing

`Stadium_Pulse_Colour_Print_A4_1to1.pdf` contains the two tifo graphics with occupancy scales, the pitch, and the image target for the digital twin. Print it in colour on A4 and cut along the corner marks.

## Assembly Overview

1. Build the drive frames from the 5 mm acrylic parts and attach the guide rails.
2. Fix the servos to the servo plates and fit the connectors.
3. Slide the gears and spacers onto each shaft, line up the small dots on the two gears, and connect the shaft to the servo.
4. Attach the walls and place the stadium on the top panel.
5. Lower each tifo onto its rails from above, and let the servo pull it down slowly.
6. Fit the electronics and calibrate the servos before closing the base.

## Notes

- All dimensions are in millimetres. Cut and print every PDF at 100% scale.
- Test the fit of a few acrylic parts before gluing.
- The STL files match the physical build. In the Fusion model, the tifo thickness, shaft length, short spacer length and servo connector differ slightly.
