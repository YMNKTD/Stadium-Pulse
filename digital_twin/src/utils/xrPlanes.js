import {
    PolygonMeshBuilder,
    Quaternion,
    Color3,
    Vector2,
    StandardMaterial
} from "@babylonjs/core";

// Required by PolygonMeshBuilder to triangulate polygon shapes
// https://doc.babylonjs.com/features/featuresDeepDive/mesh/creation/param/polyMeshBuilder
// Install with: npm install earcut

import earcut from 'earcut';

export function setupXRPlanes(xr, xrPlanes, scene) {
    // Associate each detected XR plane with its Babylon.js mesh
    const planes = new Map();

    function createPlaneMesh(plane, material = null) {
      // Ignore planes that do not yet have enough points
        if (!plane?.polygonDefinition || plane.polygonDefinition.length < 3) {
            return null;
        }
      
      // Convert the detected 3D points into a flat 2D polygon
        const points = plane.polygonDefinition
            .filter(Boolean)
            .map(point => new Vector2(point.x, point.z));
      
      // Close the polygon without changing the original plane data
        points.push(points[0].clone());

// Build a thin mesh from the detected boundary
        const builder = new PolygonMeshBuilder(
            `xr-plane-${plane.id}`,
            points,
            scene,
            earcut
        );

        const mesh = builder.build(false, 0.01);
      
      // Create a transparent material for newly detected planes
        if (!material) {
            material = new StandardMaterial(
                `xr-plane-material-${plane.id}`,
                scene
            );

            material.alpha = 0.5;
            material.diffuseColor = Color3.Random();
        }

        mesh.material = material;
        mesh.receiveShadows = true;
        mesh.rotationQuaternion = new Quaternion();

      // Match the mesh position and rotation to the detected surface
        plane.transformationMatrix.decompose(
            mesh.scaling,
            mesh.rotationQuaternion,
            mesh.position
        );

        plane.mesh = mesh;
        planes.set(plane.id, mesh);

        return mesh;
    }

    // Create a mesh when a new surface is detected
    xrPlanes.onPlaneAddedObservable.add(plane => {
        createPlaneMesh(plane);
    });

  // Rebuild the mesh when the detected surface changes
    xrPlanes.onPlaneUpdatedObservable.add(plane => {
        const oldMesh = planes.get(plane.id);
        const material = oldMesh?.material ?? null;

        oldMesh?.dispose(false, false);

        createPlaneMesh(plane, material);
    });

  // Remove the mesh when the surface is no longer detected
    xrPlanes.onPlaneRemovedObservable.add(plane => {
        const mesh = planes.get(plane.id);

        if (mesh) {
            mesh.dispose();
            planes.delete(plane.id);
        }

        plane.mesh = null;
    });
  
  // Clear meshes when a new XR session starts
    xr.baseExperience.sessionManager.onXRSessionInit.add(() => {
        planes.forEach(mesh => mesh.dispose());
        planes.clear();
    });
}