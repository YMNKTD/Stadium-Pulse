import { Engine } from "@babylonjs/core/Engines/engine";
import { Scene } from "@babylonjs/core/scene";
import { FreeCamera } from "@babylonjs/core/Cameras/freeCamera";
import {
    Vector3,
    Quaternion,
    Matrix
} from "@babylonjs/core/Maths/math.vector";
import { Observable } from "@babylonjs/core/Misc/observable";
import * as TWEEN from "@tweenjs/tween.js";

// 8th Wall expects these classes under the BABYLON namespace
window.BABYLON = {
    Engine,
    Scene,
    FreeCamera,
    Vector3,
    Quaternion,
    Observable,
    Matrix
};

// Create the Babylon.js engine, scene and camera
export async function createScene({
    canvas,
    imageTargets
}) {
    
  const engine = new Engine(canvas, true);
  const scene = new Scene(engine);
  const camera = new FreeCamera(
        "camera",
        new Vector3(0, 0, 0),
        scene
    );

    // Allow AR content to appear close to the camera
    camera.minZ = 0.01;

    // Configure the camera and image-target tracking
    const runConfig = {
        cameraConfig: XR8.XrConfig.camera().BACK, // Use the rear camera on mobile devices
        allowedDevices: XR8.XrConfig.device().ANY, // Also allow testing with a desktop or laptop webcam
        imageTargetData: imageTargets, // Provide the image-target definitions loaded from the JSON file
        scale: "absolute", // Return tracking positions and target sizes in metres
        verbose: true // Show additional debugging information during development
    };
    
    // Connect the Babylon.js camera to 8th Wall
    const xrCameraBehaviour =
        XR8.Babylonjs.xrCameraBehavior(runConfig);

    camera.addBehavior(xrCameraBehaviour);

    // Render the scene continuously
    engine.runRenderLoop(() => {
        TWEEN.update();
        scene.render();
    });
    
    // Keep the canvas matched to the browser window size
    const resize = () => engine.resize();

    window.addEventListener("resize", resize);

    // Return the engine, scene and camera to be use by the imageTargetPipeline 
    return {
        engine,
        scene,
        camera,

    // Remove listeners and release Babylon.js resources
        dispose() {
            window.removeEventListener("resize", resize);
            scene.dispose();
            engine.dispose();
        }
    };
}