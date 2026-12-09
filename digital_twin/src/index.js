import "./style.css";
import "./stylemenu.css";
import { loadImageTargetsFromJson }
    from "./utils/imageTargets.js";

import { createImageTargetPipeline }
    from "./utils/imageTargetPipeline.js";

// Main entry point for the AR application
async function startApplication() {
    try {
        // 1st Load the image-target definitions from the public folder
        const imageTargets =
            await loadImageTargetsFromJson(
                "./targets/image-targets.json"
            );

        //Use the first image target as the entry point to the AR experience and add it as a thumbnail of the onboarding
        document.getElementById("target-preview").src = imageTargets[0].imagePath;

        // Configure image tracking before starting the camera pipeline
        XR8.XrController.configure({
            imageTargetData: imageTargets, // Provide the targets that the application can recognise
            disableWorldTracking: true // Disable world tracking because this example only uses images. Also needed on desktop
        });

        // Register the 8th Wall and custom pipeline modules
        XR8.addCameraPipelineModules([
            XR8.XrController.pipelineModule(), // Provide image-target tracking events
            XRExtras.AlmostThere.pipelineModule(), // Display browser compatibility instructions
            XRExtras.Loading.pipelineModule(), // Display a loading screen while the experience starts
            XRExtras.RuntimeError.pipelineModule(), // Display an error message if the experience cannot start

            // 2nd pass the imageTargets to the ImageTartgetPipeline (here the Babylon.js scene will be created and target behaviour handleded
            createImageTargetPipeline({
                imageTargets
            })
        ]);

        // Start the 8th Wall camera pipeline
        XR8.run({
            // Get the canvas defined in index.html
            canvas: document.getElementById("renderCanvas"),
            allowedDevices:XR8.XrConfig.device().ANY
        });
    } catch (error) {
        console.error(
            "Failed to start the AR application:",
            error
        );

        XRExtras?.RuntimeError
            ?.showRuntimeError?.();
    }
}

// Start immediately if XR8 is ready
// Otherwise, wait for the 8th Wall library to finish loading
if (window.XR8) {
    startApplication();
} else {
    window.addEventListener(
        "xrloaded",
        startApplication,
        { once: true }
    );
}