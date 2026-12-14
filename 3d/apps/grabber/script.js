const INDEXED_VALUE_KEYS = new Set([
    'additional_cooling_fan_speed',
    'dont_slow_down_outer_wall',
    'fan_max_speed',
    'fan_min_speed',
    'nozzle_temperature',
    'slow_down_for_layer_cooling',
]);

function escapeTableHtml(text) {
    return String(text ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatTableValue(key, value, filamentSlots = []) {
    if (INDEXED_VALUE_KEYS.has(key)) {
        const items = Array.isArray(value)
            ? value
            : typeof value === 'string' && value.includes(',')
                ? value.split(',').map(item => item.trim())
                : null;
        if (items?.length >= 2) {
            return items
                .map((item, index) => {
                    const slot = filamentSlots[index];
                    const label = slot
                        ? `${slot.kind} ${slot.index}${slot.name ? ` · ${slot.name}` : ''}`
                        : `Extruder ${index + 1}`;
                    let display = String(item);
                    if (key === 'dont_slow_down_outer_wall' || key === 'slow_down_for_layer_cooling') {
                        display = item === '1' ? 'Enabled' : item === '0' ? 'Disabled' : display;
                    } else if (key === 'additional_cooling_fan_speed'
                        || key === 'fan_max_speed'
                        || key === 'fan_min_speed') {
                        display = `${display}%`;
                    } else if (key === 'nozzle_temperature') {
                        display = `${display} °C`;
                    }
                    return `<div><strong>${escapeTableHtml(label)}:</strong> ${escapeTableHtml(display)}</div>`;
                })
                .join('');
        }
    }
    const api = window.GCODERPrintGuide;
    return escapeTableHtml(
        api?.formatValue
            ? api.formatValue(key, value, filamentSlots)
            : formatSettingValue(value)
    );
}

// Helper function to format setting values (handle arrays with context)
// usedExtruders parameter filters array values to only used indices
function formatSettingValue(value, usedExtruders = null) {
    // First, handle string values that contain commas (they represent arrays)
    if (typeof value === 'string' && value.includes(',') && usedExtruders && usedExtruders.length > 0) {
        const parts = value.split(',').map(v => v.trim());
        
        // Only filter if array has multiple elements (likely multi-extruder setting)
        if (parts.length > 1) {
            const beforeFilter = JSON.stringify(parts);
            const filtered = parts.filter((_, idx) => usedExtruders.includes(idx));
            
            if (filtered.length !== parts.length) {
                console.log(`[Grabber] Filtered string array from [${beforeFilter}] to [${JSON.stringify(filtered)}] using extruders [${usedExtruders}]`);
            }
            
            // If only one value remains after filtering, return it directly
            if (filtered.length === 1) {
                return formatSettingValue(filtered[0], usedExtruders);
            }
            
            // If nothing matched (error case), use original
            if (filtered.length === 0) {
                return value;
            }
            
            // Multiple values - return as comma-separated
            return filtered.join(', ');
        }
    }
    
    if (Array.isArray(value)) {
        if (value.length === 0) return '';
        
        // Filter to only used extruders if applicable (for multi-extruder settings)
        let displayValues = value;
        if (usedExtruders && usedExtruders.length > 0 && value.length > 1) {
            // Only filter if we have more array elements than used extruders
            // (suggests array is indexed by extruder number)
            const beforeFilter = JSON.stringify(value);
            displayValues = value.filter((_, idx) => usedExtruders.includes(idx));
            
            if (displayValues.length !== value.length) {
                console.log(`[Grabber] Filtered array from [${beforeFilter}] to [${JSON.stringify(displayValues)}] using extruders [${usedExtruders}]`);
            }
            
            // If filtering resulted in a single value, use it
            if (displayValues.length === 1) {
                return formatSettingValue(displayValues[0], usedExtruders);
            }
            // If filtering removed everything, fall back to original
            if (displayValues.length === 0) {
                displayValues = value;
            }
        }
        
        // For single-element arrays, just return the element
        if (displayValues.length === 1) {
            return formatSettingValue(displayValues[0], usedExtruders);
        }
        
        // For multi-element arrays, format as readable list
        // Check if all elements are numbers (common for temperature/speed arrays)
        const allNumbers = displayValues.every(v => !isNaN(parseFloat(v)));
        
        if (allNumbers) {
            // Format as comma-separated values
            const formatted = displayValues.map(v => {
                const num = parseFloat(v);
                return isNaN(num) ? v : num;
            }).join(', ');
            
            return formatted;
        }
        
        // For mixed content, format as JSON array for clarity
        return '[' + displayValues.map(v => formatSettingValue(v, usedExtruders)).join(', ') + ']';
    }
    if (typeof value === 'object' && value !== null) {
        // Only stringify complex objects, not simple values
        return JSON.stringify(value);
    }
    // Convert to string and return
    return String(value);
}

// Setting category mapping for hierarchical display
const SETTING_CATEGORIES = {
    'Filament': {
        'Temperature': ['nozzle_temperature', 'bed_temperature', 'first_layer_temperature'],
        'Cooling': ['additional_cooling_fan_speed', 'filament_cooling_moves', 'filament_cooling_initial_speed'],
        'Retraction': ['filament_retraction_speed', 'filament_z_hop', 'filament_z_hop_types'],
        'Flow & Pressure': ['filament_flow_ratio', 'filament_max_volumetric_speed', 'pressure_advance']
    },
    'Process': {
        'Layer': ['layer_height', 'first_layer_height', 'max_layer_height', 'min_layer_height'],
        'Walls': ['wall_loops', 'outer_wall_speed', 'inner_wall_speed', 'outer_wall_acceleration', 'precise_outer_wall', 'reduce_crossing_wall'],
        'Infill': ['infill_density', 'infill_pattern', 'sparse_infill_density'],
        'Top/Bottom': ['top_shell_layers', 'bottom_shell_layers', 'top_solid_infill_flow_ratio'],
        'Quality': ['elefant_foot_compensation', 'first_layer_flow_ratio', 'initial_layer_line_width'],
        'Features': ['extra_perimeters_on_overhangs', 'seam_position', 'brim_type', 'skirt_loops'],
        'Speed': ['full_fan_speed_layer', 'slow_down_layer_time']
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('fileInput');
    const fileNameDisplay = document.getElementById('fileName');
    const resultsSection = document.getElementById('resultsSection');
    const previewArea = document.getElementById('previewArea');
    const settingsArea = document.getElementById('settingsArea');
    const rawMarkdown = document.getElementById('rawMarkdown');
    const statusMessage = document.getElementById('statusMessage');

    const btnCopyRich = document.getElementById('btnCopyRich');
    const btnDownload = document.getElementById('btnDownload');
    const btnExportMarkdown = document.getElementById('btnExportMarkdown');
    const btnExportZIP = document.getElementById('btnExportZIP');
    const btnReprocess = document.getElementById('btnReprocess');
    const processTime = document.getElementById('processTime');

    let currentFileName = '';
    let currentSpecs = null;
    let currentFileContent = null;
    let currentOriginalFile = null;

    function isSafeObjectKey(key) {
        return typeof key === 'string' && key.length > 0 && !['__proto__', 'prototype', 'constructor'].includes(key);
    }

    function sanitizeStoredString(value, maxLength = 10000) {
        const isEmbeddedImage = /^data:image\/(?:png|jpeg|webp);base64,/i.test(String(value));
        const isEmbeddedSvg = /^<svg(?:\s|>)/i.test(String(value));
        const effectiveMaxLength = isEmbeddedImage || isEmbeddedSvg ? 400000 : maxLength;
        return String(value ?? '')
            .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
            .slice(0, effectiveMaxLength);
    }

    function sanitizeStoredData(value, depth = 0) {
        if (depth > 20) return null;

        if (typeof value === 'string') {
            return sanitizeStoredString(value);
        }

        if (typeof value === 'number') {
            return Number.isFinite(value) ? value : null;
        }

        if (typeof value === 'boolean' || value === null) {
            return value;
        }

        if (Array.isArray(value)) {
            return value.slice(0, 2000).map(item => sanitizeStoredData(item, depth + 1));
        }

        if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
            const sanitized = {};
            for (const [rawKey, rawVal] of Object.entries(value)) {
                if (!isSafeObjectKey(rawKey)) continue;
                const safeKey = sanitizeStoredString(rawKey, 120);
                if (!isSafeObjectKey(safeKey)) continue;
                sanitized[safeKey] = sanitizeStoredData(rawVal, depth + 1);
            }
            return sanitized;
        }

        return null;
    }

    function normalizeSpecsForStorage(specs) {
        const sanitizedSpecs = sanitizeStoredData(specs);
        if (!sanitizedSpecs || typeof sanitizedSpecs !== 'object') return null;

        if (!sanitizedSpecs.hierarchy || typeof sanitizedSpecs.hierarchy !== 'object') {
            sanitizedSpecs.hierarchy = {};
        }

        if (!sanitizedSpecs.hierarchy.global_settings || typeof sanitizedSpecs.hierarchy.global_settings !== 'object') {
            sanitizedSpecs.hierarchy.global_settings = {};
        }
        sanitizedSpecs.hierarchy.global_settings = Object.fromEntries(
            Object.entries(sanitizedSpecs.hierarchy.global_settings)
                .filter(([, value]) => window.GCODERPrintGuide.hasMeaningfulValue(value))
        );

        if (!sanitizedSpecs.hierarchy.object_level_settings || typeof sanitizedSpecs.hierarchy.object_level_settings !== 'object') {
            sanitizedSpecs.hierarchy.object_level_settings = {};
        }

        if (!Array.isArray(sanitizedSpecs.hierarchy.layer_ranges)) {
            sanitizedSpecs.hierarchy.layer_ranges = [];
        }

        if (!Array.isArray(sanitizedSpecs.usedExtruders)) {
            sanitizedSpecs.usedExtruders = [];
        }

        return sanitizedSpecs;
    }

    // === RESTORE STATE FROM LOCALSTORAGE ===
    function restoreSession() {
        try {
            const savedSpecs = localStorage.getItem('g-coder_specs');
            const savedFilename = localStorage.getItem('g-coder_filename');

            if (savedSpecs && savedFilename) {
                const parsedSpecs = JSON.parse(savedSpecs);
                const specs = normalizeSpecsForStorage(parsedSpecs);
                const safeFilename = sanitizeStoredString(savedFilename, 200);

                if (!specs || !safeFilename) {
                    throw new Error('Stored session data failed validation');
                }
                if (
                    specs.source_format !== '3mf'
                    || specs.print_guide?.version !== 9
                ) {
                    clearSession();
                    statusMessage.textContent = 'Grabber updated its 3MF summary. Select the 3MF again to rebuild the summary.';
                    statusMessage.classList.remove('hidden');
                    return;
                }

                currentFileName = safeFilename;
                fileNameDisplay.textContent = `${safeFilename} (Restored)`;
                displayResults(specs);
            }
        } catch (e) {
            console.error('Failed to restore session:', e);
            clearSession();
        }
    }

    // === DISPLAY RESULTS ===
    function displayResults(specs) {
        currentSpecs = specs;  // Store specs globally
        const settingsHTML = generateSettingsHTML(specs);
        settingsArea.replaceChildren();
        const template = document.createElement('template');
        template.innerHTML = settingsHTML;
        settingsArea.appendChild(template.content.cloneNode(true));

        if (btnExportZIP) {
            const canExportOriginal = currentOriginalFile instanceof File;
            btnExportZIP.disabled = !canExportOriginal;
            btnExportZIP.title = canExportOriginal
                ? 'Download Markdown, JSON, CSV, and the original 3MF together'
                : 'Re-select the original file to include it in a ZIP export';
        }
        if (btnExportMarkdown) {
            btnExportMarkdown.disabled = !specs?.print_guide;
            btnExportMarkdown.title = specs?.print_guide
                ? 'Download a human-readable 3MF setup summary'
                : 'Select a 3MF project to export its setup summary';
        }

        statusMessage.classList.add('hidden');
        resultsSection.classList.remove('hidden');
        updateProcessTime();
    }

    // === SAVE STATE TO LOCALSTORAGE ===
    function saveSession(specs, filename) {
        try {
            const safeSpecs = normalizeSpecsForStorage(specs);
            const safeFilename = sanitizeStoredString(filename, 200);

            if (!safeSpecs || !safeFilename) {
                throw new Error('Session payload failed validation');
            }

            localStorage.setItem('g-coder_specs', JSON.stringify(safeSpecs));
            localStorage.setItem('g-coder_filename', safeFilename);
        } catch (e) {
            console.error('Failed to save session:', e);
        }
    }

    // === CLEAR SESSION ===
    function clearSession() {
        localStorage.removeItem('g-coder_specs');
        localStorage.removeItem('g-coder_filename');
    }

    // Restore on load
    restoreSession();

    function parseCurrentFile(fileContents) {
        if (fileContents.kind !== '3mf') {
            throw new Error('Unsupported project data.');
        }

        const specs = parse3mfProject(currentFileName, fileContents.configContent);

        if (!window.GCODERPrintGuide) {
            throw new Error('Grabber 3MF parser is unavailable.');
        }

        specs.print_guide = window.GCODERPrintGuide.extractPrintGuide({
            filename: currentFileName,
            projectSettingsContent: fileContents.configContent,
            modelSettingsContent: fileContents.modelSettingsContent,
            layerRangesContent: fileContents.layerRangesContent,
            modelXmlContent: fileContents.modelXmlContent,
            platePreviews: fileContents.platePreviews,
        });
        specs.source_format = '3mf';

        if (specs.print_guide) {
            specs.slicer = specs.print_guide.slicer || specs.slicer;
            specs.printer_model = specs.print_guide.printer || specs.printer_model;
            specs.layer_height = Number(specs.print_guide.layerHeight) || specs.layer_height;
            specs.hierarchy.layer_ranges = flattenPrintGuideRanges(specs.print_guide);
        }

        return specs;
    }

    async function read3mfContents(arrayBuffer) {
        const zip = new JSZip();
        const zipContents = await zip.loadAsync(arrayBuffer);
        const entries = Object.keys(zipContents.files);
        const normalizedPathMap = new Map(entries.map(path => [path.toLowerCase(), path]));

        async function readEntry(path) {
            const actualPath = normalizedPathMap.get(path.toLowerCase());
            if (!actualPath || zipContents.files[actualPath].dir) return null;
            return zipContents.files[actualPath].async('string');
        }

        const platePreviews = {};
        for (const entryPath of entries) {
            if (!/^metadata\/plate_\d+\.(png|jpe?g|webp)$/i.test(entryPath)) continue;
            const file = zipContents.files[entryPath];
            if (!file || file.dir) continue;
            const base64 = await file.async('base64');
            if (!base64 || base64.length > 400000) continue;
            const extension = entryPath.split('.').pop()?.toLowerCase();
            const mimeType = extension === 'jpg' || extension === 'jpeg'
                ? 'image/jpeg'
                : extension === 'webp'
                    ? 'image/webp'
                    : 'image/png';
            platePreviews[entryPath.toLowerCase()] = `data:${mimeType};base64,${base64}`;
        }

        const contents = {
            kind: '3mf',
            configContent: await readEntry('Metadata/project_settings.config'),
            layerRangesContent: await readEntry('Metadata/layer_config_ranges.xml'),
            modelSettingsContent: await readEntry('Metadata/model_settings.config'),
            modelXmlContent: await readEntry('3D/3dmodel.model'),
            platePreviews,
        };

        if (!contents.configContent && !contents.modelSettingsContent && !contents.layerRangesContent) {
            throw new Error('No supported Bambu Studio, ElegooSlicer, or OrcaSlicer project metadata was found in this 3MF.');
        }

        return contents;
    }

    function flattenPrintGuideRanges(printGuide) {
        return (printGuide.objects || []).flatMap(object => (
            (object.ranges || []).map(range => ({
                object_id: object.id,
                object_name: object.name,
                z_range: {
                    min: range.minZ,
                    max: range.maxZ,
                },
                merged_effective: Object.fromEntries(
                    range.changes.map(change => [change.key, change.value])
                ),
            }))
        ));
    }

    // === HANDLE 3MF FILES ===
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const extension = file.name.split('.').pop()?.toLowerCase();
        currentOriginalFile = file;
        currentFileName = file.name;
        fileNameDisplay.textContent = file.name;
        statusMessage.textContent = 'Processing...';
        statusMessage.classList.remove('hidden');
        resultsSection.classList.add('hidden');

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                if (extension !== '3mf') {
                    throw new Error('Unsupported file type. Please select a .3mf project.');
                }
                currentFileContent = await read3mfContents(event.target.result);
                const specs = parseCurrentFile(currentFileContent);
                saveSession(specs, file.name);
                displayResults(specs);
            } catch (err) {
                console.error(err);
                currentOriginalFile = null;
                statusMessage.textContent = 'Error processing file: ' + err.message;
                clearSession();
            }
        };

        reader.readAsArrayBuffer(file);
    });

    // === REPROCESS FILE WITH CURRENT APP VERSION ===
    function updateProcessTime() {
        // Guard against null reference
        if (!processTime) {
            console.warn('processTime element not found in DOM');
            return;
        }
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        processTime.textContent = `Processed at ${timeStr}`;
        processTime.classList.remove('hidden');
    }

    btnReprocess.addEventListener('click', () => {
        if (!currentFileContent || !currentFileName) {
            statusMessage.textContent = 'No file loaded. Please select a file first.';
            statusMessage.classList.remove('hidden');
            return;
        }

        try {
            const specs = parseCurrentFile(currentFileContent);
            saveSession(specs, currentFileName);
            displayResults(specs);
            updateProcessTime();
        } catch (err) {
            console.error(err);
            statusMessage.textContent = 'Error reprocessing file.';
            statusMessage.classList.remove('hidden');
        }
    });

    // Hide Printables-related UI elements
    if (btnCopyRich) btnCopyRich.style.display = 'none';

    // Download All Settings as JSON
    // Hide markdown download button and preview area
    if (btnDownload) btnDownload.style.display = 'none';
    if (previewArea) previewArea.style.display = 'none';

    function showToast(element, msg) {
        const textNode = Array.from(element.childNodes)
            .reverse()
            .find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
        if (!textNode) return;

        const originalText = textNode.textContent;
        textNode.textContent = ` ${msg}`;
        setTimeout(() => {
            textNode.textContent = originalText;
        }, 2000);
    }

    function sanitizeCsvCell(value) {
        const raw = String(value ?? '');
        const neutralized = /^[\s]*[=+\-@]/.test(raw) ? `'${raw}` : raw;
        return neutralized.replace(/"/g, '""');
    }

    // === SHARED EXPORT DATA BUILDER ===
    // Builds hierarchical export data matching the display order exactly
    function buildHierarchicalExportData() {
        if (!currentSpecs) return [];

        const rows = [];

        if (currentSpecs.print_guide) {
            const guideObjects = currentSpecs.print_guide.objects || [];
            const plateNames = guideObjects
                .flatMap(object => object.plates?.length ? object.plates : ['Project'])
                .filter((name, index, all) => all.indexOf(name) === index);

            for (const plateName of plateNames) {
                const plateObjects = guideObjects.filter(object =>
                    plateName === 'Project'
                        ? !object.plates?.length
                        : object.plates?.includes(plateName)
                );
                rows.push({ type: 'section_header', label: plateName === 'Project' ? 'Project Objects' : `Plate: ${plateName}` });

                for (const [objectIndex, object] of plateObjects.entries()) {
                    rows.push({ type: 'section_header', label: `Object ${objectIndex + 1}: ${object.name}` });
                    rows.push({ type: 'subcategory_header', label: 'Object Overrides' });
                    for (const entry of object.baseOverrides || []) {
                        rows.push({
                            type: 'setting',
                            key: entry.key,
                            value: formatSettingValue(entry.value, currentSpecs.usedExtruders),
                            section: `${plateName}: ${object.name}: Object Overrides`,
                        });
                    }

                    if (object.partOverrides?.length) {
                        rows.push({ type: 'subcategory_header', label: 'Assembly / STL Instance Overrides' });
                        for (const part of object.partOverrides) {
                            rows.push({
                                type: 'range_header',
                                label: `Instance ${part.instance}${part.sourceFile ? ` — ${part.sourceFile}` : ''}`,
                            });
                            for (const entry of part.settings || []) {
                                rows.push({
                                    type: 'setting',
                                    key: entry.key,
                                    value: formatSettingValue(entry.value, currentSpecs.usedExtruders),
                                    section: `${plateName}: ${object.name}: Assembly / STL Instance Overrides`,
                                });
                            }
                        }
                    }

                    rows.push({ type: 'subcategory_header', label: 'Object Height Range Modifiers' });
                    for (const range of object.ranges || []) {
                        const rangeLabel = `${Number(range.minZ).toFixed(2)}–${Number(range.maxZ).toFixed(2)}mm`;
                        rows.push({ type: 'range_header', label: rangeLabel });
                        for (const entry of range.changes || []) {
                            rows.push({
                                type: 'setting',
                                key: entry.key,
                                value: formatSettingValue(entry.value, currentSpecs.usedExtruders),
                                section: `${plateName}: ${object.name}: ${rangeLabel}`,
                            });
                        }
                    }
                }
            }

            const meaningfulGlobalSettings = Object.entries(
                currentSpecs.hierarchy?.global_settings || {}
            ).filter(([, value]) => window.GCODERPrintGuide.hasMeaningfulValue(value));
            for (const group of currentSpecs.print_guide.profileOverrides || []) {
                if (!group.settings?.length) continue;
                rows.push({ type: 'section_header', label: `${group.label} Profile Modifications` });
                const displayEntries = indexedProfileEntries(
                    group.settings,
                    currentSpecs.hierarchy?.global_settings || {}
                );
                for (const entry of displayEntries) {
                    rows.push({
                        type: 'setting',
                        key: entry.key,
                        value: entry.value,
                        section: `${group.label} Profile Modifications`,
                    });
                }
            }
            if (meaningfulGlobalSettings.length > 0) {
                rows.push({ type: 'section_header', label: 'Global Settings' });
            }
            for (const [key, value] of meaningfulGlobalSettings) {
                rows.push({
                    type: 'setting',
                    key,
                    value: formatSettingValue(value, currentSpecs.usedExtruders),
                    section: 'Global Settings',
                });
            }
            return rows;
        }

        // === PROFILE SETTINGS (from object_level_settings) ===
        if (currentSpecs.hierarchy && currentSpecs.hierarchy.object_level_settings) {
            const objectSettings = currentSpecs.hierarchy.object_level_settings;
            if (Object.keys(objectSettings).length > 0) {
                rows.push({ type: 'section_header', label: 'Profile Settings' });

                // Organize by categories (matching display logic)
                const categorizedSettings = {};
                for (const [category, subcategories] of Object.entries(SETTING_CATEGORIES)) {
                    categorizedSettings[category] = {};
                    for (const [subcategory, settingsList] of Object.entries(subcategories)) {
                        categorizedSettings[category][subcategory] = [];
                        for (const setting of settingsList) {
                            if (Object.prototype.hasOwnProperty.call(objectSettings, setting)) {
                                const val = objectSettings[setting];
                                const displayValue = formatSettingValue(val, currentSpecs.usedExtruders);
                                categorizedSettings[category][subcategory].push({ setting, value: displayValue });
                            }
                        }
                    }
                    // Remove empty subcategories
                    for (const subcat in categorizedSettings[category]) {
                        if (categorizedSettings[category][subcat].length === 0) {
                            delete categorizedSettings[category][subcat];
                        }
                    }
                    // Remove empty categories
                    if (Object.keys(categorizedSettings[category]).length === 0) {
                        delete categorizedSettings[category];
                    }
                }

                // Add rows for each category/subcategory
                for (const [category, subcategories] of Object.entries(categorizedSettings)) {
                    rows.push({ type: 'category_header', label: `${category} Profile` });
                    for (const [subcategory, settings] of Object.entries(subcategories)) {
                        rows.push({ type: 'subcategory_header', label: subcategory });
                        for (const { setting, value } of settings) {
                            rows.push({ type: 'setting', key: setting, value, section: `${category}: ${subcategory}` });
                        }
                    }
                }
            }
        }

        // === LAYER RANGES ===
        if (currentSpecs.hierarchy && currentSpecs.hierarchy.layer_ranges && currentSpecs.hierarchy.layer_ranges.length > 0) {
            rows.push({ type: 'section_header', label: 'Layer Ranges' });
            for (let i = 0; i < currentSpecs.hierarchy.layer_ranges.length; i++) {
                const range = currentSpecs.hierarchy.layer_ranges[i];
                const min_z = range.z_range.min;
                const max_z = range.z_range.max;
                const objectLabel = range.object_name ? `${range.object_name}: ` : '';
                rows.push({ type: 'range_header', label: `${objectLabel}Layer Range ${min_z}–${max_z}mm` });
                for (const [key, value] of Object.entries(range.merged_effective || {})) {
                    const displayValue = formatSettingValue(value, currentSpecs.usedExtruders);
                    rows.push({ type: 'setting', key, value: displayValue, section: `${objectLabel}Layer Range ${min_z}–${max_z}mm` });
                }
            }
        }

        // === GLOBAL SETTINGS ===
        if (currentSpecs.hierarchy && currentSpecs.hierarchy.global_settings) {
            const globalSettings = Object.fromEntries(
                Object.entries(currentSpecs.hierarchy.global_settings)
                    .filter(([, value]) => window.GCODERPrintGuide.hasMeaningfulValue(value))
            );
            if (Object.keys(globalSettings).length > 0) {
                rows.push({ type: 'section_header', label: 'Global Settings' });
                for (const [key, value] of Object.entries(globalSettings)) {
                    const displayValue = formatSettingValue(value, currentSpecs.usedExtruders);
                    rows.push({ type: 'setting', key, value: displayValue, section: 'Global' });
                }
            }
        }

        return rows;
    }

    function safeExportBaseName() {
        return sanitizeStoredString(currentFileName, 200)
            .replace(/[\\/:*?"<>|]/g, '_') || 'grabber-export';
    }

    function exportObjectSummaries() {
        return (currentSpecs?.print_guide?.objects || []).map(object => ({
            name: object.name,
            source_files: object.sourceFiles || [],
            plates: object.plates || [],
            instances: (object.instances || []).map(instance => ({
                instance: instance.instance,
                part_id: instance.id,
                name: instance.name,
                source_file: instance.sourceFile,
            })),
            object_overrides: Object.fromEntries(
                (object.baseOverrides || []).map(entry => [entry.key, entry.value])
            ),
            assembly_stl_instance_overrides: (object.partOverrides || []).map(part => ({
                instance: part.instance,
                part_id: part.id,
                name: part.name,
                source_file: part.sourceFile,
                settings: Object.fromEntries(
                    (part.settings || []).map(entry => [entry.key, entry.value])
                ),
            })),
            height_range_modifiers: (object.ranges || []).map(range => ({
                min_z: range.minZ,
                max_z: range.maxZ,
                settings: Object.fromEntries(
                    (range.changes || []).map(entry => [entry.key, entry.value])
                ),
            })),
            association: object.association || 'none',
        }));
    }

    function exportProfileOverrides() {
        return (currentSpecs?.print_guide?.profileOverrides || []).map(group => ({
            type: group.id,
            label: group.label,
            profile_name: group.profileName || null,
            modified_from_profile: (group.settings || []).map(entry => ({
                key: entry.key,
                current_value: entry.value,
            })),
        }));
    }

    function buildJSONExport() {
        const profileSettings = {};
        if (currentSpecs.hierarchy && currentSpecs.hierarchy.object_level_settings) {
            const objectSettings = currentSpecs.hierarchy.object_level_settings;
            for (const subcategories of Object.values(SETTING_CATEGORIES)) {
                for (const settingsList of Object.values(subcategories)) {
                    for (const setting of settingsList) {
                        if (Object.prototype.hasOwnProperty.call(objectSettings, setting)) {
                            profileSettings[setting] = objectSettings[setting];
                        }
                    }
                }
            }
        }

        const layerRanges = (currentSpecs.hierarchy?.layer_ranges || []).map(range => ({
            z_range: range.z_range,
            object_id: range.object_id || null,
            object_name: range.object_name || null,
            settings: range.merged_effective || {},
        }));

        const plateNames = (currentSpecs.print_guide?.objects || [])
            .flatMap(object => object.plates?.length ? object.plates : [])
            .filter((name, index, all) => all.indexOf(name) === index);
        const plates = plateNames.map(name => ({
            name,
            objects: (currentSpecs.print_guide?.objects || [])
                .filter(object => object.plates?.includes(name))
                .map((object, objectIndex) => ({
                    object_index: objectIndex + 1,
                    name: object.name,
                    source_files: object.sourceFiles || [],
                    instances: (object.instances || []).map(instance => ({
                        instance: instance.instance,
                        part_id: instance.id,
                        name: instance.name,
                        source_file: instance.sourceFile,
                    })),
                    object_overrides: Object.fromEntries(
                        (object.baseOverrides || []).map(entry => [entry.key, entry.value])
                    ),
                    assembly_stl_instance_overrides: (object.partOverrides || []).map(part => ({
                        instance: part.instance,
                        part_id: part.id,
                        name: part.name,
                        source_file: part.sourceFile,
                        settings: Object.fromEntries(
                            (part.settings || []).map(entry => [entry.key, entry.value])
                        ),
                    })),
                    height_range_modifiers: (object.ranges || []).map(range => ({
                        min_z: range.minZ,
                        max_z: range.maxZ,
                        settings: Object.fromEntries(
                            (range.changes || []).map(entry => [entry.key, entry.value])
                        ),
                    })),
                })),
        }));

        return {
            file: currentFileName,
            source_format: '3mf',
            object_modifiers_complete: true,
            slicer: currentSpecs.slicer || 'Unknown',
            printer: currentSpecs.printer_model || 'Unknown',
            objects: exportObjectSummaries(),
            plates,
            profile_overrides: exportProfileOverrides(),
            mapping_warnings: currentSpecs.print_guide?.warnings || [],
            hierarchy: {
                profile_settings: profileSettings,
                layer_ranges: layerRanges,
                global_settings: Object.fromEntries(
                    Object.entries(currentSpecs.hierarchy?.global_settings || {})
                        .filter(([, value]) => window.GCODERPrintGuide.hasMeaningfulValue(value))
                ),
            },
        };
    }

    function buildJSONContent() {
        return JSON.stringify(buildJSONExport(), null, 2);
    }

    function buildCSVContent() {
        const exportRows = buildHierarchicalExportData();
        let csvContent = 'Setting,Value\n';

        for (const row of exportRows) {
            if (row.type === 'section_header') {
                csvContent += '\n';
                csvContent += `"${sanitizeCsvCell(row.label)}"\n`;
            } else if (row.type === 'category_header') {
                csvContent += `"${sanitizeCsvCell(row.label)}"\n`;
            } else if (row.type === 'subcategory_header') {
                csvContent += `"${sanitizeCsvCell(row.label)}"\n`;
            } else if (row.type === 'range_header') {
                csvContent += `"${sanitizeCsvCell(row.label)}"\n`;
            } else if (row.type === 'setting') {
                csvContent += `"${sanitizeCsvCell(row.key)}","${sanitizeCsvCell(row.value)}"\n`;
            }
        }
        return csvContent;
    }

    function buildMarkdownContent() {
        if (!currentSpecs?.print_guide || !window.GCODERPrintGuide) return '';
        return window.GCODERPrintGuide.generateMarkdown(
            currentSpecs.print_guide,
            currentSpecs.hierarchy?.global_settings || {}
        );
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }

    const btnExportJSON = document.getElementById('btnExportJSON');
    if (btnExportJSON) {
        btnExportJSON.addEventListener('click', () => {
            if (!currentSpecs) {
                alert('No settings available. Select a 3MF project first.');
                return;
            }

            downloadBlob(
                new Blob([buildJSONContent()], { type: 'application/json' }),
                `${safeExportBaseName()}_SETTINGS.json`
            );
            showToast(btnExportJSON, 'Downloaded!');
        });
    }

    const btnExportCSV = document.getElementById('btnExportCSV');
    if (btnExportCSV) {
        btnExportCSV.addEventListener('click', () => {
            if (!currentSpecs) {
                alert('No settings available. Select a 3MF project first.');
                return;
            }

            downloadBlob(
                new Blob([buildCSVContent()], { type: 'text/csv;charset=utf-8;' }),
                `${safeExportBaseName()}_SETTINGS.csv`
            );
            showToast(btnExportCSV, 'Downloaded!');
        });
    }

    if (btnExportMarkdown) {
        btnExportMarkdown.addEventListener('click', () => {
            if (!currentSpecs?.print_guide) {
                alert('Select a 3MF project to export a structured setup summary.');
                return;
            }

            downloadBlob(
                new Blob([buildMarkdownContent()], { type: 'text/markdown;charset=utf-8;' }),
                `${safeExportBaseName()}_SETUP.md`
            );
            showToast(btnExportMarkdown, 'Downloaded!');
        });
    }

    if (btnExportZIP) {
        btnExportZIP.addEventListener('click', async () => {
            if (!currentSpecs) {
                alert('No settings available. Select a 3MF project first.');
                return;
            }
            if (!(currentOriginalFile instanceof File)) {
                alert('Re-select the original file before creating a ZIP export.');
                return;
            }
            if (typeof JSZip === 'undefined') {
                alert('ZIP export could not be loaded. Refresh and try again.');
                return;
            }

            btnExportZIP.disabled = true;
            try {
                const baseName = safeExportBaseName();
                const zip = new JSZip();
                const markdownContent = buildMarkdownContent();
                if (markdownContent) {
                    zip.file(`${baseName}_SETUP.md`, markdownContent);
                }
                zip.file(`${baseName}_SETTINGS.json`, buildJSONContent());
                zip.file(`${baseName}_SETTINGS.csv`, buildCSVContent());
                zip.file(currentOriginalFile.name, await currentOriginalFile.arrayBuffer(), {
                    binary: true,
                    compression: 'STORE',
                });

                const blob = await zip.generateAsync({
                    type: 'blob',
                    compression: 'DEFLATE',
                    compressionOptions: { level: 6 },
                });
                downloadBlob(blob, `${baseName}_GRABBER.zip`);
                showToast(btnExportZIP, 'Downloaded!');
            } catch (error) {
                console.error('Failed to create ZIP export:', error);
                alert(`Could not create ZIP export: ${error.message}`);
            } finally {
                btnExportZIP.disabled = !(currentOriginalFile instanceof File);
            }
        });
    }




    function escapeHtml(text) {
        const safeText = String(text ?? '');
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return safeText.replace(/[&<>"']/g, m => map[m]);
    }

    function parse3mfProject(filename, configContent) {
        const specs = {
            filename,
            source_format: '3mf',
            slicer: null,
            printer_model: null,
            layer_height: null,
            usedExtruders: [],
            hierarchy: {
                global_settings: {},
                object_level_settings: {},
                layer_ranges: [],
            },
        };

        if (!configContent) {
            throw new Error('No supported 3MF project settings were found.');
        }

        let config;
        try {
            config = JSON.parse(configContent);
        } catch (error) {
            throw new Error('The 3MF project settings are not valid JSON.');
        }

        if (!config || typeof config !== 'object' || Array.isArray(config)) {
            throw new Error('The 3MF project settings are not a valid settings object.');
        }

        for (const [key, value] of Object.entries(config)) {
            if (!isSafeObjectKey(key) || key === 'different_settings_to_system') continue;
            if (window.GCODERPrintGuide.hasMeaningfulValue(value)) {
                specs.hierarchy.global_settings[key] = value;
            }
        }

        return specs;
    }

    function renderSettingTable(entries, emptyText = 'No settings.', useFilamentSlots = true) {
        if (!entries || entries.length === 0) {
            return `<p class="settings-empty">${escapeHtml(emptyText)}</p>`;
        }

        const api = window.GCODERPrintGuide;
        return `
            <table class="settings-table">
                <thead>
                    <tr>
                        <th scope="col">Setting</th>
                        <th scope="col">Value</th>
                    </tr>
                </thead>
                <tbody>
                    ${entries.map(entry => `
                        <tr>
                            <td>
                                <span>${escapeHtml(api.settingLabel(entry.key))}</span>
                                <code>${escapeHtml(entry.key)}</code>
                            </td>
                            <td>${formatTableValue(
                                entry.key,
                                entry.value,
                                useFilamentSlots
                                    ? currentSpecs?.print_guide?.filamentSlots || []
                                    : []
                            )}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    }

    function splitIndexedValue(value) {
        if (Array.isArray(value)) return value;
        if (typeof value === 'string' && value.includes(',')) {
            return value.split(',').map(item => item.trim());
        }
        return null;
    }

    function indexedProfileEntries(entries, globalSettings = {}) {
        const expanded = [];
        const layerPairs = {
            nozzle_temperature: 'nozzle_temperature_initial_layer',
            bed_temperature: 'bed_temperature_initial_layer',
            cool_plate_temp: 'cool_plate_temp_initial_layer',
            engineering_plate_temp: 'engineering_plate_temp_initial_layer',
            textured_plate_temp: 'textured_plate_temp_initial_layer',
        };

        for (const entry of entries) {
            const initialLayerKey = layerPairs[entry.key];
            if (!initialLayerKey || !window.GCODERPrintGuide.hasMeaningfulValue(globalSettings[initialLayerKey])) {
                expanded.push(entry);
                continue;
            }

            expanded.push({
                key: initialLayerKey,
                value: globalSettings[initialLayerKey],
                displayLabel: `${window.GCODERPrintGuide.settingLabel(entry.key)} — First Layer`,
            });
            expanded.push({
                ...entry,
                displayLabel: `${window.GCODERPrintGuide.settingLabel(entry.key)} — Other Layers`,
            });
        }
        return expanded;
    }

    function renderIndexedProfileTable(
        entries,
        filamentSlots = [],
        globalSettings = {},
        emptyText = 'No modified settings.'
    ) {
        if (!entries || entries.length === 0) {
            return `<p class="settings-empty">${escapeHtml(emptyText)}</p>`;
        }

        const displayEntries = indexedProfileEntries(entries, globalSettings);
        const indexedEntries = displayEntries.filter(entry =>
            (splitIndexedValue(entry.value)?.length || 0) > 1
        );
        const scalarEntries = displayEntries.filter(entry =>
            (splitIndexedValue(entry.value)?.length || 0) <= 1
        );
        const slotCount = Math.max(
            filamentSlots.length,
            ...indexedEntries.map(entry => splitIndexedValue(entry.value)?.length || 0),
            0
        );

        let html = '';
        if (scalarEntries.length > 0) {
            html += renderSettingTable(scalarEntries, emptyText);
        }

        if (indexedEntries.length === 0 || slotCount === 0) return html;

        const api = window.GCODERPrintGuide;
        const slots = Array.from({ length: slotCount }, (_, index) => (
            filamentSlots[index] || {
                kind: 'Extruder',
                index: index + 1,
                name: '',
            }
        ));

        html += `
            <div class="settings-table-scroll">
                <table class="settings-table settings-table--indexed">
                    <thead>
                        <tr>
                            <th scope="col">Setting</th>
                            ${slots.map(slot => `
                                <th scope="col">
                                    <span>${escapeHtml(`${slot.kind} ${slot.index}`)}</span>
                                    ${slot.name ? `<small>${escapeHtml(slot.name)}</small>` : ''}
                                </th>
                            `).join('')}
                        </tr>
                    </thead>
                    <tbody>
                        ${indexedEntries.map(entry => {
                            const values = splitIndexedValue(entry.value) || [];
                            return `
                                <tr>
                                    <td>
                                        <span>${escapeHtml(entry.displayLabel || api.settingLabel(entry.key))}</span>
                                        <code>${escapeHtml(entry.key)}</code>
                                    </td>
                                    ${slots.map((slot, index) => `
                                        <td>${escapeHtml(
                                            api.formatValue(entry.key, values[index] ?? '', [slot])
                                        )}</td>
                                    `).join('')}
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
        return html;
    }

    function generate3MFSummaryHTML(specs) {
        const guide = specs.print_guide;
        if (!guide || !Array.isArray(guide.objects) || guide.objects.length === 0) return '';
        if (!window.GCODERPrintGuide) return '';

        const api = window.GCODERPrintGuide;
        const safe = (value) => escapeHtml(value);
        const profileOverrideGroups = (guide.profileOverrides || []).filter(group => group.settings?.length);
        const globalEntries = Object.entries(specs.hierarchy?.global_settings || {})
            .filter(([, value]) => api.hasMeaningfulValue(value))
            .map(([key, value]) => ({ key, value: String(value ?? '') }));
        const projectFacts = [
            { label: 'Slicer', value: [guide.slicer, guide.orcaVersion].filter(Boolean).join(' / ') },
            { label: 'Printer', value: guide.printer },
            { label: 'Layer height', value: guide.layerHeight ? `${guide.layerHeight} mm` : '' },
        ].filter(fact => fact.value);
        const filamentFacts = guide.filamentSlots?.length
            ? guide.filamentSlots.map(slot => ({
                label: `${slot.kind} ${slot.index}`,
                value: slot.name || '',
                color: slot.color || '',
            })).filter(fact => fact.value || fact.color)
            : [{
                label: 'Filament',
                value: [guide.filament, guide.filamentProfile].filter(Boolean).join(' — '),
                color: '',
            }].filter(fact => fact.value);
        const renderObjectHTML = (object, headingTag = 'h4', objectIndex = null) => {
            const rangesHTML = (object.ranges || []).map(range => `
                <section class="height-range">
                    <h6>${safe(api.heightText(range.minZ))}–${safe(api.heightText(range.maxZ))}</h6>
                    ${renderSettingTable(range.changes, 'No explicit settings in this range.')}
                </section>
            `).join('');

            const partOverridesHTML = (object.partOverrides || []).map(part => `
                <section class="instance-overrides">
                    <h6>Instance ${safe(part.instance)}${part.sourceFile ? ` — ${safe(part.sourceFile)}` : ''}</h6>
                    ${renderSettingTable(part.settings, 'No instance overrides.')}
                </section>
            `).join('');
            return `
                <section class="object-summary">
                    <${headingTag}>${objectIndex
                        ? `Object ${safe(objectIndex)} — ${safe(object.name)}`
                        : safe(object.name)}</${headingTag}>
                    ${object.plates?.length > 0
                        ? `<p class="object-meta">Plate: ${object.plates.map(safe).join(', ')}</p>`
                        : ''}
                    <section class="summary-group">
                        <h5>Object Overrides</h5>
                        ${renderSettingTable(object.baseOverrides, 'No object overrides.')}
                    </section>
                    ${partOverridesHTML ? `
                    <section class="summary-group">
                        <h5>Assembly / STL Instance Overrides</h5>
                        ${partOverridesHTML}
                    </section>
                    ` : ''}
                    <section class="summary-group">
                        <h5>Object Height Range Modifiers</h5>
                        ${rangesHTML || '<p class="settings-empty">No height range modifiers.</p>'}
                    </section>
                </section>
            `;
        };

        const actualPlateNames = guide.objects
            .flatMap(object => object.plates?.length ? object.plates : [])
            .filter((name, index, all) => all.indexOf(name) === index);
        const hasUnplacedObjects = guide.objects.some(object => !object.plates?.length);
        const groupedPlateNames = [
            ...actualPlateNames,
            ...(hasUnplacedObjects && actualPlateNames.length > 0 ? ['Project'] : []),
        ];
        const plateSections = groupedPlateNames.map(plateName => {
                const plateObjects = plateName === 'Project'
                    ? guide.objects.filter(object => !object.plates?.length)
                    : guide.objects.filter(object => object.plates?.includes(plateName));
                const plateInfo = (guide.plates || []).find(plate =>
                    plate.name === plateName
                    || plate.id === plateName.replace(/\D/g, '')
                );
                const plateThumbnail = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
                    String(plateInfo?.thumbnail || '')
                ) ? plateInfo.thumbnail : '';
                const plateRangeCount = plateObjects.reduce(
                    (count, object) => count + (object.ranges?.length || 0),
                    0
                );
                const plateInstanceOverrideCount = plateObjects.reduce(
                    (count, object) => count + (object.partOverrides?.length || 0),
                    0
                );
                const plateObjectList = plateObjects.map((object, index) => {
                    const instances = object.instances || [];
                    const isAssembly = object.name === 'Assembly' || instances.length > 1;
                    const instanceList = isAssembly
                        ? `<ul class="plate-object-instance-list">${instances.map(instance =>
                            `<li>Instance ${safe(instance.instance)}${instance.sourceFile
                                ? ` — <code>${safe(instance.sourceFile)}</code>`
                                : ''}</li>`
                        ).join('')}</ul>`
                        : '';
                    return `
                        <li>
                            <strong>Object ${index + 1} — ${safe(object.name)}</strong>
                            ${instanceList}
                        </li>
                    `;
                }).join('');
                return `
                    <section class="plate-summary">
                        <h3 id="${plateName === 'Project' ? 'plate-project' : `plate-${plateName.replace(/\D/g, '') || plateName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}">${safe(plateName)}</h3>
                        <p class="summary-counts">
                            <strong>${safe(plateObjects.length)}</strong> object${plateObjects.length === 1 ? '' : 's'}
                            <span aria-hidden="true"> | </span>
                            <strong>${safe(plateInstanceOverrideCount)}</strong> instance override${plateInstanceOverrideCount === 1 ? '' : 's'}
                            <span aria-hidden="true"> | </span>
                            <strong>${safe(plateRangeCount)}</strong> height range modifier${plateRangeCount === 1 ? '' : 's'}
                        </p>
                        <section class="summary-files">
                            <div class="plate-files-layout">
                                ${plateThumbnail ? `
                                    <figure class="plate-thumbnail">
                                        <img src="${safe(plateThumbnail)}" alt="${safe(`${plateName} thumbnail`)}" loading="lazy">
                                    </figure>
                                ` : ''}
                                <div>
                                    <h4>Objects</h4>
                                    <ol class="plate-object-list">${plateObjectList}</ol>
                                </div>
                            </div>
                        </section>
                        <div class="summary-objects">${plateObjects.map((object, index) =>
                            renderObjectHTML(object, 'h4', index + 1)
                        ).join('')}</div>
                    </section>
                `;
            }).join('');

        const profileNavItems = profileOverrideGroups.map(group => ({
            id: `profile-${group.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            label: group.label,
        }));
        const navItems = [
            ...(projectFacts.length > 0 ? [{ id: 'project-details', label: 'Project Details' }] : []),
            ...(filamentFacts.length > 0 ? [{ id: 'filament', label: 'Filament' }] : []),
            ...(actualPlateNames.length > 0
                ? [{ id: 'plates', label: `Plates (${actualPlateNames.length})` }]
                : [{ id: 'objects', label: `Objects (${guide.objects.length})` }]),
            ...profileNavItems,
            { id: 'global-settings', label: 'Global Settings' },
        ];

        const warningsHTML = guide.warnings?.length > 0
            ? `<aside class="summary-note"><strong>Review:</strong><ul>${guide.warnings.map(warning => `<li>${safe(warning)}</li>`).join('')}</ul></aside>`
            : '';

        return `
            <section class="structured-summary">
                <nav class="summary-nav" aria-label="Jump to Grabber result sections">
                    ${navItems.map(item => `<a href="#${item.id}">${safe(item.label)}</a>`).join('<span aria-hidden="true">·</span>')}
                </nav>
                ${projectFacts.length > 0 ? `
                    <section class="project-summary" id="project-details">
                        <h2>Project Details</h2>
                        <div class="settings-table-scroll">
                            <table class="settings-table project-summary-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Detail</th>
                                        <th scope="col">Value</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${projectFacts.map(fact => {
                                        return `
                                            <tr>
                                                <th scope="row">${safe(fact.label)}</th>
                                                <td>${safe(fact.value)}</td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ` : ''}
                ${filamentFacts.length > 0 ? `
                    <section class="filament-summary" id="filament">
                        <h2>Filament</h2>
                        <div class="settings-table-scroll">
                            <table class="settings-table filament-summary-table">
                                <thead>
                                    <tr>
                                        <th scope="col">Slot</th>
                                        <th scope="col">Profile</th>
                                        <th scope="col">Color</th>
                                        <th scope="col">Hex</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${filamentFacts.map(fact => {
                                        const color = /^#[0-9a-f]{6}$/i.test(fact.color || '')
                                            ? fact.color
                                            : '';
                                        return `
                                            <tr>
                                                <th scope="row">${safe(fact.label)}</th>
                                                <td>${safe(fact.value)}</td>
                                                <td class="filament-summary-color"${color
                                                    ? ` style="--filament-color: ${safe(color)}" aria-label="${safe(`${fact.label} color ${color}`)}"`
                                                    : ''}></td>
                                                <td class="filament-summary-hex">${color ? `<code>${safe(color)}</code>` : ''}</td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    </section>
                ` : ''}
                ${actualPlateNames.length > 0 ? `
                    <section class="plates-summary" id="plates">
                        <h2>Plates</h2>
                        ${plateSections}
                    </section>
                ` : `
                    <section class="objects-summary" id="objects">
                        <h2>Objects</h2>
                        <div class="summary-objects">${guide.objects.map((object, index) =>
                            renderObjectHTML(object, 'h3', index + 1)
                        ).join('')}</div>
                    </section>
                `}
                ${profileOverrideGroups.length > 0 ? `
                    <section class="profile-overrides">
                        <h2>Profile Modifications</h2>
                        <p class="profile-overrides-note">Current values differ from the selected slicer profile. The 3MF does not store the previous baseline values.</p>
                        ${profileOverrideGroups.map(group => `
                            <section class="summary-group" id="profile-${group.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}">
                                <h3>${safe(group.label)}${group.profileName ? ` <span>— ${safe(group.profileName)}</span>` : ''}</h3>
                                ${renderIndexedProfileTable(
                                    group.settings,
                                    guide.filamentSlots || [],
                                    specs.hierarchy?.global_settings || {},
                                    'No modified settings.'
                                )}
                            </section>
                        `).join('')}
                    </section>
                ` : ''}
                <section class="global-settings-section" id="global-settings">
                    <h2>Global Settings</h2>
                    <details class="global-settings">
                        <summary><span>${safe(globalEntries.length)} entries</span></summary>
                        ${renderSettingTable(globalEntries, 'No global settings found.', false)}
                    </details>
                </section>
                ${warningsHTML}
            </section>
        `;
    }

    function generateSettingsHTML(specs) {
        if (!specs) {
            return "<p>No settings found.</p>";
        }
        if (specs.print_guide) {
            return generate3MFSummaryHTML(specs);
        }

        const safe = (value) => escapeHtml(value);
        let html = '';
        let totalSettings = 0;
        let globalCount = 0;
        let objectCount = 0;
        let rangeCount = 0;

        if (specs.hierarchy) {
            globalCount = Object.keys(specs.hierarchy.global_settings || {}).length;
            objectCount = Object.keys(specs.hierarchy.object_level_settings || {}).length;
            rangeCount = (specs.hierarchy.layer_ranges || []).length;
            totalSettings = globalCount + objectCount;
        }

        html += `<div style="margin-bottom: 2rem;">
            <h3 style="margin: 0 0 1rem 0; font-size: 1em; font-weight: 600;">Summary</h3>
            <div style="font-family: monospace; font-size: 0.9em; line-height: 1.6; color: #333;">
                <strong>Global:</strong> ${safe(globalCount)} | <strong>Profiles:</strong> ${safe(objectCount)} | <strong>Ranges:</strong> ${safe(rangeCount)} | <strong>Total:</strong> ${safe(totalSettings)}
            </div>
        </div>`;

        // === CATEGORIZED PROFILE SETTINGS (HIERARCHICAL) ===
        if (specs.hierarchy && specs.hierarchy.object_level_settings) {
            const objectSettings = specs.hierarchy.object_level_settings;
            if (Object.keys(objectSettings).length > 0) {
                // Organize settings by category
                const categorizedSettings = {};

                for (const [category, subcategories] of Object.entries(SETTING_CATEGORIES)) {
                    categorizedSettings[category] = {};
                    for (const [subcategory, settingsList] of Object.entries(subcategories)) {
                        categorizedSettings[category][subcategory] = [];
                        for (const setting of settingsList) {
                            if (Object.prototype.hasOwnProperty.call(objectSettings, setting)) {
                                const val = objectSettings[setting];
                                const displayValue = formatSettingValue(val, specs.usedExtruders);
                                categorizedSettings[category][subcategory].push({ setting, value: displayValue });
                            }
                        }
                    }
                    // Remove empty subcategories
                    for (const subcat in categorizedSettings[category]) {
                        if (categorizedSettings[category][subcat].length === 0) {
                            delete categorizedSettings[category][subcat];
                        }
                    }
                    // Remove empty categories
                    if (Object.keys(categorizedSettings[category]).length === 0) {
                        delete categorizedSettings[category];
                    }
                }

                // Display categorized settings in a single table per category (for proper column alignment)
                for (const [category, subcategories] of Object.entries(categorizedSettings)) {
                    const categoryCount = Object.values(subcategories).reduce((sum, items) => sum + items.length, 0);

                    html += `<div style="margin-bottom: 2rem;">
                        <h3 style="margin: 0 0 1rem 0; font-size: 1em; font-weight: 600;">${safe(category)} Profile (${safe(categoryCount)})</h3>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0; font-size: 0.9em; border-bottom: 2px solid #333; width: 100%;">
                            <div style="padding: 8px; font-weight: 600; background: #f0f0f0; border-bottom: 2px solid #333; text-align: left;">Setting</div>
                            <div style="padding: 8px; font-weight: 600; background: #f0f0f0; border-bottom: 2px solid #333; text-align: left;">Value</div>`;

                    let isFirstSubcategory = true;
                    for (const [subcategory, settings] of Object.entries(subcategories)) {
                        // Add simple group header row for subcategory
                        if (!isFirstSubcategory) {
                            html += `<div style="grid-column: 1 / -1; height: 1px; background: #e0e0e0; padding: 0;"></div>`;
                        }
                        html += `<div style="grid-column: 1 / -1; padding: 6px 8px; font-size: 0.85em; font-weight: 600; color: #333; border-bottom: 1px solid #ddd; white-space: nowrap; overflow: hidden;">
                            ${safe(subcategory)}
                        </div>`;

                        for (const { setting, value } of settings) {
                            html += `<div style="padding: 6px 8px; font-family: monospace; color: #333; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eee; text-align: left;">${safe(setting)}</div>
                            <div style="padding: 6px 8px; font-family: monospace; color: #666; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eee; text-align: left;">${safe(value)}</div>`;
                        }

                        isFirstSubcategory = false;
                    }

                    html += `</div></div>`;
                }
            }
        }

        // === LAYER RANGES ===
        if (specs.hierarchy && specs.hierarchy.layer_ranges && specs.hierarchy.layer_ranges.length > 0) {
            for (let i = 0; i < specs.hierarchy.layer_ranges.length; i++) {
                const range = specs.hierarchy.layer_ranges[i];
                const min_z = range.z_range.min;
                const max_z = range.z_range.max;
                const settingsCount = Object.keys(range.merged_effective || {}).length;

                const rangeObjectName = range.object_name ? `${range.object_name}: ` : '';
                html += `<div style="margin-bottom: 2rem;">
                    <h3 style="margin: 0 0 1rem 0; font-size: 1em; font-weight: 600;">${safe(rangeObjectName)}Layer Range ${safe(min_z)}–${safe(max_z)}mm (${safe(settingsCount)})</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0; font-size: 0.9em; border-bottom: 2px solid #333; width: 100%;">
                        <div style="padding: 8px; font-weight: 600; background: #f0f0f0; border-bottom: 2px solid #333; text-align: left;">Setting</div>
                        <div style="padding: 8px; font-weight: 600; background: #f0f0f0; border-bottom: 2px solid #333; text-align: left;">Value</div>`;

                for (const [key, value] of Object.entries(range.merged_effective || {})) {
                    const displayValue = formatSettingValue(value, specs.usedExtruders);
                    html += `<div style="padding: 6px 8px; font-family: monospace; color: #333; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eee; text-align: left;">${safe(key)}</div>
                    <div style="padding: 6px 8px; font-family: monospace; color: #666; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eee; text-align: left;">${safe(displayValue)}</div>`;
                }
                html += `</div></div>`;
            }
        }

        // === GLOBAL SETTINGS TABLE ===
        if (specs.hierarchy && specs.hierarchy.global_settings) {
            const globalSettings = specs.hierarchy.global_settings;
            if (Object.keys(globalSettings).length > 0) {
                html += `<div style="margin-bottom: 2rem;">
                    <h3 style="margin: 0 0 1rem 0; font-size: 1em; font-weight: 600;">Global Settings (${safe(Object.keys(globalSettings).length)})</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0; font-size: 0.9em; border-bottom: 2px solid #333; width: 100%;">
                        <div style="padding: 8px; font-weight: 600; background: #f0f0f0; border-bottom: 2px solid #333; text-align: left;">Setting</div>
                        <div style="padding: 8px; font-weight: 600; background: #f0f0f0; border-bottom: 2px solid #333; text-align: left;">Value</div>`;

                for (const [key, value] of Object.entries(globalSettings)) {
                    const displayValue = formatSettingValue(value, specs.usedExtruders);
                    html += `<div style="padding: 6px 8px; font-family: monospace; color: #333; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eee; text-align: left;">${safe(key)}</div>
                    <div style="padding: 6px 8px; font-family: monospace; color: #666; white-space: nowrap; overflow: hidden; border-bottom: 1px solid #eee; text-align: left;">${safe(displayValue)}</div>`;
                }
                html += `</div></div>`;
            }
        }

        return html;
    }

    // === COPY HIERARCHY TO CLIPBOARD ===
});
