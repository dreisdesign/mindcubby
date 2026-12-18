function parseHexColor(value) {
    if (typeof value !== 'string') return null;
    const match = value.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (!match) return null;
    const raw = match[1].length === 3
        ? [...match[1]].map((char) => `${char}${char}`).join('')
        : match[1];
    return [
        parseInt(raw.slice(0, 2), 16),
        parseInt(raw.slice(2, 4), 16),
        parseInt(raw.slice(4, 6), 16),
    ];
}

function getRelativeLuminance(value) {
    const rgb = parseHexColor(value);
    if (!rgb) return null;
    const [red, green, blue] = rgb.map((channel) => {
        const normalized = channel / 255;
        return normalized <= 0.04045
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);
}

export function shouldUseThumbnailContrastMat({
    modelColor,
    surfaceColor = '#ffffff',
} = {}) {
    const modelLuminance = getRelativeLuminance(modelColor);
    const surfaceLuminance = getRelativeLuminance(surfaceColor);
    if (modelLuminance === null || surfaceLuminance === null) return false;

    const contrastRatio = (
        Math.max(modelLuminance, surfaceLuminance) + 0.05
    ) / (
        Math.min(modelLuminance, surfaceLuminance) + 0.05
    );

    return (
        modelLuminance >= 0.55
        && surfaceLuminance >= 0.55
        && contrastRatio < 1.8
    );
}
