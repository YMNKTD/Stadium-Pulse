import Hammer from "hammerjs";
import { Quaternion, Axis } from "@babylonjs/core";

// Stores the currently selected mesh
let target = null;
// Stores the Hammer.js gesture manager instance
let hammer = null;

export function initGestureManager(canvas) {
  
  // Create a Hammer.js manager attached to the canvas
    hammer = new Hammer.Manager(canvas);

    //Pan gesture used for rotating the object around X and Y axis
    const pan = new Hammer.Pan({
        threshold: 0,
        pointers: 1 //finger
    });

// Pinch gesture used for scaling
    const pinch = new Hammer.Pinch({
        threshold: 0,
        pointers:2 //fingers
    });


// Rotation gesture used to rotate the object around Z axis
    const rotate = new Hammer.Rotate({
        threshold: 0,
        pointers:2 //fingers
    });

    hammer.add([pinch, rotate, pan]);

// Allow pinch and rotate to be recognised simultaneously
    pinch.recognizeWith(rotate);
    rotate.recognizeWith(pinch);

// --------------------------------------------------
// SCALING
// --------------------------------------------------

    let startScale = null;
    let panStartQuat = null;
    let panStartX = 0;
    let panStartY = 0;
// Store the object's scale when the gesture begins
hammer.on("pinchstart", () => {

    if (!target) return;

    startScale = target.scaling.clone();

});

hammer.on("panstart", (ev) =>{
    if (!target) return;
    
    panStartQuat = target.rotationQuaternion.clone();
    panStartX = ev.deltaX;
    panStartY = ev.deltaY;
})

// Apply the scaling factor while pinching
   hammer.on("pinchmove", (ev) => {

    if (!target) return;

    const factor = ev.scale;

    target.scaling.set(
        startScale.x * factor,
        startScale.y * factor,
        startScale.z * factor
    );
});

// --------------------------------------------------
// ROTATION
// --------------------------------------------------
let startQuat = null;
let gestureStartRotation = 0;

// Save the initial rotation when the gesture starts
    hammer.on("rotatestart", (ev) => {

    if (!target) return;

    startQuat = target.rotationQuaternion.clone();

    gestureStartRotation = ev.rotation;
});
// Rotate the object around the X and Y axes
   hammer.on("panmove", (ev) => {
    if (!target || !panStartQuat) return;

    const sensitivity = 0.01; // Adjust this value to control rotation speed
    const yaw = Quaternion.RotationAxis(
        Axis.Y,
        (panStartX - ev.deltaX) * sensitivity
    );

    const pitch = Quaternion.RotationAxis(
        Axis.X,
        (panStartY - ev.deltaY) * sensitivity
    );

    target.rotationQuaternion = panStartQuat.multiply(yaw).multiply(pitch);

    });
// Rotate the object around the Z-axis
   hammer.on("rotatemove", (ev) => {

    if (!target || !startQuat) return;

    const deltaAngle =
        ev.rotation - gestureStartRotation;

    const deltaQuat =
        Quaternion.RotationAxis(
            Axis.Z,
            deltaAngle * Math.PI / -180
        );
        

    target.rotationQuaternion =
        startQuat.multiply(deltaQuat);
});
}

/**
* Sets the mesh that will respond to gestures.
* Usually called after the mesh has been selected.
*/
export function setGestureTarget(mesh) {
    target = mesh;
}

/**
* Removes the current gesture target.
* Subsequent gestures will have no effect.
*/
export function clearGestureTarget() {
    target = null;
}