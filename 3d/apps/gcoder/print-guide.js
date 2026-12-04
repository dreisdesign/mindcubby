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

    const RANGE_BOILERPLATE_KEYS = new Set([
        'extruder',
        'layer_height',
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

    function hasMeaningfulValue(value) {
        if (value === null || value === undefined) return false;
        if (typeof value === 'string') return value.trim().length > 0;
        if (Array.isArray(value)) return value.some(item => hasMeaningfulValue(item));
        return true;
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
                    sourceFile: partMetadata.source_file || partMetadata.name || '',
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
                id: safeKey(objectElement.getAttribute('id')) || '',
                name: objectMetadata.name || parts[0]?.name || sourceFiles[0] || `Object ${objects.length + 1}`,
                settings,
                sourceFiles,
                partIds: parts.map(part => part.id).filter(Boolean),
            });
        }

        const plates = [];
        for (const plateElement of directChildren(rootElement, 'plate')) {
            const plateMetadata = metadataFor(plateElement);
            const objectIds = directChildren(plateElement, 'model_instance')
                .map(instance => metadataFor(instance).object_id)
                .filter(safeKey)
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
                id: safeKey(objectElement.getAttribute('id')) || '',
                ranges,
            });
        }
        return groups;
    }

    function parseCoreModel(modelXml) {
        const rootElement = parseXml(modelXml, '3D/3dmodel.model');
        if (!rootElement) return { metadata: {}, objectHeights: {}, objectAliases: {} };

        const metadata = {};
        for (const element of directChildren(rootElement, 'metadata')) {
            const name = element.getAttribute('name');
            if (name) metadata[name] = element.textContent?.trim() || '';
        }

        const resourcesElement = directChildren(rootElement, 'resources')[0];
        const meshHeights = Object.create(null);
        const componentIds = Object.create(null);

        for (const objectElement of directChildren(resourcesElement, 'object')) {
            const objectId = safeKey(objectElement.getAttribute('id'));
            if (!objectId) continue;
            const verticesElement = directChildren(directChildren(objectElement, 'mesh')[0], 'vertices')[0];
            let minZ = Number.POSITIVE_INFINITY;
            let maxZ = Number.NEGATIVE_INFINITY;
            for (const vertex of directChildren(verticesElement, 'vertex')) {
                const z = Number(vertex.getAttribute('z'));
                if (!Number.isFinite(z)) continue;
                minZ = Math.min(minZ, z);
                maxZ = Math.max(maxZ, z);
            }
            if (Number.isFinite(minZ) && Number.isFinite(maxZ)) {
                meshHeights[objectId] = maxZ - minZ;
            }

            const componentsElement = directChildren(objectElement, 'components')[0];
            componentIds[objectId] = directChildren(componentsElement, 'component')
                .map(component => safeKey(component.getAttribute('objectid')))
                .filter(Boolean);
        }

        const objectHeights = Object.create(null);
        const objectAliases = Object.create(null);
        const visiting = new Set();

        function resolveObject(objectId) {
            const aliases = new Set(objectId ? [String(objectId)] : []);
            if (!objectId) return aliases;
            if (visiting.has(objectId)) return aliases;
            if (objectAliases[objectId]) return new Set(objectAliases[objectId]);

            visiting.add(objectId);
            for (const componentId of componentIds[objectId] || []) {
                for (const alias of resolveObject(componentId)) aliases.add(alias);
            }
            visiting.delete(objectId);

            objectAliases[objectId] = [...aliases];
            return aliases;
        }

        for (const objectId of Object.keys({ ...meshHeights, ...componentIds })) {
            const aliases = resolveObject(objectId);
            const heights = [...aliases]
                .map(alias => meshHeights[alias])
                .filter(Number.isFinite);
            if (heights.length > 0) {
                objectHeights[objectId] = Math.max(...heights);
            }
        }

        return { metadata, objectHeights, objectAliases };
    }

    function parseProjectSettings(projectSettingsContent) {
        if (!projectSettingsContent) return {};
        const parsed = JSON.parse(projectSettingsContent.replace(/^\uFEFF/, ''));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('project_settings.config must contain a JSON object');
        }
        const safeSettings = {};
        for (const [key, value] of Object.entries(parsed)) {
            const normalizedKey = safeKey(key);
            if (normalizedKey) safeSettings[normalizedKey] = value;
        }
        return safeSettings;
    }

    function getPlateNames(plates, objectId) {
        return plates
            .filter(plate => plate.objectIds.includes(String(objectId)))
            .map(plate => plate.name)
            .filter(Boolean);
    }

    function geometryScore(model, group) {
        const height = Number(model.height);
        if (!Number.isFinite(height) || height <= 0) return null;

        let score = 0;
        for (const range of group.ranges || []) {
            const start = Number(range.minZ);
            if (!Number.isFinite(start)) continue;
            const tolerance = Math.max(0.2, height * 0.02);
            if (start > height + tolerance) {
                score += 1_000_000 + ((start - height) / Math.max(height, 1));
            }
        }
        return score;
    }

    function aliasScore(model, group) {
        const groupId = String(group.id || '');
        const aliases = new Set((model.rangeAliases || []).map(String));
        if (!groupId) return 4;
        if (aliases.has(groupId)) return 0;
        if (String(model.id) === groupId) return 1;
        return 4;
    }

    function bestRangeAssignment(models, rangeGroups) {
        if (models.length === 0 || rangeGroups.length === 0) return new Map();
        const cost = rangeGroups.map(group => models.map(model => {
            const geometry = geometryScore(model, group);
            return {
                geometry: geometry ?? 0,
                alias: aliasScore(model, group),
                hasGeometry: geometry !== null,
            };
        }));

        let bestScore = Number.POSITIVE_INFINITY;
        let bestAssignment = new Map();
        const maxAssignmentDepth = Math.min(rangeGroups.length, models.length);

        function search(groupIndex, usedModels, current, scoreGeometry, scoreAlias) {
            if (groupIndex >= maxAssignmentDepth) {
                const score = scoreGeometry * 10 + scoreAlias;
                if (score < bestScore) {
                    bestScore = score;
                    bestAssignment = new Map(current);
                }
                return;
            }

            const candidates = models
                .map((model, modelIndex) => ({ model, modelIndex, candidate: cost[groupIndex][modelIndex] }))
                .filter(item => !usedModels.has(item.modelIndex))
                .sort((left, right) => (
                    left.candidate.geometry - right.candidate.geometry
                    || left.candidate.alias - right.candidate.alias
                ));

            for (const { model, modelIndex, candidate } of candidates) {
                usedModels.add(modelIndex);
                current.set(groupIndex, model.id);
                search(
                    groupIndex + 1,
                    usedModels,
                    current,
                    scoreGeometry + candidate.geometry,
                    scoreAlias + candidate.alias
                );
                current.delete(groupIndex);
                usedModels.delete(modelIndex);
            }
        }

        if (maxAssignmentDepth <= 7) {
            search(0, new Set(), new Map(), 0, 0);
            return bestAssignment;
        }

        const remaining = new Set(models.map((_, index) => index));
        for (let groupIndex = 0; groupIndex < maxAssignmentDepth; groupIndex += 1) {
            const modelIndex = [...remaining].sort((left, right) => (
                cost[groupIndex][left].geometry - cost[groupIndex][right].geometry
                || cost[groupIndex][left].alias - cost[groupIndex][right].alias
            ))[0];
            if (modelIndex === undefined) break;
            bestAssignment.set(groupIndex, models[modelIndex].id);
            remaining.delete(modelIndex);
        }
        return bestAssignment;
    }

    function assignRangeGroups(models, rangeGroups) {
        const assignments = new Map();
        const assignedModels = new Set();
        const assignedGroups = new Set();
        const warnings = [];
        const geometryAssignments = bestRangeAssignment(models, rangeGroups);

        for (const [index, modelId] of geometryAssignments) {
            const group = rangeGroups[index];
            const model = models.find(item => String(item.id) === String(modelId));
            if (model) {
                assignments.set(model.id, group);
                assignedModels.add(model.id);
                assignedGroups.add(index);
                if (!model.rangeAliases?.map(String).includes(String(group.id))
                    && String(model.id) !== String(group.id)) {
                    const modelHeight = Number(model.height);
                    const firstRangeStart = Number(group.ranges?.[0]?.minZ);
                    const method = Number.isFinite(modelHeight) && Number.isFinite(firstRangeStart)
                        ? 'model geometry'
                        : 'best available metadata';
                    warnings.push(`Height ranges ${group.id || '(blank)'} were matched to “${model.name}” using ${method}; verify the association before sharing the guide.`);
                }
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

    function buildEffectiveRanges(rangeGroup, modelSettings, globalSettings) {
        if (!rangeGroup) return [];

        const effectiveObjectSettings = { ...globalSettings, ...modelSettings };
        const ranges = rangeGroup.ranges
            .filter(range => Number.isFinite(range.minZ) && Number.isFinite(range.maxZ))
            .sort((left, right) => left.minZ - right.minZ || left.maxZ - right.maxZ)
            .map(range => {
                const changes = [];
                for (const [key, value] of Object.entries(range.settings || {})) {
                    if (RANGE_BOILERPLATE_KEYS.has(key)
                        && Object.prototype.hasOwnProperty.call(effectiveObjectSettings, key)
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
                };
            });

        return ranges;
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

    function profileOverrides(globalSettings) {
        const raw = globalSettings.different_settings_to_system;
        const groups = Array.isArray(raw) ? raw : raw ? [raw] : [];
        const scopes = [
            {
                id: 'process',
                label: 'Process',
                profileName: globalSettings.print_settings_id || globalSettings.default_print_profile,
            },
            {
                id: 'filament',
                label: 'Filament',
                profileName: globalSettings.filament_settings_id,
            },
            {
                id: 'printer',
                label: 'Printer',
                profileName: globalSettings.printer_settings_id,
            },
        ];

        return scopes.map((scope, index) => {
            const keys = String(groups[index] || '')
                .split(';')
                .map(key => key.trim())
                .filter((key, keyIndex, all) => key && all.indexOf(key) === keyIndex);
            return {
                id: scope.id,
                label: scope.label,
                profileName: canonicalValue(scope.profileName),
                settings: keys
                    .filter(key => safeKey(key))
                    .map(key => settingEntry(key, globalSettings[key] ?? '', null))
                    .filter(entry => hasMeaningfulValue(entry.value)),
            };
        });
    }

    function associationMethod(model, rangeGroup) {
        if (!rangeGroup) return 'none';
        if (String(rangeGroup.id) === String(model.id)) return 'exact';
        if ((model.rangeAliases || []).map(String).includes(String(rangeGroup.id))) return 'component-id';
        if (Number.isFinite(Number(model.height))) return 'geometry';
        return 'project-order';
    }

    function buildPrintGuide({
        filename,
        globalSettings = {},
        modelSettings = { objects: [], plates: [] },
        rangeGroups = [],
        coreModel = { metadata: {}, objectHeights: {}, objectAliases: {} },
    }) {
        const models = (modelSettings.objects || []).map(model => {
            const ownAliases = [model.id, ...(model.partIds || [])]
                .map(String)
                .filter(Boolean);
            const aliases = new Set(ownAliases);
            const heights = [];

            for (const alias of ownAliases) {
                for (const coreAlias of coreModel.objectAliases?.[alias] || []) aliases.add(String(coreAlias));
                const height = Number(coreModel.objectHeights?.[alias]);
                if (Number.isFinite(height)) heights.push(height);
                for (const coreAlias of coreModel.objectAliases?.[alias] || []) {
                    const aliasHeight = Number(coreModel.objectHeights?.[coreAlias]);
                    if (Number.isFinite(aliasHeight)) heights.push(aliasHeight);
                }
            }

            return {
                ...model,
                height: heights.length > 0 ? Math.max(...heights) : null,
                rangeAliases: [...aliases],
            };
        });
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
                association: associationMethod(model, rangeGroup),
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
            version: 5,
            projectName: projectNameFromFilename(filename),
            sourceFilename: filename || '',
            slicer: coreModel.metadata?.Application || '',
            orcaVersion: coreModel.metadata?.OrcaSlicer || '',
            printer: canonicalValue(globalSettings.printer_model),
            nozzleDiameter: canonicalValue(globalSettings.nozzle_diameter),
            layerHeight: canonicalValue(globalSettings.layer_height),
            filament: canonicalValue(globalSettings.filament_type),
            filamentProfile: canonicalValue(globalSettings.filament_settings_id),
            printProfile: canonicalValue(globalSettings.print_settings_id || globalSettings.default_print_profile),
            projectDefaults: projectDefaults(globalSettings, relevantKeys),
            profileOverrides: profileOverrides(globalSettings),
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
        const coreModel = parseCoreModel(modelXmlContent);

        if (modelSettings.objects.length === 0 && rangeGroups.length === 0) return null;

        return buildPrintGuide({
            filename,
            globalSettings,
            modelSettings,
            rangeGroups,
            coreModel,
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

    function markdownInline(value) {
        return String(value ?? '')
            .replace(/\\/g, '\\\\')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/([*_`[\]])/g, '\\$1')
            .replace(/\r?\n/g, ' ')
            .trim();
    }

    function markdownCode(value) {
        return String(value ?? '').replace(/`/g, '\\`').replace(/\r?\n/g, ' ').trim();
    }

    function markdownSetting(entry) {
        return `- **${markdownInline(settingLabel(entry.key))}** (\`${markdownCode(entry.key)}\`): ${markdownInline(settingValueText(entry.key, entry.value))}`;
    }

    function generateMarkdown(guide, globalSettings = {}) {
        if (!guide) return '';

        const lines = [
            `# ${markdownInline(guide.projectName)} — 3MF Setup Summary`,
            '',
            `Generated from \`${markdownCode(guide.sourceFilename)}\` by Grabber.`,
            '',
            '## Project setup',
        ];

        const projectLines = [
            ['Slicer', [guide.slicer, guide.orcaVersion].filter(Boolean).join(' / ')],
            ['Printer', guide.printer],
            ['Nozzle', guide.nozzleDiameter ? `${guide.nozzleDiameter} mm` : ''],
            ['Layer height', guide.layerHeight ? `${guide.layerHeight} mm` : ''],
            ['Filament', [guide.filament, guide.filamentProfile].filter(Boolean).join(' — ')],
            ['Print profile', guide.printProfile],
        ];
        for (const [label, value] of projectLines) {
            if (value) lines.push(`- **${label}:** ${markdownInline(value)}`);
        }

        lines.push('', '## STL files', '');
        for (const object of guide.objects || []) {
            const sourceFiles = object.sourceFiles?.length ? object.sourceFiles : [object.name];
            for (const sourceFile of sourceFiles) {
                lines.push(`- \`${markdownCode(sourceFile)}\`${object.plates?.length ? ` — plate: ${markdownInline(object.plates.join(', '))}` : ''}`);
            }
        }

        for (const object of guide.objects || []) {
            lines.push('', `## ${markdownInline(object.name)}`, '', '### Object overrides', '');
            if (object.baseOverrides?.length) {
                object.baseOverrides.forEach(entry => lines.push(markdownSetting(entry)));
            } else {
                lines.push('- No object overrides.');
            }

            lines.push('', '### Object height range modifiers', '');
            if (!object.ranges?.length) {
                lines.push('- No height range modifiers.');
            }
            for (const range of object.ranges || []) {
                lines.push(`#### ${heightText(range.minZ)}–${heightText(range.maxZ)}`, '');
                if (range.changes?.length) {
                    range.changes.forEach(entry => lines.push(markdownSetting(entry)));
                } else {
                    lines.push('- No explicit settings in this range.');
                }
                lines.push('');
            }
        }

        if (guide.projectDefaults?.length) {
            lines.push('## Referenced project defaults', '');
            guide.projectDefaults.forEach(entry => lines.push(markdownSetting(entry)));
        }

        const profileOverrideGroups = (guide.profileOverrides || []).filter(group => group.settings?.length);
        if (profileOverrideGroups.length) {
            lines.push('', '## Profile modifications', '');
            for (const group of profileOverrideGroups) {
                lines.push(`### ${markdownInline(group.label)}${group.profileName ? ` — ${markdownInline(group.profileName)}` : ''}`, '');
                lines.push('> Current values differ from the selected profile baseline; the 3MF does not store the previous baseline values.', '');
                group.settings.forEach(entry => lines.push(markdownSetting(entry)));
                lines.push('');
            }
        }

        const globalEntries = Object.entries(globalSettings)
            .map(([key, value]) => ({ key, value }))
            .filter(entry => safeKey(entry.key) && hasMeaningfulValue(entry.value));
        if (globalEntries.length > 0) {
            lines.push(
                '',
                '## Complete global settings',
                '',
                `<details>`,
                `<summary>${globalEntries.length} settings</summary>`,
                ''
            );
            globalEntries.forEach(entry => lines.push(markdownSetting(entry)));
            lines.push('', '</details>');
        }

        if (guide.warnings?.length) {
            lines.push('', '## Review notes', '');
            guide.warnings.forEach(warning => lines.push(`- ${markdownInline(warning)}`));
        }

        lines.push(
            '',
            '> Object-level fidelity is based on the source 3MF. JSON/CSV keep the same data in structured form for troubleshooting or AI analysis.'
        );
        return `${lines.join('\n').trim()}\n`;
    }

    return {
        buildPrintGuide,
        extractPrintGuide,
        formatValue: settingValueText,
        hasMeaningfulValue,
        generateMarkdown,
        profileOverrides,
        heightText,
        parseLayerRanges,
        parseModelSettings,
        parseCoreModel,
        settingLabel,
    };
});
