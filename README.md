# Stadium Pulse

**Matchday attendance and entrance crowding at London Stadium**

CASA0019 Sensor Data Visualisation, Connected Environments, CASA, UCL 26-27

### Group: Chinese Can Fly

**Team Members**

- Anthony Xie – [https://github.com/anthony-xie](https://github.com/anthony-xie)
- Jinhao Zhong – [https://github.com/Jinhao-cmd](https://github.com/Jinhao-cmd)
- Monong Yang – [https://github.com/YMNKTD](https://github.com/YMNKTD)
- Qingshan Zhang – [https://github.com/Leocean22](https://github.com/Leocean22)

<p align="center"><img src="./design-process/stadium-pulse.jpg" width="94%" alt="Stadium Pulse model"></p>

<p align="center"><em>Figure 1. Stadium Pulse physical model.</em></p>

Introduction Website: [https://ymnktd.github.io/Stadium-Pulse/](https://ymnktd.github.io/Stadium-Pulse/)

## Table of Contents

- [Description](#1-description)
- [Installation](#2-installation)
- [Usage](#3-usage)
- [Credits](#credits)
- [References](#references)
- [License](#license)

## 1. Description

### 1.1 Context and Aims

#### 1.1.1 The matchday experience

As kick-off approaches, supporters may want to assess crowding at their assigned entrance before they reach the stadium. The project draws on a supporter’s experience at several football grounds, where live updates for individual entrances were difficult to find on site or through club websites and apps.

<p align="center"><img src="./assets/supporters_approaching_London_Stadium.jpg" width="69%" alt="Supporters approaching London Stadium"></p>

<p align="center"><em>Figure 2. Matchday arrivals outside London Stadium.</em></p>

#### 1.1.2 The information gap

London Stadium can accommodate 62,500 spectators (West Ham United, 2022). At one West Ham home match, the announced attendance exceeded the reported number of turnstile admissions (Steinberg, 2026). The distinction matters when counting spectators, yet even an accurate total reveals little about when they arrived or which entrances they used.

A queue can form at a single entrance even when a stadium is only half full. Stadium Pulse examines how to display local crowding alongside overall occupancy.

#### 1.1.3 Design rationale

Supporters raise large banners known as tifos across the stands. We adapted this practice to represent stadium occupancy. The design combines data physicalization with spatially embedded readings (Jansen et al., 2015; Willett et al., 2017). Banner height represents overall occupancy, while the colour of each LED indicates crowding at a specific entrance.

#### 1.1.4 Intended use

The physical model gives several viewers a shared overview. Discussion of its placement during the exhibition suggested two settings for further development. Staff could consult the model indoors, while approaching supporters could scan a graphic to check their assigned entrance on a phone.

### 1.2 Data

All matchday readings are synthetic. We used a simulated match clock, a spectator count and five independent entrance scores to represent arrivals, play and departures. The capacity of London Stadium sets the scale. The scenario does not reproduce a recorded fixture.

The [browser](https://github.com/YMNKTD/Stadium-Pulse/blob/main/digital_twin/src/utils/imageTargetPipeline.js) interprets the field `capacity` as the number currently inside and divides it by 62,500. This count can fall as people leave. Cumulative admissions can only increase.

*Table 1. Browser topics under student/CASA0019/stadium/.*

| MQTT topic suffix | JSON field | Unit or range | Display |
| --- | --- | --- | --- |
| stadium_01 | capacity | 0–62,500 people | Rows and count |
| stadium_01 | time | Scenario time | Dashboard clock |
| entrances/stadium_entrance_01 through _05 | crowdedness_percent | 0–100% | Entrance and gauge |

The two percentages answer different questions. Occupancy measures the share of seats represented by the simulated count. Each entrance score expresses relative crowding on a scale from 0 to 100. Yaseen et al. (2013) classified crowd density from infrared and visible images, whereas Beleznai et al. (2017) estimated waiting time from queue geometry and movement. The simulated scores have no calibrated equivalent in people per square metre or minutes.

### 1.3 System Overview

MQTT distributes simulated readings to two independent clients. The Arduino controls the tifos and entrance LEDs. The mobile browser renders the stadium and dashboard. Figure 3 shows how each client interprets the match scenario.

<p align="center"><img src="./assets/system_architecture.svg" width="94%" alt="MQTT data paths to the device and digital twin"></p>

<p align="center"><em>Figure 3. Stadium Pulse system architecture.</em></p>

The distinction between a command and a measured state matters for a digital twin. Kritzinger et al. (2018) define a fully integrated twin in manufacturing through automatic exchange in both directions. Here, the browser receives spectator data independently of the mechanism.

If a tifo jammed, the virtual rows could continue to fill while the banner remained stationary. A position sensor on each guide would allow the system to compare actual banner travel with the commanded position.

### 1.4 Physical Device

#### 1.4.1 From sketch to model

Our sketches placed the occupancy scale inside the bowl and lights on the façade. We modelled three tiers in Autodesk Fusion 360 and omitted the roof to keep both tifos visible. The façade preserves ten entrance positions with simplified spacing.

<p align="center"><img src="./design-process/draft_1.jpg" width="44%" alt="Sketch of perimeter LEDs"> <img src="./design-process/draft_2.jpg" width="44%" alt="Sketch of the sliding tifo"></p>

<p align="center"><em>Figure 4. Early sketches of the entrance lights and sliding tifo.</em></p>

#### 1.4.2 Fabrication

Printing the 315 × 256 × 63.5 mm shell in one piece on a Bambu Lab H2D avoided seams. A local failure would have required reprinting the entire shell.

We laser-cut the [base panels](https://github.com/YMNKTD/Stadium-Pulse/blob/main/modeling/laser-cutting/Stadium_Pulse_Laser_3mm_Acrylic_696x424mm_1to1.pdf) from 3 mm acrylic and used 5 mm acrylic for the drive frame and servo mounts. An engraved 3 mm bamboo front panel carries the project name and QR code. The stadium emblem and lettering on the model’s exterior draw on the visual identity of the official website (London Stadium, n.d.). Printing the pitch, banners and scales at 100% on A4 kept the graphics aligned with the cut parts.

<p align="center"><img src="./design-process/overall_rendered_image.png" width="62%" alt="Fusion assembly"></p>

<p align="center"><em>Figure 5. Stadium assembly in Autodesk Fusion 360.</em></p>

The [fabrication record](https://github.com/YMNKTD/Stadium-Pulse/tree/main/modeling) lists quantities. Use the revised STL dimensions for the 6.5 mm banners, 103.7 mm hexagonal shafts and 10.5 mm short spacers, alongside the revised connector `connecter2.stl`.

#### 1.4.3 The Tifo mechanism

The first tifo barely fitted because we measured clearance horizontally instead of perpendicular to the slope. The upper guide also caught the banner. We removed that guide and printed the scale directly on the banner.

At each end, a servo turns a hexagonal shaft carrying two pinions. These engage racks beneath the banner. Aligning the pinions keeps both edges level as the panel slides along its rails. Both servos receive the same travel percentage every 20 ms, with independently calibrated endpoints.

<p align="center"><img src="./assets/tifo_drive.png" width="69%" alt="Tifo drive"></p>

<p align="center"><em>Figure 6. Tifo drive mechanism.</em></p>

#### 1.4.4 LEDs, electronics and control

We wired five of the ten positions for the demonstration. The Arduino MKR WiFi 1010 drives the north and south servos on D2 and D3. D7 supplies data to five WS2812B LEDs. The firmware assigns green, amber and red to increasing flow bands. After 60 seconds without an update, a gate light pulses in its previous colour to distinguish stale data from a steady reading.

The firmware raises the tifos in steps of 10,000 spectators up to 60,000, with a final step at 62,500. On descent, the count must fall more than 250 below a threshold before the banner drops. This prevents small fluctuations from repeatedly reversing the drive.

<p align="center"><img src="./design-process/circuit_assembly.jpg" width="23%" alt="Electronics inside the base"> <img src="./design-process/debugging_led_lights.jpg" width="41%" alt="Entrance LED test"></p>

<p align="center"><em>Figure 7. Circuit assembly and entrance LED test.</em></p>

### 1.5 Digital Twin

#### 1.5.1 Image targets

The mobile browser uses 8th Wall for image tracking and Babylon.js for rendering. Scanning the tifo graphic opens the 3D stadium. Scanning the pitch graphic brings up the dashboard.

<p align="center"><img src="./digital_twin/public/targets/stadium_pulse_tifo_target.jpg" width="36%" alt="Stadium Pulse tifo target for the 3D model"> <img src="./digital_twin/public/targets/football_pitch_w_wh.jpg" width="43%" alt="Pitch target for the dashboard"></p>

<p align="center"><em>Figure 8. AR targets for the 3D stadium (left) and dashboard (right).</em></p>

#### 1.5.2 The 3D stadium

The lower, middle and upper tiers contain eight, six and ten rows respectively. The software multiplies occupancy by 24 and rounds down. Rows fill upwards from blue to red, leaving unfilled rows white. All sections change together at each height, so the pattern represents the stadium total.

With “Enable Transform” selected, visitors can rotate and scale the model to inspect the far side. The entrance meshes A, C, E, G and J correspond to dashboard gauges 01–05 respectively.

#### 1.5.3 The dashboard

The dashboard shows simulated time, an occupancy bar, the spectator count and five crowding percentages. Viewers can swipe down to hide the panel and reopen it to compare gates with similar colours. Reading the numbers alongside the model reveals changes too small to move a banner or colour another row.

For example, the simulated count can rise from 31,250 to 33,854 while the same 12 rows remain coloured. The dashboard displays the full increase of 2,604 spectators. Section 4.1 examines the point at which the next row changes colour.

#### 1.5.4 Linking physical and digital readings

The placement of a reading shapes how viewers associate it with an object (Willett et al., 2017; Lee et al., 2024). On the physical model, each LED marks the entrance it describes. On a phone, following the same entrance between views requires a translation from a letter to a number.

<!-- ![Figure 9. The stadium in AR.](assets/images/ar_stadium_view.png) -->
<p align="center"><em>Figure 9. The stadium in AR.</em></p>

<!-- ![Figure 10. The mobile dashboard.](assets/images/ar_dashboard.png) -->
<p align="center"><em>Figure 10. The mobile dashboard.</em></p>

For example, a supporter looking for Gate E needs gauge 03. Selecting the gate could open a single panel labelled “03 / E”, leaving neighbouring entrances visible. The same label could accompany a recent trend, so that viewers retain the location as they inspect changes over time.

## 2. Installation

### 2.1 Physical assembly

1. Follow the [parts list and assembly sequence](https://github.com/YMNKTD/Stadium-Pulse/tree/main/modeling). Align the paired gears and check both banners slide freely before closing the base.

*Table 2. Connections specified in the Arduino firmware guide.*

| Pin or supply | Connection |
| --- | --- |
| D2 / D3 | D2 to the north servo signal, D3 to the south servo signal. |
| D7 | Through 330 Ω to the first LED’s DI. Connect DO to DI along the chain of five LEDs. |
| External 5 V | Both servos and all five LEDs in parallel. USB powers the board during testing. |
| GND | Common ground for the supply, MKR, servos and LEDs. |

2. Open `StadiumPulse.ino` in Arduino IDE. Select MKR WiFi 1010 with the SAMD board package. Install WiFiNINA, ArduinoMqttClient, Servo, Adafruit NeoPixel and ArduinoJson. Configure the network and broker locally in `arduino_secrets.h`.

3. Upload in manual mode. Follow the firmware guide to record both end positions for each servo. Check 0%, 50% and 100% travel, save the calibrated limits in `config.h` and enable automatic control only after calibration.

### 2.2 Digital twin

With Node.js and npm installed, run these commands.

```bash
git clone https://github.com/YMNKTD/Stadium-Pulse.git
cd Stadium-Pulse/digital_twin
npm ci
```

Copy `.env.example` to `.env` and set `VITE_MQTT_BROKER_ADDRESS` to the broker hostname. Run `npm run dev -- --host`. Open the HTTPS address on a phone on the same network and grant camera access. The [project website](https://ymnktd.github.io/Stadium-Pulse/) hosts the information leaflet.

Use the [target configuration](https://github.com/YMNKTD/Stadium-Pulse/blob/main/digital_twin/public/targets/image-targets.json) to associate the two graphics in Figure 8 with their respective views.

## 3. Usage

### 3.1 Reading the model and dashboard

Scan the tifo and rotate the stadium to find Gate E. Scan the pitch to compare gauge 03 with the colour at E.

### 3.2 Replaying the scenario

For the Arduino, publish `attendance` on `stadium/attendance` and a `status` such as `low`, `medium` or `high` on `stadium/gates/1` through `stadium/gates/5`. For the browser, use Table 1. Replay the same simulated counts and pair each entrance status with its corresponding scenario percentage.

For a future live deployment, processing observations at each gate could reduce network traffic. Pattarawetwong et al. (2026) modelled this approach at a Thai stadium. A trial could compare transmission volume and display latency for local and central processing.

## 4. Testing and Design Evaluation

### 4.1 How the two scales respond

Removing the upper guide resolved the snagging during assembly. To examine the display logic separately, we passed synthetic counts through the firmware’s C++ mapping functions and the JavaScript handler with simulated display objects. Table 3 reports the commanded travel as a percentage of the calibrated range. Actual positions would require separate measurement.

*Table 3. Software outputs for a sequence of synthetic spectator counts.*

| Simulated count | Tifo target travel | Rows coloured in AR (of 24) |
| --- | --- | --- |
| Rising to 31,250 | 48% | 12 |
| Rising to 33,854 | 48% | 12 |
| Rising to 33,855 | 48% | 13 |
| Falling to 29,750 | 48% | 11 |
| Falling to 29,749 | 32% | 11 |

At 33,855 spectators, the browser colours row 13. The firmware retains the 30,000 threshold, equivalent to 48% of total travel. As the count decreases, the target remains at 48% at 29,750 and drops at 29,749. These adjacent values test the boundary of the 250-person buffer that limits repeated reversals.

### 4.2 From a current reading to a trend

The moving tifos attracted interest at the exhibition, while discussion of the digital display raised the question of how to convey changes in crowding over time. For supporters assigned to a specific entrance (West Ham United, 2025, p. 12), comparing the current score with an earlier reading at the same gate may be more useful than comparing different gates.

A usability study could compare a single percentage with a short trend chart. Recording gate selection and trend interpretation separately would distinguish difficulties finding the right gate from difficulties reading the chart.

## 5. Future Work and Conclusion

### 5.1 Away supporters

Fioravanti et al. (2025) distinguished matches with both sets of supporters, home supporters only and empty stands in Argentina. Recording away admission policy would help exclude closed sections from historical comparisons.

In Madrid, a supporter experienced a post-match security hold of approximately 30 minutes. During such delays, screens along the route used by away supporters could display local crowding and stand occupancy. Stadium managers could use the same information to coordinate guidance with security staff.

### 5.2 Hospitality

Turnstile B serves hospitality guests (West Ham United, 2025, p. 12). Filtering entrances by ticket type would prevent a quiet restricted gate appearing available to everyone. Hospitality guests could see the entrance letter and its location alongside the crowding indicator.

### 5.3 Comparing crowding across matches

An archive could index readings by fixture, gate and minutes before kick-off. Combining tags for midweek or weekend, league or cup, derbies and high-profile fixtures would allow comparisons within a competition. For example, staff could compare peak times at Gate E for midweek and weekend matches in the EFL Championship, then repeat the comparison for the FA Cup.

### 5.4 Other stadiums and large events

Other stadiums, concerts and festivals attracting tens of thousands could reuse the message format. Event settings would identify active gates and usable capacity, excluding seats behind a concert stage. Each venue would need its own physical and AR layout.

### 5.5 Entrance crowding trends and section occupancy in AR

Selecting Gate E in AR could display its crowding scores over the previous five minutes. A current score of 82% could reflect an increase from 62% or a decrease from 94%. For each minute before kick-off, the chart could show the corresponding score at that gate from a previous fixture or the median across comparable matches.

Colour could also indicate occupancy in each seating section. For each section, the model would require the usable capacity, an initial spectator count and records of subsequent entries and exits. Perimeter turnstiles alone cannot detect movement between sections.

### 5.6 Emergency evacuation exercises

A stadium simulation showed that faster overall clearance can coexist with a local bottleneck (Chin et al., 2022). In a tabletop exercise (Sports Grounds Safety Authority, 2021), staff could compare exit scenarios using the tifos for remaining occupancy and AR for persistent queues.

### 5.7 Conclusion

Stadium Pulse presents overall occupancy and entrance crowding at two spatial scales. The tifos represent stadium occupancy, the LEDs identify local crowding and the dashboard shows changes between mechanical steps. A future study could test whether a short trend chart helps supporters interpret changes at their assigned entrance.

## Credits

### Individual contributions

[**Monong Yang**](https://github.com/YMNKTD) modelled the stadium exterior in Autodesk Fusion 360, contributed to the preliminary design and modelling of the gear transmission mechanism, and prepared the PDF files for laser cutting.

[**Qingshan Zhang**](https://github.com/Leocean22) refined the 3D models, tuned the gear transmission mechanism for smooth operation, and filmed and produced the website video.

[**Anthony Xie**](https://github.com/anthony-xie)

[**Jinhao Zhong**](https://github.com/Jinhao-cmd)

### Software, code and media

The group’s [repository](https://github.com/YMNKTD/Stadium-Pulse) contains the [design record](https://github.com/YMNKTD/Stadium-Pulse/tree/main/design-process), [modelling files](https://github.com/YMNKTD/Stadium-Pulse/tree/main/modeling) and [WebAR source](https://github.com/YMNKTD/Stadium-Pulse/tree/main/digital_twin). The [dependency manifest](https://github.com/YMNKTD/Stadium-Pulse/blob/main/digital_twin/package.json) lists Babylon.js, 8th Wall, MQTT.js, Hammer.js, Tween.js and Vite. The information page follows the [module leaflet by vsigno](https://codepen.io/vsigno/pen/bGJKRYz) and [CE-SDV repository template](https://github.com/CE-SDV/SDV-Assessment).

The [project images](https://github.com/YMNKTD/Stadium-Pulse/tree/main/assets) and [AR targets](https://github.com/YMNKTD/Stadium-Pulse/tree/main/digital_twin/public/targets) accompany this report. The pitch graphic includes the crest of [West Ham United](https://www.whufc.com/). The façade draws on the [London Stadium](https://www.london-stadium.com/index.html) emblem and typography. Hardware settings and wiring follow the separate StadiumPulse Arduino firmware package.

### Declaration of AI use

Claude assisted with Fusion modelling, laser-cutting files and servo and LED code. ChatGPT assisted with literature review, source checks, report drafting, diagrams, code-level tests, translation and editing.

## References

Beleznai, C., Zweng, A. and Steininger, D. (2017) ‘Correlated motion based crowd analysis in queueing situations’, 4th IAPR Asian Conference on Pattern Recognition, pp. 274–279. [DOI](https://doi.org/10.1109/ACPR.2017.117)

Chin, K., Young, T., Chorlton, B., Aucoin, D. and Gales, J. (2022) ‘Crowd behaviour in Canadian football stadia — Part 2: Modelling’, Canadian Journal of Civil Engineering, 49(7), pp. 1263–1271. [DOI](https://doi.org/10.1139/cjce-2021-0426)

Fioravanti, F., Delbianco, F. and Tohmé, F. (2025) ‘Visitors out! The absence of away team supporters as a source of home advantage in football’, Social Science Quarterly, 106(4), e70058. [DOI](https://doi.org/10.1111/ssqu.70058)

Jansen, Y., Dragicevic, P., Isenberg, P., Alexander, J., Karnik, A., Kildal, J., Subramanian, S. and Hornbæk, K. (2015) ‘Opportunities and challenges for data physicalization’, Proceedings of the 33rd Annual ACM Conference on Human Factors in Computing Systems, pp. 3227–3236. [DOI](https://doi.org/10.1145/2702123.2702180)

Kritzinger, W., Karner, M., Traar, G., Henjes, J. and Sihn, W. (2018) ‘Digital Twin in manufacturing: A categorical literature review and classification’, IFAC-PapersOnLine, 51(11), pp. 1016–1022. [DOI](https://doi.org/10.1016/j.ifacol.2018.08.474)

Lee, B., Sedlmair, M. and Schmalstieg, D. (2024) ‘Design patterns for situated visualization in augmented reality’, IEEE Transactions on Visualization and Computer Graphics, 30(1), pp. 1324–1335. [DOI](https://doi.org/10.1109/TVCG.2023.3327398)

London Stadium (n.d.) [London Stadium](https://www.london-stadium.com/index.html). Accessed 31 December 2026.

Pattarawetwong, N., Savithi, C. and Suttidee, A. (2026) ‘Toward an integrated IoT–edge computing framework for smart stadium development’, Journal of Sensor and Actuator Networks, 15(1), 15. [DOI](https://doi.org/10.3390/jsan15010015)

Sports Grounds Safety Authority (2021) [Event Safety Management, Annex B: Exercise planning](https://sgsa.org.uk/wp-content/uploads/2024/02/Annex-B-Exercise-planning.pdf), Supplementary Guidance 03, §B1.4 and pp. 12–13. Accessed 31 December 2026.

Steinberg, J. (2026) [West Ham fan turnout against Nottingham Forest almost half official attendance](https://www.theguardian.com/football/2026/jan/07/west-ham-official-attendance-nottingham-forest-london-stadium), The Guardian, 7 January. Accessed 30 December 2026.

West Ham United (2022) [Important supporter update – capacity increase, West Stand reconfiguration & 2022/23 ticketing](https://www.whufc.com/en/news/important-supporter-update-capacity-increase-west-stand-reconfiguration-202223-ticketing). Accessed 30 December 2026.

West Ham United (2025) First Time Fan Guide 2025/26, p. 12, ‘Home Supporters Sections’. Available via [Fan Information Guides](https://www.whufc.com/en/fans/fan-information-guides). Accessed 31 December 2026.

Willett, W., Jansen, Y. and Dragicevic, P. (2017) ‘Embedded data representations’, IEEE Transactions on Visualization and Computer Graphics, 23(1), pp. 461–470. [DOI](https://doi.org/10.1109/TVCG.2016.2598608)

Yaseen, S., Al-Habaibeh, A., Su, D. and Otham, F. (2013) ‘Real-time crowd density mapping using a novel sensory fusion model of infrared and visual systems’, Safety Science, 57, pp. 313–325. [DOI](https://doi.org/10.1016/j.ssci.2013.03.007)

## License

The repository retains the [MIT licence](https://github.com/YMNKTD/Stadium-Pulse/blob/main/LICENSE) credited to CE-SDV (2024). Third-party photographs and club artwork retain their respective rights.
