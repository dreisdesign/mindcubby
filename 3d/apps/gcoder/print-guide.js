(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    }
    if (root) {
        root.GCODERPrintGuide = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    const STRUCTURAL_METADATA_KEYS = new Set([
        'identify_id',
        'instance_id',
        'matrix',
        'name',
        'object_id',
        'source_file',
        'source_object_id',
        'source_offset_x',
        'source_offset_y',
        'source_offset_z',
        'source_volume_id',
    ]);

    const BOOLEAN_SETTING_KEYS = new Set([
        'detect_narrow_internal_solid_infill',
        'enable_support',
        'ensure_vertical_shell_thickness',
        'only_one_wall_first_layer',
        'only_one_wall_top',
        'precise_outer_wall',
        'reduce_crossing_wall',
        'spiral_mode',
        'spiral_vase',
        'support_material',
        'variable_layer_height',
    ]);

    const SETTING_LABELS = {
        bottom_shell_layers: 'Bottom shell layers',
        bottom_shell_thickness: 'Bottom shell thickness',
        ensure_vertical_shell_thickness: 'Ensure vertical shell thickness',
        extruder: 'Extruder',
        layer_height: 'Layer height',
        only_one_wall_first_layer: 'One wall on the first layer only',
        sparse_infill_density: 'Sparse infill density',
        sparse_infill_pattern: 'Sparse infill pattern',
        top_shell_layers: 'Top shell layers',
        top_shell_thickness: 'Top shell thickness',
        wall_loops: 'Wall loops',
    };

    function directChildren(parent, localName) {
        return Array.from(parent?.children || []).filter(child => child.localName === localName);
    }

    function safeKey(key) {
        const normalized = String(key || '').trim();
        return normalized && !['__proto__', 'prototype', 'constructor'].includes(normalized)
            ? normalized
            : null;
    }

    function metadataFor(element) {
        const metadata = {};
        for (const item of directChildren(element, 'metadata')) {
            const key = safeKey(item.getAttribute('key'));
            if (key) metadata[key] = item.getAttribute('value') ?? item.textContent?.trim() ?? '';
        }
        return metadata;
    }

    function parseXml(xml, label) {
        if (!xml || typeof xml !== 'string') return null;
        if (typeof DOMParser === 'undefined') {
            throw new Error(`${label} requires a DOMParser-compatible environment`);
        }

        const document = new DOMParser().parseFromString(xml, 'application/xml');
        const parserError = document.getElementsByTagName('parsererror')[0];
        if (parserError) {
            throw new Error(`Could not parse ${label}`);
        }
        return document.documentElement;
    }

    function unwrapSingleton(value) {
        if (Array.isArray(value)) return value.length === 1 ? unwrapSingleton(value[0]) : value;
        return value;
    }

    function canonicalValue(value) {
        const unwrapped = unwrapSingleton(value);
        if (unwrapped === null || unwrapped === undefined) return '';
        if (typeof unwrapped === 'boolean') return unwrapped ? '1' : '0';
        if (Array.isArray(unwrapped)) return unwrapped.map(item => String(item).trim()).join(',');
        return String(unwrapped).trim();
    }

    function settingValuesEqual(left, right) {
        const normalizedLeft = canonicalValue(left);
        const normalizedRight = canonicalValue(right);
        if (normalizedLeft === normalizedRight) return true;

        const leftNumber = Number(normalizedLeft);
        const rightNumber = Number(normalizedRight);
        return normalizedLeft !== ''
            && normalizedRight !== ''
            && Number.isFinite(leftNumber)
            && Number.isFinite(rightNumber)
            && Math.abs(leftNumber - rightNumber) < 1e-9;
    }

    function normalizeRangeExtruder(value) {
        const numeric = Number(canonicalValue(value));
        return Number.isInteger(numeric) && numeric >= 0 ? String(numeric + 1) : canonicalValue(value);
    }

    function normalizeSetting(key, value, source) {
        if (key === 'extruder' && source === 'range') {
            return normalizeRangeExtruder(value);
        }
        return canonicalValue(value);
    }

    function parseModelSettings(modelSettingsXml) {
        const rootElement = parseXml(modelSettingsXml, 'model_settings.config');
        if (!rootElement) return { objects: [], plates: [] };

        const objects = [];
        for (const objectElement of directChildren(rootElement, 'object')) {
            const objectMetadata = metadataFor(objectElement);
            const parts = [];

            for (const partElement of directChildren(objectElement, 'part')) {
                const partMetadata = metadataFor(partElement);
                parts.push({
                    id: partElement.getAttribute('id') || '',
                    name: partMetadata.name || '',
                    sourceFile: partMetadata.source_file || '',
                });
            }

            const settings = {};
            for (const [key, value] of Object.entries(objectMetadata)) {
                if (!STRUCTURAL_METADATA_KEYS.has(key)) settings[key] = normalizeSetting(key, value, 'object');
            }

            const sourceFiles = parts
                .map(part => part.sourceFile)
                .concat(objectMetadata.source_file || [])
                .filter(Boolean)
                .filter((value, index, all) => all.indexOf(value) === index);

            objects.push({
                id: objectElement.getAttribute('id') || '',
                name: objectMetadata.name || parts[0]?.name || sourceFiles[0] || `Object ${objects.length + 1}`,
                settings,
                sourceFiles,
            });
        }

        const plates = [];
        for (const plateElement of directChildren(rootElement, 'plate')) {
            const plateMetadata = metadataFor(plateElement);
            const objectIds = directChildren(plateElement, 'model_instance')
                .map(instance => metadataFor(instance).object_id)
                .filter(Boolean);
            plates.push({
                id: plateMetadata.plater_id || '',
                name: plateMetadata.plater_name || `Plate ${plates.length + 1}`,
                objectIds,
            });
        }

        return { objects, plates };
    }

    function parseLayerRanges(layerRangesXml) {
        const rootElement = parseXml(layerRangesXml, 'layer_config_ranges.xml');
        if (!rootElement) return [];

        const groups = [];
        for (const objectElement of directChildren(rootElement, 'object')) {
            const ranges = [];
            for (const rangeElement of directChildren(objectElement, 'range')) {
                const settings = {};
                for (const option of directChildren(rangeElement, 'option')) {
                    const key = safeKey(option.getAttribute('opt_key') || option.getAttribute('key'));
                    if (!key) continue;
                    const rawValue = option.getAttribute('value') ?? option.textContent?.trim() ?? '';
                    settings[key] = normalizeSetting(key, rawValue, 'range');
                }

                ranges.push({
                    minZ: Number(rangeElement.getAttribute('min_z')),
                    maxZ: Number(rangeElement.getAttribute('max_z')),
                    settings,
                });
            }

            groups.push({
                id: objectElement.getAttribute('id') || '',
                ranges,
            });
        }
        return groups;
    }

    function parseCoreMetadata(modelXml) {
        const rootElement = parseXml(modelXml, '3D/3dmodel.model');
        if (!rootElement) return {};

        const metadata = {};
        for (const element of directChildren(rootElement, 'metadata')) {
            const name = element.getAttribute('name');
            if (name) metadata[name] = element.textContent?.trim() || '';
        }

        return metadata;
    }

    function parseProjectSettings(projectSettingsContent) {
        if (!projectSettingsContent) return {};
        const parsed = JSON.parse(projectSettingsContent.replace(/^\uFEFF/, ''));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('project_settings.config must contain a JSON object');
        }
        return parsed;
    }

    function getPlateNames(plates, objectId) {
        return plates
            .filter(plate => plate.objectIds.includes(String(objectId)))
            .map(plate => plate.name)
            .filter(Boolean);
    }

    function assignRangeGroups(models, rangeGroups) {
        const assignments = new Map();
        const assignedModels = new Set();
        const assignedGroups = new Set();
        const warnings = [];

        for (let index = 0; index < rangeGroups.length; index += 1) {
            const group = rangeGroups[index];
            const modelMatches = models.filter(model => String(model.id) === String(group.id));
            if (modelMatches.length === 1 && !assignedModels.has(modelMatches[0].id)) {
                assignments.set(modelMatches[0].id, group);
                assignedModels.add(modelMatches[0].id);
                assignedGroups.add(index);
            }
        }

        const remainingGroups = rangeGroups
            .map((group, index) => ({ group, index }))
            .filter(item => !assignedGroups.has(item.index));
        const remainingModels = models.filter(model => !assignedModels.has(model.id));

        for (let index = 0; index < remainingGroups.length; index += 1) {
            const { group, index: groupIndex } = remainingGroups[index];
            const model = remainingModels[index];
            if (!model) {
                warnings.push(`Height ranges with archive object id ${group.id || '(blank)'} could not be matched to an STL object.`);
                continue;
            }

            assignments.set(model.id, group);
            assignedModels.add(model.id);
            assignedGroups.add(groupIndex);
            warnings.push(`Height ranges ${group.id || '(blank)'} were matched to “${model.name}” by project order; verify the association before sharing the guide.`);
        }

        for (const model of remainingModels) {
            if (!assignments.has(model.id) && rangeGroups.length > 0 && !model.sourceFiles.length) {
                warnings.push(`No height ranges could be associated with “${model.name}”.`);
            }
        }

        return { assignments, warnings, assignedGroups };
    }

    function settingEntry(key, value, inheritedFrom) {
        return {
            key,
            value: canonicalValue(value),
            inheritedFrom,
        };
    }

    function filteredObjectSettings(objectSettings, globalSettings) {
        const entries = [];
        for (const [key, value] of Object.entries(objectSettings || {})) {
            if (globalSettings && Object.prototype.hasOwnProperty.call(globalSettings, key)
                && settingValuesEqual(value, globalSettings[key])) {
                continue;
            }
            entries.push(settingEntry(key, value, globalSettings?.[key] ?? null));
        }
        return entries;
    }

    function rangeMatchesLeftAndRight(left, right) {
        if (!Number.isFinite(left) || !Number.isFinite(right)) return false;
        return Math.abs(left - right) < 1e-7;
    }

    function sameSettings(left, right) {
        if (left.length !== right.length) return false;
        return left.every((entry, index) => {
            const other = right[index];
            return other && entry.key === other.key && settingValuesEqual(entry.value, other.value);
        });
    }

    function mergeAdjacentRanges(ranges) {
        const merged = [];
        for (const range of ranges) {
            const previous = merged[merged.length - 1];
            if (previous
                && rangeMatchesLeftAndRight(previous.maxZ, range.minZ)
                && sameSettings(previous.changes, range.changes)) {
                previous.maxZ = range.maxZ;
                previous.sourceRangeCount += range.sourceRangeCount;
                continue;
            }
            merged.push({ ...range, changes: [...range.changes] });
        }
        return merged;
    }

    function buildEffectiveRanges(rangeGroup, modelSettings, globalSettings) {
        if (!rangeGroup) return [];

        const effectiveObjectSettings = { ...globalSettings, ...modelSettings };
        const ranges = rangeGroup.ranges
            .filter(range => Number.isFinite(range.minZ) && Number.isFinite(range.maxZ))
            .sort((left, right) => left.minZ - right.minZ || left.maxZ - right.maxZ)
            .map(range => {
                const changes = [];
                for (const [key, value] of Object.entries(range.settings || {})) {
                    if (Object.prototype.hasOwnProperty.call(effectiveObjectSettings, key)
                        && settingValuesEqual(value, effectiveObjectSettings[key])) {
                        continue;
                    }
                    changes.push(settingEntry(key, value, effectiveObjectSettings[key] ?? null));
                }
                changes.sort((left, right) => left.key.localeCompare(right.key));
                return {
                    minZ: range.minZ,
                    maxZ: range.maxZ,
                    changes,
                    rawSettings: range.settings || {},
                    sourceRangeCount: 1,
                };
            });

        return mergeAdjacentRanges(ranges);
    }

    function projectDefaults(globalSettings, relevantKeys) {
        const defaults = [];
        for (const key of [...relevantKeys].sort()) {
            if (!Object.prototype.hasOwnProperty.call(globalSettings, key)) continue;
            defaults.push(settingEntry(key, globalSettings[key], null));
        }
        return defaults;
    }

    function projectNameFromFilename(filename) {
        return String(filename || '3MF Project').replace(/\.(3mf|zip)$/i, '');
    }

    function buildPrintGuide({
        filename,
        globalSettings = {},
        modelSettings = { objects: [], plates: [] },
        rangeGroups = [],
        coreMetadata = {},
    }) {
        const models = modelSettings.objects || [];
        const plates = modelSettings.plates || [];
        const { assignments, warnings } = assignRangeGroups(models, rangeGroups);
        const guideObjects = [];
        const relevantKeys = new Set();

        for (const model of models) {
            for (const key of Object.keys(model.settings || {})) relevantKeys.add(key);
            const rangeGroup = assignments.get(model.id);
            for (const range of rangeGroup?.ranges || []) {
                for (const key of Object.keys(range.settings || {})) relevantKeys.add(key);
            }

            const baseOverrides = filteredObjectSettings(model.settings, globalSettings);
            const ranges = buildEffectiveRanges(rangeGroup, model.settings, globalSettings);

            guideObjects.push({
                id: model.id,
                name: model.name,
                sourceFiles: model.sourceFiles || [],
                plates: getPlateNames(plates, model.id),
                baseOverrides,
                ranges,
                rangeGroupId: rangeGroup?.id ?? null,
                association: rangeGroup
                    ? (String(rangeGroup.id) === String(model.id) ? 'exact' : 'project-order')
                    : 'none',
            });
        }

        for (const group of rangeGroups) {
            for (const range of group.ranges || []) {
                for (const key of Object.keys(range.settings || {})) relevantKeys.add(key);
            }
        }

        const exactIds = new Set(models.map(model => String(model.id)));
        for (const group of rangeGroups) {
            if (exactIds.has(String(group.id))) continue;
            const isAssigned = guideObjects.some(object => object.rangeGroupId === group.id);
            if (isAssigned) continue;

            const sourceRanges = buildEffectiveRanges(group, {}, globalSettings);
            guideObjects.push({
                id: group.id,
                name: `Object ${guideObjects.length + 1}`,
                sourceFiles: [],
                plates: [],
                baseOverrides: [],
                ranges: sourceRanges,
                rangeGroupId: group.id,
                association: 'unmatched',
            });
        }

        return {
            version: 1,
            projectName: projectNameFromFilename(filename),
            sourceFilename: filename || '',
            slicer: coreMetadata.Application || '',
            orcaVersion: coreMetadata.OrcaSlicer || '',
            printer: canonicalValue(globalSettings.printer_model),
            nozzleDiameter: canonicalValue(globalSettings.nozzle_diameter),
            layerHeight: canonicalValue(globalSettings.layer_height),
            filament: canonicalValue(globalSettings.filament_type),
            filamentProfile: canonicalValue(globalSettings.filament_settings_id),
            printProfile: canonicalValue(globalSettings.print_settings_id || globalSettings.default_print_profile),
            projectDefaults: projectDefaults(globalSettings, relevantKeys),
            objects: guideObjects,
            warnings,
        };
    }

    function extractPrintGuide({
        filename,
        projectSettingsContent,
        modelSettingsContent,
        layerRangesContent,
        modelXmlContent,
    }) {
        const globalSettings = parseProjectSettings(projectSettingsContent);
        const modelSettings = parseModelSettings(modelSettingsContent);
        const rangeGroups = parseLayerRanges(layerRangesContent);
        const coreMetadata = parseCoreMetadata(modelXmlContent);

        if (modelSettings.objects.length === 0 && rangeGroups.length === 0) return null;

        return buildPrintGuide({
            filename,
            globalSettings,
            modelSettings,
            rangeGroups,
            coreMetadata,
        });
    }

    function settingLabel(key) {
        if (SETTING_LABELS[key]) return SETTING_LABELS[key];
        return String(key)
            .replace(/_/g, ' ')
            .replace(/\b\w/g, character => character.toUpperCase());
    }

    function numberText(value, digits = 2) {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) return canonicalValue(value);
        return numeric.toFixed(digits).replace(/\.?0+$/, '') || '0';
    }

    function heightText(value) {
        const numeric = Number(value);
        return Number.isFinite(numeric) ? `${numeric.toFixed(2)} mm` : `${canonicalValue(value)} mm`;
    }

    function settingValueText(key, value) {
        const normalized = canonicalValue(value);
        const numeric = Number(normalized);

        if (key === 'extruder' && Number.isInteger(numeric)) return `Extruder ${numeric}`;
        if (BOOLEAN_SETTING_KEYS.has(key) && (normalized === '0' || normalized === '1')) {
            return normalized === '1' ? 'Enabled' : 'Disabled';
        }
        if (key === 'layer_height' || /_layer_height$/.test(key)) {
            return Number.isFinite(numeric) ? `${numberText(numeric)} mm` : normalized;
        }
        if (key.includes('thickness') && Number.isFinite(numeric)) {
            return `${numberText(numeric)} mm`;
        }
        if (key.includes('temperature') && Number.isFinite(numeric)) {
            return `${numberText(numeric)} °C`;
        }
        return normalized;
    }

    function settingMarkdown(entry) {
        return `- **${settingLabel(entry.key)}** (\`${entry.key}\`): ${settingValueText(entry.key, entry.value)}`;
    }

    function markdownEscape(value) {
        return String(value ?? '').replace(/\\/g, '\\\\').replace(/\n/g, ' ').trim();
    }

    function generateMarkdown(guide) {
        if (!guide) return '';

        const lines = [
            `# ${markdownEscape(guide.projectName)} — Print Guide`,
            '',
            `Generated from \`${markdownEscape(guide.sourceFilename)}\` by GCODER.`,
            '',
            '## Project setup',
        ];

        if (guide.slicer || guide.orcaVersion) {
            lines.push(`- **Slicer:** ${[guide.slicer, guide.orcaVersion].filter(Boolean).map(markdownEscape).join(' / ')}`);
        }
        if (guide.printer) lines.push(`- **Printer:** ${markdownEscape(guide.printer)}`);
        if (guide.nozzleDiameter) lines.push(`- **Nozzle:** ${markdownEscape(guide.nozzleDiameter)} mm`);
        if (guide.layerHeight) lines.push(`- **Default layer height:** ${markdownEscape(guide.layerHeight)} mm`);
        if (guide.filament) lines.push(`- **Filament:** ${[guide.filament, guide.filamentProfile].filter(Boolean).map(markdownEscape).join(' — ')}`);
        if (guide.printProfile) lines.push(`- **Print profile:** ${markdownEscape(guide.printProfile)}`);

        lines.push('', '## Replication steps', '');
        lines.push('1. Import each raw STL listed below into the slicer.');
        lines.push('2. Apply the object-level settings exactly as listed.');
        lines.push('3. Add each height range modifier in ascending Z order and enter the listed changes.');
        lines.push('4. Leave every unlisted setting at the stated project default.');
        lines.push('', '## Objects', '');

        for (const object of guide.objects || []) {
            lines.push(`### ${markdownEscape(object.name)}`, '');
            if (object.sourceFiles.length > 0) {
                lines.push(`- **Raw STL:** ${object.sourceFiles.map(file => `\`${markdownEscape(file)}\``).join(', ')}`);
            }
            if (object.plates.length > 0) {
                lines.push(`- **Plate:** ${object.plates.map(markdownEscape).join(', ')}`);
            }
            if (object.association === 'project-order') {
                lines.push('- **Mapping note:** Height modifiers were matched by project order. Verify this object association before sharing.');
            }

            lines.push('', '#### Object settings', '');
            if (object.baseOverrides.length === 0) {
                lines.push('- Use the project defaults.');
            } else {
                object.baseOverrides.forEach(entry => lines.push(settingMarkdown(entry)));
            }

            lines.push('', '#### Height modifiers', '');
            if (object.ranges.length === 0) {
                lines.push('- No height modifiers were found for this object.');
            }

            for (const range of object.ranges) {
                lines.push(`**${heightText(range.minZ)}–${heightText(range.maxZ)}**`, '');
                if (range.changes.length === 0) {
                    lines.push('- No effective change from the object/project defaults; this modifier may be unnecessary.');
                } else {
                    range.changes.forEach(entry => lines.push(settingMarkdown(entry)));
                }
                if (range.sourceRangeCount > 1) {
                    lines.push(`- _Merged ${range.sourceRangeCount} adjacent source ranges with identical effective changes._`);
                }
                lines.push('');
            }
        }

        if (guide.projectDefaults.length > 0) {
            lines.push('## Referenced project defaults', '');
            guide.projectDefaults.forEach(entry => lines.push(settingMarkdown(entry)));
        }

        if (guide.warnings.length > 0) {
            lines.push('', '## Review notes', '');
            guide.warnings.forEach(warning => lines.push(`- ${markdownEscape(warning)}`));
        }

        lines.push('', '> Generated locally in GCODER. Verify the final sliced preview before printing.');
        return `${lines.join('\n').trim()}\n`;
    }

    return {
        buildPrintGuide,
        extractPrintGuide,
        formatValue: settingValueText,
        generateMarkdown,
        heightText,
        parseLayerRanges,
        parseModelSettings,
        settingLabel,
    };
});
