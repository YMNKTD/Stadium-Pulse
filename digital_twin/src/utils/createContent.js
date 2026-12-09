import { Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";

import { LoadAssetContainerAsync } from "@babylonjs/core/Loading/sceneLoader";
import "@babylonjs/loaders/glTF";

export async function createContent(scene) {

// --------------------------------------------------
// Model to place
// --------------------------------------------------
    // Root node for content attached to the main image target
    const originModel = new TransformNode("anchorModel", scene);
    originModel.setEnabled(false);

    // Load the model without adding its original meshes directly to the scene
    const dataDevice = await LoadAssetContainerAsync(
        "./londonstadium.glb",
        scene
    );

    const instance = dataDevice.instantiateModelsToScene();

    const modelRoot = instance.rootNodes[0];

    if (!modelRoot) {
        throw new Error("The imported model has no root node.");
    }
    
    modelRoot.parent = originModel;

    // Rotate the model to align with the image (use the BabylonJS Sandbox to find out the right rotation)
    // Radians 0° = 0 | 45°  = Math.PI / 4 | 90°  = Math.PI / 2 | 180° = Math.PI | 270° = Math.PI * 1.5 | 360° = Math.PI * 2
    modelRoot.rotationQuaternion = Quaternion.RotationYawPitchRoll(
        Math.PI / 4,
        0,
        Math.PI * 2
    )


// --------------------------------------------------
// Lights
// --------------------------------------------------
    const hemisphericLight = new HemisphericLight(
        "hemisphericLight",
        new Vector3(0, 1, 0),
        scene
    );

    hemisphericLight.intensity = 1;

    const directionalLight = new DirectionalLight(
        "directionalLight",
        new Vector3(1, -2, -1),
        scene
    );

    directionalLight.intensity = 1;

// Return the objects needed by the tracking module
    return {
        originModel
    };
}