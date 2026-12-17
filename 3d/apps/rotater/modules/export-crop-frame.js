export function computeExportCropFrameRect({
    viewportWidth,
    viewportHeight,
    targetAspect = 1,
    uiScale = 0.82,
    cachedVerticalScale = null,
} = {}) {
    const safeW = Math.max(1, Number(viewportWidth) || 1);
    const safeH = Math.max(1, Number(viewportHeight) || 1);
    const safeAspect = Math.max(1e-6, Number(targetAspect) || 1);
    const safeUiScale = Math.min(1, Math.max(1e-6, Number(uiScale) || 0.82));
    const maxW = safeW * safeUiScale;
    const maxH = safeH * safeUiScale;

    const preserveCachedScale = (
        typeof cachedVerticalScale === 'number'
        && Number.isFinite(cachedVerticalScale)
        && cachedVerticalScale > 0
    );

    let frameH = preserveCachedScale
        ? safeH * cachedVerticalScale
        : maxW / safeAspect;
    let frameW = frameH * safeAspect;

    if (!preserveCachedScale && frameH > maxH) {
        frameH = maxH;
        frameW = frameH * safeAspect;
    }

    const fitScale = Math.min(1, maxW / Math.max(1e-6, frameW), maxH / Math.max(1e-6, frameH));
    const sw = Math.min(safeW, Math.max(2, Math.round(frameW * fitScale)));
    const sh = Math.min(safeH, Math.max(2, Math.round(frameH * fitScale)));
    const sx = Math.floor((safeW - sw) / 2);
    const sy = Math.floor((safeH - sh) / 2);

    return { sx, sy, sw, sh };
}
