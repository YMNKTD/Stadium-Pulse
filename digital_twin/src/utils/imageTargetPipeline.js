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
        document.getElementById("mqtt-connect")
            .addEventListener("click", () => {

                // Update the interface while the connection is being established
                updateStatus("connecting");

        // Read the broker address, username and password
        // from the form and use them to connect
                mqttPublisher.connect(
                    document.getElementById("mqtt-broker").value,
                    document.getElementById("mqtt-user").value,
                    document.getElementById("mqtt-password").value,
                    {
                        // When Connection successful
                        onConnect: () => updateStatus("connected"),

                        // When Connection closed
                        onDisconnect: () => updateStatus("disconnected"),

                        // When Connection error
                        onError: () => updateStatus("disconnected")
                    }
                );
            });


// Disconnect from the MQTT broker when requested by the user
document.getElementById("mqtt-disconnect")
    .addEventListener("click", () => {

        mqttPublisher.disconnect();
        // Update the user interface
        updateStatus("disconnected");
    });


    // Updates the visual connection status shown in the menu.
    // The status can be "connecting", "connected" or "disconnected"
    function updateStatus(status) {
        const statusElement = document.getElementById("mqtt-status");
        // Exit if the status indicator is not available
        if (!statusElement) {
            return;
        }
        const label = statusElement.querySelector(".mqtt-label");

        // Remove any previously applied status class
        statusElement.classList.remove(
            "connected",
            "disconnected",
            "connecting"
        );

    // Apply the new status class. This can be used by CSS
    // to change colours, icons or other visual indicators.
        statusElement.classList.add(status);

        // Display a readable version of the status text,
        // for example "Connected" instead of "connected". So yes, this just make the capital letter
        label.textContent =
            status.charAt(0).toUpperCase() +
            status.slice(1);
    }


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
        const rowMaterials = new WeakMap();
        const unfilledColor = new Color3(1, 1, 1);
        const maxCapacity = 68013;

        function setRowFill(value) {
            const capacity = Number(value);
            if (!Number.isFinite(capacity)) {
                console.warn("Ignoring invalid capacity value:", value);
                return;
            }

            // Map the capacity range 0-68013 onto the 24 rows, from L1 to L3.
            const boundedCapacity = Math.max(0, Math.min(maxCapacity, capacity));
            const filledRowCount = Math.floor(
                (boundedCapacity / maxCapacity) * 24
            );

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

                let material = rowMaterials.get(mesh);
                if (!material) {
                    material = mesh.material.clone(
                        `${mesh.material.name}_${mesh.name}`
                    );
                    if (!material) continue;

                    mesh.material = material;
                    rowMaterials.set(mesh, material);
                }

                if ("albedoColor" in material) {
                    material.albedoColor = color.clone();
                }
            }
        }

        // Run once when an image target is detected
        scene.onXrImageFoundObservable.add(event => {
            
            console.log("Image target found:", event.name);
            document.getElementById("onboarding-panel").classList.add("hidden");

        // Show the model when the first target is found
            if (event.name === "target-image") {
                originModel.setEnabled(true);
                if (gesturesEnabled){
                    setGestureTarget(gesturesTarget);
                }
                mqttSubscriber.subscribeToTopic('student/zcabaxi/stadium/stadium_01',(topic,payload)=>{
                    let data;
                    try {
                        data = JSON.parse(payload);
                    } catch {
                        data = payload.trim();
                    }

                    const value =
                        data !== null && typeof data === "object"
                            ? data.capacity
                            : undefined;
                    const x = Number(value);
                    if (!Number.isFinite(x)) {
                        console.warn(
                            `Ignoring invalid row-fill MQTT value from ${topic}:`,
                            payload
                        );
                        return;
                    }
                    console.log(x);
                    setRowFill(x);
                });

                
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
        
            // Create a quaternion before applying the tracked rotation
            originModel.rotationQuaternion ??= new Quaternion();

            originModel.rotationQuaternion.set(
                event.rotation.x,
                event.rotation.y,
                event.rotation.z,
                event.rotation.w
            );

            // Scale the content relative to the physical image target
            originModel.scaling.set(3.5, 3.5, 3.5);
        });

       // Run when an image target is no longer visible
        scene.onXrImageLostObservable.add(event => {
            console.log("Image target lost:", event.name);
            document.getElementById("onboarding-panel").classList.remove("hidden")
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