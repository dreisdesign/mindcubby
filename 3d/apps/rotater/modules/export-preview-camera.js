export function ensureAndConfigureExportPreviewCameraController({
    previewCam,
    createPerspectiveCamera,
    sourceCamera,
    pxW,
    pxH,
    exportFrameEnabled,
    getOrbitFrameState,
    setCameraFromOrbitState,
    exportCamState,
} = {}) {
    let cam = previewCam;
    if (!cam) {
        cam = createPerspectiveCamera?.();
    }
    if (!cam || !sourceCamera) return cam;

    // Match preview camera projection to the active viewport camera.
    cam.fov = sourceCamera.fov;
    cam.near = sourceCamera.near;
    cam.far = sourceCamera.far;
    cam.up.copy(sourceCamera.up);
    cam.aspect = pxW / pxH;
    cam.updateProjectionMatrix();

    if (exportFrameEnabled) {
        const liveState = getOrbitFrameState();
        const dist = (
            typeof exportCamState?.exportCamDist === 'number'
            && Number.isFinite(exportCamState.exportCamDist)
            && exportCamState.exportCamDist > 0
        ) ? exportCamState.exportCamDist : liveState.dist;
        const elev = (
            typeof exportCamState?.exportCamElev === 'number'
            && Number.isFinite(exportCamState.exportCamElev)
        ) ? exportCamState.exportCamElev : liveState.elev;
        const zoom = (
            typeof exportCamState?.exportCamZoom === 'number'
            && Number.isFinite(exportCamState.exportCamZoom)
            && exportCamState.exportCamZoom > 0
        ) ? exportCamState.exportCamZoom : (sourceCamera.zoom || 1);

        setCameraFromOrbitState(cam, liveState.target, dist, elev, liveState.az);
        cam.zoom = zoom;
        cam.updateProjectionMatrix();
    } else {
        const { target, dist: liveDist, elev: liveElev, az } = getOrbitFrameState();
        setCameraFromOrbitState(cam, target, liveDist, liveElev, az);
        cam.zoom = sourceCamera.zoom || 1;
        cam.updateProjectionMatrix();
    }

    return cam;
}
