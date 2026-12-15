import { Quaternion } from "@babylonjs/core/Maths/math.vector";

import { createScene } from "./createScene.js";

import { createContent } from "./createContent.js"; 

import { createMQTTController } from "./mqttController.js";

import { Color3 } from "@babylonjs/core/Maths/math.color";



import {
    Tools,
    Axis,
    Animation,
    SineEase,
    EasingFunction
}
from "@babylonjs/core";

import {
    initGestureManager,
    setGestureTarget,
    clearGestureTarget
} from "./gesturesManager.js";

// Keep a reference to the running Babylon.js application
  let application = null;
// Prevent the scene from being created more than once.
  let started = false;

//Controls if gestures have been enabled or not 
  let gesturesEnabled = false;
//Object currently controlled by gestures
  let gesturesTarget = null;

export function createImageTargetPipeline({
    imageTargets
}) {
    // Keep a reference to the running Babylon.js application
    let application = null;
    // Prevent the scene from being created more than once.
    let started = false;

    async function startScene() {
        // Get the canvas defined in index.html
        const canvas =
            document.getElementById("renderCanvas");

        if (!canvas) {
            throw new Error(
                'Canvas with ID "renderCanvas" was not found.'
            );
        }
    
        // Create the Babylon.js engine, scene and camera
        application = await createScene({
            canvas,
            imageTargets
        });

        //this is same as const scene = application.scene
        const {
            scene,
            engine,
            camera
        } = application;
    
        // The scene is ready to be passed to createContent.js for creating the models and materials
        const content = await createContent(scene);

        // Get the scene objects controlled by image tracking
        const {
            originModel,
            // selectedMeshes,
            // pulseMaterial
        } = content;
        const targetRotationOffset =
            Quaternion.RotationAxis(Axis.Y, -Math.PI / 2).multiply(
                    Quaternion.RotationAxis(Axis.Z, Math.PI / 6)
                ).multiply(
                    Quaternion.RotationAxis(Axis.X, Math.PI / 6)
                );

        const mqttBrokerAddress =
            import.meta.env.VITE_MQTT_BROKER_ADDRESS;
        if (!mqttBrokerAddress) {
            throw new Error(
                "Missing VITE_MQTT_BROKER_ADDRESS in the environment."
            );
        }

        const mqttSubscriber = createMQTTController({
            brokerAddress: mqttBrokerAddress
        });

        const mqttPublisher = createMQTTController({
            autoConnect: false
        });

        // Add a click event listener to the Connect button.
        // When pressed, the application will attempt to establish
        // a new MQTT connection using the values entered in the form.
//         document.getElementById("mqtt-connect")
//             .addEventListener("click", () => {

//                 // Update the interface while the connection is being established
//                 updateStatus("connecting");

//         // Read the broker address, username and password
//         // from the form and use them to connect
//                 mqttPublisher.connect(
//                     document.getElementById("mqtt-broker").value,
//                     document.getElementById("mqtt-user").value,
//                     document.getElementById("mqtt-password").value,
//                     {
//                         // When Connection successful
//                         onConnect: () => updateStatus("connected"),

//                         // When Connection closed
//                         onDisconnect: () => updateStatus("disconnected"),

//                         // When Connection error
//                         onError: () => updateStatus("disconnected")
//                     }
//                 );
//             });


// // Disconnect from the MQTT broker when requested by the user
// document.getElementById("mqtt-disconnect")
//     .addEventListener("click", () => {

//         mqttPublisher.disconnect();
//         // Update the user interface
//         updateStatus("disconnected");
//     });


//     // Updates the visual connection status shown in the menu.
//     // The status can be "connecting", "connected" or "disconnected"
//     function updateStatus(status) {
//         const statusElement = document.getElementById("mqtt-status");
//         // Exit if the status indicator is not available
//         if (!statusElement) {
//             return;
//         }
//         const label = statusElement.querySelector(".mqtt-label");

//         // Remove any previously applied status class
//         statusElement.classList.remove(
//             "connected",
//             "disconnected",
//             "connecting"
//         );

//     // Apply the new status class. This can be used by CSS
//     // to change colours, icons or other visual indicators.
//         statusElement.classList.add(status);

//         // Display a readable version of the status text,
//         // for example "Connected" instead of "connected". So yes, this just make the capital letter
//         label.textContent =
//             status.charAt(0).toUpperCase() +
//             status.slice(1);
//     }


        gesturesTarget = originModel.getChildTransformNodes()[0];
        initGestureManager(
            canvas,
            console.log("Gesture manager initialised")
        );
         document.getElementById("gestures-toggle")
            .addEventListener("change", (event) => {
                gesturesEnabled = event.target.checked;
                if (
                    gesturesEnabled &&
                    gesturesTarget &&
                    originModel.isEnabled()
                ) {
                    setGestureTarget(gesturesTarget);
                }
                else {
                    clearGestureTarget();
                }
        });


        const rowCounts = new Map([
            [1, 8],
            [2, 6],
            [3, 10]
        ]);
        const rowOffsets = new Map([
            [1, 0],
            [2, 8],
            [3, 14]
        ]);
        const rowNamePattern =
            /^Clone of L([1-3])_(?:[NEWS]|NE|NW|SE|SW)_R(\d+)(?:$|[^0-9])/i;
        const entranceMeshLetters = ["A", "C", "E", "G", "J"];
        const meshMaterials = new WeakMap();
        const unfilledColor = new Color3(1, 1, 1);
        const maxCapacity = 62500;
        const capacityProgress =
            document.getElementById("stadium-capacity-progress");
        const capacityLabel =
            document.getElementById("stadium-capacity-label");
        const stadiumDashboard =
            document.getElementById("stadium-dashboard");
        const dashboardCurrentTime =
            document.getElementById("dashboard-current-time");
        const dashboardDragHandle =
            document.getElementById("dashboard-drag-handle");
        const dashboardReopenHandle =
            document.getElementById("dashboard-reopen-handle");
        const entranceGauges = new Map(
            Array.from(
                document.querySelectorAll(".entrance-gauge"),
                gauge => [gauge.dataset.entrance, gauge]
            )
        );
        function updateDashboardTime(value) {
            if (value === undefined || value === null || value === "") {
                return;
            }

            const simulatedTime = String(value);
            dashboardCurrentTime.textContent =
                `Simulated time: ${simulatedTime}`;
        }

        let dashboardDragStartY = null;
        let dashboardDragDistance = 0;
        let ignoreDashboardClick = false;
        let reopenDragStartY = null;
        let reopenDragDistance = 0;
        let ignoreReopenClick = false;

        function showDashboard() {
            stadiumDashboard.classList.remove("hidden", "dismissed");
            stadiumDashboard.style.removeProperty("transform");
            dashboardReopenHandle.classList.add("hidden");
        }

        function dismissDashboard() {
            stadiumDashboard.classList.add("dismissed");
            dashboardReopenHandle.classList.remove("hidden");
        }

        dashboardDragHandle.addEventListener("pointerdown", event => {
            dashboardDragStartY = event.clientY;
            dashboardDragDistance = 0;
            dashboardDragHandle.setPointerCapture(event.pointerId);
            stadiumDashboard.classList.add("dragging");
        });

        dashboardDragHandle.addEventListener("pointermove", event => {
            if (dashboardDragStartY === null) return;

            dashboardDragDistance = Math.max(
                0,
                event.clientY - dashboardDragStartY
            );
            stadiumDashboard.style.transform =
                `translate(-50%, ${dashboardDragDistance}px)`;
        });

        function finishDashboardDrag() {
            if (dashboardDragStartY === null) return;

            ignoreDashboardClick = dashboardDragDistance > 5;
            dashboardDragStartY = null;
            stadiumDashboard.classList.remove("dragging");
            stadiumDashboard.style.removeProperty("transform");

            if (dashboardDragDistance >= 80) {
                dismissDashboard();
            }
            dashboardDragDistance = 0;
        }

        dashboardDragHandle.addEventListener("pointerup", finishDashboardDrag);
        dashboardDragHandle.addEventListener("pointercancel", finishDashboardDrag);
        dashboardDragHandle.addEventListener("click", () => {
            if (ignoreDashboardClick) {
                ignoreDashboardClick = false;
                return;
            }
            dismissDashboard();
        });

        dashboardReopenHandle.addEventListener("pointerdown", event => {
            reopenDragStartY = event.clientY;
            reopenDragDistance = 0;
            dashboardReopenHandle.setPointerCapture(event.pointerId);
            dashboardReopenHandle.classList.add("dragging");
        });

        dashboardReopenHandle.addEventListener("pointermove", event => {
            if (reopenDragStartY === null) return;

            reopenDragDistance = Math.max(
                0,
                reopenDragStartY - event.clientY
            );
            dashboardReopenHandle.style.transform =
                `translate(-50%, -${reopenDragDistance}px)`;
        });

        function finishDashboardReopenDrag() {
            if (reopenDragStartY === null) return;

            ignoreReopenClick = reopenDragDistance > 5;
            reopenDragStartY = null;
            dashboardReopenHandle.classList.remove("dragging");
            dashboardReopenHandle.style.removeProperty("transform");

            if (reopenDragDistance >= 80) {
                showDashboard();
            }
            reopenDragDistance = 0;
        }

        dashboardReopenHandle.addEventListener(
            "pointerup",
            finishDashboardReopenDrag
        );
        dashboardReopenHandle.addEventListener(
            "pointercancel",
            finishDashboardReopenDrag
        );
        dashboardReopenHandle.addEventListener("click", () => {
            if (ignoreReopenClick) {
                ignoreReopenClick = false;
                return;
            }
            showDashboard();
        });

        function setMeshColor(mesh, color) {
            if (!mesh.material) return;

            let material = meshMaterials.get(mesh);
            if (!material) {
                material = mesh.material.clone(
                    `${mesh.material.name}_${mesh.name}`
                );
                if (!material) return;

                mesh.material = material;
                meshMaterials.set(mesh, material);
            }

            if ("albedoColor" in material) {
                material.albedoColor = color.clone();
            } else if ("diffuseColor" in material) {
                material.diffuseColor = color.clone();
            }
        }

        function setRowFill(value) {
            const capacity = Number(value);
            if (!Number.isFinite(capacity)) {
                console.warn("Ignoring invalid capacity value:", value);
                return;
            }

            // Map the capacity range 0-62500 onto the 24 rows, from L1 to L3.
            const boundedCapacity = Math.max(0, Math.min(maxCapacity, capacity));
            const filledRowCount = Math.floor(
                (boundedCapacity / maxCapacity) * 24
            );
            capacityProgress.value = boundedCapacity;
            capacityLabel.textContent =
                `${Math.round(boundedCapacity).toLocaleString()} / ` +
                `${maxCapacity.toLocaleString()}`;

            for (const mesh of originModel.getChildMeshes()) {
                const match = mesh.name.match(rowNamePattern);
                if (!match || !mesh.material) continue;

                const level = Number(match[1]);
                const rowNumber = Number(match[2]);
                const levelRowCount = rowCounts.get(level);
                if (rowNumber < 1 || rowNumber > levelRowCount) continue;

                const rowIndex = rowOffsets.get(level) + rowNumber - 1;
                const color =
                    rowIndex < filledRowCount
                        ? Color3.FromHSV((1 - rowIndex / 23) * 245, 1, 0.5)
                        : unfilledColor;

                setMeshColor(mesh, color);
            }
        }

        function setEntranceCrowdedness(entranceNumber, value) {
            const crowdedness = Number(value);
            if (!Number.isFinite(crowdedness)) {
                console.warn(
                    `Ignoring invalid crowdedness for entrance ${entranceNumber}:`,
                    value
                );
                return;
            }

            const percent = Math.max(0, Math.min(100, crowdedness));
            const color = new Color3(percent / 100, 1 - percent / 100, 0);
            const entranceId = String(entranceNumber).padStart(2, "0");
            const gauge = entranceGauges.get(entranceId);
            if (gauge) {
                const red = Math.round((percent / 100) * 255);
                const green = 255 - red;
                gauge.style.setProperty("--gauge-percent", `${percent}%`);
                gauge.style.setProperty(
                    "--gauge-color",
                    `rgb(${red}, ${green}, 0)`
                );
                gauge.querySelector("span").textContent =
                    `${Math.round(percent)}%`;
                gauge.setAttribute(
                    "aria-label",
                    `Entrance ${entranceId}: ${percent}% crowded`
                );
            }

            const meshLetter = entranceMeshLetters[entranceNumber - 1];
            if (!meshLetter) {
                console.warn(`Unknown entrance number: ${entranceNumber}`);
                return;
            }
            const pattern = new RegExp(
                `(?:^|[^A-Z0-9])LED_Diffuser_${meshLetter}(?:$|[^A-Z0-9])`,
                "i"
            );
            const meshes = originModel.getChildMeshes()
                .filter(mesh => pattern.test(mesh.name));

            if (meshes.length === 0) {
                console.warn(`No LED_Diffuser_${meshLetter} mesh found.`);
                return;
            }

            for (const mesh of meshes) {
                setMeshColor(mesh, color);
            }
        }

        const stadiumTopic = "student/CASA0019/stadium/stadium_01";
        const entranceTopics = Array.from(
            { length: 5 },
            (_, index) =>
                `student/CASA0019/stadium/entrances/stadium_entrance_0${String(index + 1)}`
        );
        let stadiumTopicsSubscribed = false;

        function subscribeToStadiumTopics() {
            if (stadiumTopicsSubscribed) return;

            mqttSubscriber.subscribeToTopic(
                [stadiumTopic, ...entranceTopics],
                (topic, payload) => {
                    let data;
                    try {
                        data = JSON.parse(payload);
                    } catch {
                        console.warn(
                            `Ignoring invalid MQTT JSON from ${topic}:`,
                            payload
                        );
                        return;
                    }

                    if (!data || typeof data !== "object") {
                        console.warn(
                            `Ignoring invalid MQTT payload from ${topic}:`,
                            payload
                        );
                        return;
                    }

                    updateDashboardTime(data.time);

                    if (
                        topic === stadiumTopic ||
                        topic.startsWith(`${stadiumTopic}/`)
                    ) {
                        setRowFill(data.capacity);
                        return;
                    }

                    const entranceMatch =
                        topic.match(/\/stadium_entrance_(0[1-5])(?:\/|$)/i);
                    if (entranceMatch) {
                        setEntranceCrowdedness(
                            Number(entranceMatch[1]),
                            data.crowdedness_percent
                        );
                    }
                }
            );
            stadiumTopicsSubscribed = true;
        }

        // Run once when an image target is detected
        scene.onXrImageFoundObservable.add(event => {
            
            console.log("Image target found:", event.name);
            document.getElementById("onboarding-panel").classList.add("hidden");

            if (event.name === "target-image2") {
                showDashboard();
                subscribeToStadiumTopics();
            }

        // Show the model when the first target is found
            if (event.name === "target-image") {
                subscribeToStadiumTopics();
                document.getElementById("stadium-dashboard")
                    .classList.add("hidden");
                stadiumDashboard.classList.remove("dismissed");
                dashboardReopenHandle.classList.add("hidden");
                originModel.setEnabled(true);
                if (gesturesEnabled){
                    setGestureTarget(gesturesTarget);
                }
            }
        });

        // Run continuously while an image target is tracked
        scene.onXrImageUpdatedObservable.add(event => {
            // Only the first target controls the model position
            if (event.name !== "target-image") {
                return;
            }
            
            // Move the content to the tracked image position
            originModel.position.set(
                event.position.x,
                event.position.y,
                event.position.z
            );
        
            const trackedRotation = new Quaternion(
                event.rotation.x,
                event.rotation.y,
                event.rotation.z,
                event.rotation.w
            );
            originModel.rotationQuaternion =
                trackedRotation.multiply(targetRotationOffset);

            // Scale the content relative to the physical image target
            originModel.scaling.set(3,3,3);
        });

       // Run when an image target is no longer visible
        scene.onXrImageLostObservable.add(event => {
            console.log("Image target lost:", event.name);
            document.getElementById("onboarding-panel").classList.remove("hidden")
            if (event.name === "target-image2") {
                stadiumDashboard.classList.add("hidden");
                stadiumDashboard.classList.remove("dismissed");
                dashboardReopenHandle.classList.add("hidden");
            }
        // Hide the model when the first target is lost
            if (event.name === "target-image") {
                originModel.setEnabled(false);
                //Remove the active gesture target when the image is no longer detected
                clearGestureTarget();
            }
        });
    }
    
    // Called by 8th Wall when the camera pipeline starts
    async function onStart() {
        if (started) {
            return;
        }

        started = true;

        try {
            await startScene();

            // The AR experience is ready and running
            document.getElementById("onboarding-panel").classList.remove("hidden");
            document.getElementById("top-bar").classList.remove("hidden");

            //Add the new menu elements
            document.getElementById("menu-button").classList.remove("hidden");
            document.getElementById("menu-panel").classList.remove("hidden");
        } catch (error) {
            console.error(
                "Failed to create the XR scene:",
                error
            );
        
            // Display the default 8th Wall error screen
            XRExtras?.RuntimeError
                ?.showRuntimeError?.();
        }
    }
    
    // Return the custom 8th Wall camera pipeline module
    return {
        name: "image-target-babylon",
        onStart
    };
}