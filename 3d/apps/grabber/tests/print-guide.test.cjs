const test = require('node:test');
const assert = require('node:assert/strict');
const { buildPrintGuide, generateMarkdown, hasMeaningfulValue } = require('../print-guide.js');

function sampleMetadata() {
    return {
        filename: 'SpoolPod.3mf',
        globalSettings: {
            detect_narrow_internal_solid_infill: '1',
            ensure_vertical_shell_thickness: 'none',
            layer_height: '0.2',
            sparse_infill_density: '0%',
            sparse_infill_pattern: 'gyroid',
            top_shell_layers: '4',
            wall_loops: '1',
        },
        modelSettings: {
            objects: [
                {
                    id: '4',
                    name: 'cap.stl',
                    sourceFiles: ['cap.stl'],
                    partIds: ['3'],
                    settings: {
                        extruder: '1',
                        sparse_infill_density: '25%',
                        sparse_infill_pattern: 'grid',
                        top_shell_layers: '0',
                        wall_loops: '2',
                    },
                },
                {
                    id: '2',
                    name: 'container.stl',
                    sourceFiles: ['container.stl'],
                    partIds: ['1'],
                    settings: {
                        detect_narrow_internal_solid_infill: '0',
                        extruder: '1',
                        sparse_infill_pattern: 'grid',
                        top_shell_layers: '0',
                        wall_loops: '1',
                    },
                },
            ],
            plates: [{ id: '1', name: 'SpoolPod', objectIds: ['2', '4'] }],
        },
        rangeGroups: [
            {
                id: '1',
                ranges: [
                    {
                        minZ: 0,
                        maxZ: 0.6,
                        settings: { extruder: '1', layer_height: '0.2', sparse_infill_density: '40%', wall_loops: '6' },
                    },
                    {
                        minZ: 0.6,
                        maxZ: 1.4,
                        settings: { extruder: '1', layer_height: '0.2', sparse_infill_density: '15%' },
                    },
                    {
                        minZ: 1.4,
                        maxZ: 2.2,
                        settings: { extruder: '1', layer_height: '0.2', sparse_infill_density: '40%', wall_loops: '4' },
                    },
                    {
                        minZ: 41,
                        maxZ: 99,
                        settings: { ensure_vertical_shell_thickness: 'none', extruder: '1', layer_height: '0.2', wall_loops: '2' },
                    },
                ],
            },
            {
                id: '2',
                ranges: [
                    {
                        minZ: 0,
                        maxZ: 0.6,
                        settings: { extruder: '1', layer_height: '0.2', sparse_infill_density: '40%', wall_loops: '4' },
                    },
                    {
                        minZ: 0.6,
                        maxZ: 2,
                        settings: { extruder: '1', layer_height: '0.2', sparse_infill_density: '15%' },
                    },
                    {
                        minZ: 2,
                        maxZ: 7.8,
                        settings: { extruder: '1', layer_height: '0.2', sparse_infill_density: '15%' },
                    },
                    {
                        minZ: 7.8,
                        maxZ: 8.6,
                        settings: {
                            extruder: '1',
                            layer_height: '0.2',
                            sparse_infill_density: '40%',
                            top_shell_layers: '0',
                            wall_loops: '12',
                        },
                    },
                ],
            },
        ],
        coreModel: {
            metadata: {
                Application: 'ElegooSlicer-1.5.3.5',
                OrcaSlicer: '2.4.2',
            },
            objectHeights: {
                1: 50.2,
                2: 50.2,
                3: 14.8,
                4: 14.8,
            },
            objectAliases: {
                1: ['1'],
                2: ['2', '1'],
                3: ['3'],
                4: ['4', '3'],
            },
        },
    };
}

test('maps height ranges to objects using component-aware geometry', () => {
    const guide = buildPrintGuide(sampleMetadata());
    const cap = guide.objects.find(object => object.id === '4');
    const container = guide.objects.find(object => object.id === '2');

    assert.equal(guide.version, 9);
    assert.equal(cap.association, 'geometry');
    assert.equal(cap.rangeGroupId, '2');
    assert.equal(container.association, 'component-id');
    assert.equal(container.rangeGroupId, '1');
    assert.match(guide.warnings.join('\n'), /model geometry/);
});

test('includes matching plate preview metadata from the 3MF', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.plates[0].thumbnailFile = 'Metadata/plate_1.png';

    const guide = buildPrintGuide({
        ...metadata,
        platePreviews: {
            'metadata/plate_1.png': 'data:image/png;base64,AAAA',
        },
    });

    assert.equal(guide.plates[0].name, 'SpoolPod');
    assert.equal(guide.plates[0].thumbnailFile, 'Metadata/plate_1.png');
    assert.equal(guide.plates[0].thumbnail, 'data:image/png;base64,AAAA');
});

test('includes readable object and STL instance structure', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.objects = [
        {
            id: '2',
            name: 'TEST_Cream.stl',
            sourceFiles: ['TEST_Cream.stl'],
            partIds: ['1'],
            settings: { extruder: '1', outer_wall_speed: '30' },
            parts: [
                {
                    id: '1',
                    name: 'TEST_Cream.stl',
                    sourceFile: 'TEST_Cream.stl',
                    settings: {},
                },
            ],
        },
        {
            id: '5',
            name: 'Assembly',
            sourceFiles: ['TEST_Cream.stl'],
            partIds: ['3', '4'],
            settings: { extruder: '2', outer_wall_speed: '70' },
            parts: [
                {
                    id: '3',
                    name: 'TEST_Cream.stl',
                    sourceFile: 'TEST_Cream.stl',
                    settings: { extruder: '2', outer_wall_speed: '20' },
                },
                {
                    id: '4',
                    name: 'TEST_Cream.stl',
                    sourceFile: 'TEST_Cream.stl',
                    settings: { extruder: '3' },
                },
            ],
        },
    ];
    metadata.modelSettings.plates = [{
        id: '1',
        name: 'Plate 1',
        objectIds: ['2', '5'],
        modelInstances: [
            { objectId: '2', instanceId: '0' },
            { objectId: '5', instanceId: '0' },
        ],
    }];

    const guide = buildPrintGuide(metadata);
    const standalone = guide.objects.find(object => object.name === 'TEST_Cream.stl');
    const assembly = guide.objects.find(object => object.name === 'Assembly');

    assert.deepEqual(
        standalone.instances.map(instance => [instance.instance, instance.sourceFile]),
        [[1, 'TEST_Cream.stl']]
    );
    assert.deepEqual(
        assembly.instances.map(instance => [instance.instance, instance.sourceFile]),
        [[1, 'TEST_Cream.stl'], [2, 'TEST_Cream.stl']]
    );

    const markdown = generateMarkdown(guide, metadata.globalSettings);
    assert.match(markdown, /#### Objects/);
    assert.match(markdown, /\*\*Object 1 — TEST\\_Cream\.stl\*\*/);
    assert.match(markdown, /\*\*Object 2 — Assembly\*\*/);
    assert.match(markdown, /Instance 1 — TEST\\_Cream\.stl/);
    assert.match(markdown, /Instance 2 — TEST\\_Cream\.stl/);
});

test('filters range boilerplate but preserves every original modifier boundary', () => {
    const guide = buildPrintGuide(sampleMetadata());
    const cap = guide.objects.find(object => object.id === '4');
    const container = guide.objects.find(object => object.id === '2');

    assert.deepEqual(
        cap.ranges[0].changes.map(change => [change.key, change.value]),
        [
            ['sparse_infill_density', '40%'],
            ['wall_loops', '4'],
        ]
    );
    assert.equal(cap.ranges.length, 4);
    assert.equal(cap.ranges[1].minZ, 0.6);
    assert.equal(cap.ranges[1].maxZ, 2);
    assert.equal(cap.ranges[2].minZ, 2);
    assert.equal(cap.ranges[2].maxZ, 7.8);
    assert.equal(container.ranges.at(-1).minZ, 41);
    assert.equal(container.ranges.at(-1).maxZ, 99);
    assert.ok(!cap.ranges.some(range => range.minZ === 41));
    assert.ok(
        cap.ranges[2].changes.some(change => change.key === 'sparse_infill_density' && change.value === '15%'),
        'preserves distinct 2–7.8 modifier'
    );
    assert.ok(
        cap.ranges[3].changes.some(change => change.key === 'top_shell_layers' && change.value === '0'),
        'preserves explicit range setting even when it matches the object base'
    );
    assert.ok(
        container.ranges.at(-1).changes.some(change => (
            change.key === 'ensure_vertical_shell_thickness' && change.value === 'none'
        )),
        'preserves explicitly stored non-boilerplate range values'
    );
});

test('retains unknown slicer-specific settings instead of allow-listing keys', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.objects[0].settings.future_vendor_setting = 'enabled-mode';
    metadata.rangeGroups[1].ranges[0].settings.future_range_setting = '17';

    const guide = buildPrintGuide(metadata);
    const cap = guide.objects.find(object => object.id === '4');

    assert.ok(cap.baseOverrides.some(entry => entry.key === 'future_vendor_setting'));
    assert.ok(cap.ranges[0].changes.some(entry => entry.key === 'future_range_setting'));
});

test('produces structured object summaries for export', () => {
    const guide = buildPrintGuide(sampleMetadata());

    assert.deepEqual(
        guide.objects.map(object => object.name),
        ['cap.stl', 'container.stl']
    );
    assert.equal(guide.objects[0].ranges.length, 4);
    assert.equal(guide.objects[1].ranges.length, 4);
    assert.equal(guide.objects[0].sourceFiles[0], 'cap.stl');
    assert.equal(guide.objects[1].sourceFiles[0], 'container.stl');
});

test('preserves assembly and STL instance overrides separately', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.objects.push({
        id: '3',
        name: 'Assembly',
        sourceFiles: ['TEST_Cream.stl'],
        partIds: ['1'],
        settings: {
            extruder: '2',
            outer_wall_speed: '70',
        },
        parts: [
            {
                id: '1',
                name: 'TEST_Cream.stl',
                sourceFile: 'TEST_Cream.stl',
                settings: {
                    extruder: '2',
                    outer_wall_speed: '20',
                },
            },
            {
                id: '1',
                name: 'TEST_Cream.stl',
                sourceFile: 'TEST_Cream.stl',
                settings: {
                    extruder: '3',
                },
            },
        ],
    });

    const guide = buildPrintGuide(metadata);
    const assembly = guide.objects.find(object => object.name === 'Assembly');

    assert.equal(assembly.baseOverrides.find(entry => entry.key === 'outer_wall_speed').value, '70');
    assert.equal(assembly.partOverrides.length, 2);
    assert.equal(assembly.partOverrides[0].instance, 1);
    assert.equal(assembly.partOverrides[0].settings.find(entry => entry.key === 'outer_wall_speed').value, '20');
    assert.equal(assembly.partOverrides[1].settings.find(entry => entry.key === 'extruder').value, '3');
});

test('includes assembly STL instance overrides in Markdown output', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.objects.push({
        id: '3',
        name: 'Assembly',
        sourceFiles: ['TEST_Cream.stl'],
        partIds: ['1'],
        settings: {
            extruder: '2',
            outer_wall_speed: '70',
        },
        parts: [
            {
                id: '1',
                name: 'TEST_Cream.stl',
                sourceFile: 'TEST_Cream.stl',
                settings: {
                    extruder: '2',
                    outer_wall_speed: '20',
                },
            },
        ],
    });

    const guide = buildPrintGuide(metadata);
    const markdown = generateMarkdown(guide, metadata.globalSettings);

    assert.match(markdown, /Assembly \/ STL instance overrides/);
    assert.match(markdown, /Instance 1 — TEST\\_Cream\.stl/);
    assert.match(markdown, /Outer Wall Speed/);
    assert.match(markdown, /\(`outer_wall_speed`\): 20/);
});

test('formats common slicer enum values as readable text', () => {
    const guideApi = require('../print-guide.js');
    assert.equal(guideApi.formatValue('bottom_surface_pattern', 'monotonicline'), 'Monotonic Line');
    assert.equal(guideApi.formatValue('top_surface_pattern', 'monotonicline'), 'Monotonic Line');
    assert.equal(guideApi.formatValue('brim_type', 'outer_only'), 'Outer only');
    assert.equal(guideApi.formatValue('seam_position', 'aligned_back'), 'Aligned back');
    assert.equal(guideApi.formatValue('skirt_type', 'perobject'), 'Per object');
    assert.equal(guideApi.formatValue('wall_generator', 'arachne'), 'Arachne');
    assert.equal(guideApi.formatValue('fuzzy_skin', 'external'), 'External');
});

test('assigns ambiguous height ranges to the assembly with plate-specific instance metadata', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.objects = [
        {
            id: '5',
            name: 'Assembly',
            sourceFiles: ['TEST_Cream.stl'],
            partIds: ['3'],
            settings: { extruder: '2', outer_wall_speed: '70' },
            parts: [
                {
                    id: '3',
                    name: 'TEST_Cream.stl',
                    sourceFile: 'TEST_Cream.stl',
                    settings: { extruder: '2', outer_wall_speed: '20' },
                },
            ],
        },
        {
            id: '10',
            name: 'Assembly',
            sourceFiles: ['TEST_Cream.stl'],
            partIds: ['8', '9'],
            settings: { extruder: '2', outer_wall_speed: '70' },
            parts: [
                {
                    id: '8',
                    name: 'TEST_Cream.stl',
                    sourceFile: 'TEST_Cream.stl',
                    settings: { extruder: '2', fuzzy_skin: 'external', outer_wall_speed: '20' },
                },
                {
                    id: '9',
                    name: 'TEST_Cream.stl',
                    sourceFile: 'TEST_Cream.stl',
                    settings: { extruder: '3' },
                },
            ],
        },
    ];
    metadata.modelSettings.plates = [
        { id: '1', name: 'Plate 1', objectIds: ['5'] },
        { id: '2', name: 'Plate 2', objectIds: ['10'] },
    ];
    metadata.rangeGroups = [
        {
            id: '3',
            ranges: [
                {
                    minZ: 0,
                    maxZ: 2,
                    settings: { extruder: '1', sparse_infill_density: '100%' },
                },
            ],
        },
    ];

    const guide = buildPrintGuide(metadata);
    const plateTwo = guide.objects.find(object =>
        object.name === 'Assembly'
        && object.plates.includes('Plate 2')
    );

    assert.ok(plateTwo);
    assert.equal(plateTwo.ranges.length, 1);
    assert.equal(plateTwo.ranges[0].changes.find(entry => entry.key === 'sparse_infill_density').value, '100%');
    assert.deepEqual(guide.warnings, []);
});

test('generates a shareable Markdown setup summary', () => {
    const metadata = sampleMetadata();
    const markdown = generateMarkdown(buildPrintGuide(metadata), metadata.globalSettings);

    assert.match(markdown, /# SpoolPod — 3MF Setup Summary/);
    assert.match(markdown, /## Project Details/);
    assert.doesNotMatch(markdown, /## Filament/);
    assert.match(markdown, /## Plates/);
    assert.match(markdown, /### SpoolPod/);
    assert.match(markdown, /#### Objects/);
    assert.match(markdown, /\*\*Object 1 — cap\.stl\*\*/);
    assert.match(markdown, /\*\*Object 2 — container\.stl\*\*/);
    assert.match(markdown, /#### Object 1 — cap\.stl/);
    assert.match(markdown, /###### 0\.00 mm–0\.60 mm/);
    assert.match(markdown, /\(`wall_loops`\): 4/);
    assert.match(markdown, /#### 41\.00 mm–99\.00 mm/);
    assert.match(markdown, /## Global Settings/);
    assert.match(markdown, /JSON\/CSV keep the same data/);
});

test('filters recursively empty setting values while retaining valid falsy values', () => {
    assert.equal(hasMeaningfulValue(null), false);
    assert.equal(hasMeaningfulValue(''), false);
    assert.equal(hasMeaningfulValue('   '), false);
    assert.equal(hasMeaningfulValue([]), false);
    assert.equal(hasMeaningfulValue(['']), false);
    assert.equal(hasMeaningfulValue(['', [], [null]]), false);
    assert.equal(hasMeaningfulValue(['value']), true);
    assert.equal(hasMeaningfulValue(0), true);
    assert.equal(hasMeaningfulValue(false), true);
});

test('omits empty global array values from Markdown', () => {
    const metadata = sampleMetadata();
    const markdown = generateMarkdown(buildPrintGuide(metadata), {
        ...metadata.globalSettings,
        default_filament_colour: [''],
        filament_notes: ['', null],
        sparse_infill_density: ['15%'],
    });

    assert.doesNotMatch(markdown, /default_filament_colour/);
    assert.doesNotMatch(markdown, /filament_notes/);
    assert.match(markdown, /Sparse infill density/);
});

test('extracts process, filament, and printer modifications from the 3MF profile list', () => {
    const metadata = sampleMetadata();
    metadata.globalSettings.print_settings_id = '0.16mm Optimal';
    metadata.globalSettings.filament_settings_id = ['PLA Matte - PIP'];
    metadata.globalSettings.printer_settings_id = 'Centauri Carbon 2';
    metadata.globalSettings.different_settings_to_system = [
        'initial_layer_speed;outer_wall_speed',
        'filament_flow_ratio;nozzle_temperature;default_filament_colour',
        'print_host',
    ];
    metadata.globalSettings.initial_layer_speed = '20';
    metadata.globalSettings.outer_wall_speed = '50';
    metadata.globalSettings.filament_flow_ratio = ['1.02'];
    metadata.globalSettings.nozzle_temperature = ['210'];
    metadata.globalSettings.default_filament_colour = [''];
    metadata.globalSettings.print_host = 'example.invalid';

    const guide = buildPrintGuide(metadata);
    assert.deepEqual(
        guide.profileOverrides.map(group => [group.id, group.profileName, group.settings.map(entry => entry.key)]),
        [
            ['process', '0.16mm Optimal', ['initial_layer_speed', 'outer_wall_speed']],
            ['filament', 'PLA Matte - PIP', ['filament_flow_ratio', 'nozzle_temperature']],
            ['printer', 'Centauri Carbon 2', ['print_host']],
        ]
    );

    const markdown = generateMarkdown(guide, metadata.globalSettings);
    assert.match(markdown, /## Profile modifications/);
    assert.match(markdown, /### Process — 0\.16mm Optimal/);
    assert.match(markdown, /Current values differ from the selected profile baseline/);
    assert.match(markdown, /\(`initial_layer_speed`\): 20/);
    assert.doesNotMatch(markdown, /default_filament_colour/);
});

test('formats per-extruder arrays with explicit extruder labels and units', () => {
    const guideApi = require('../print-guide.js');

    assert.equal(
        guideApi.formatValue('fan_max_speed', '100,100,100'),
        'Extruder 1: 100%; Extruder 2: 100%; Extruder 3: 100%'
    );
    assert.equal(
        guideApi.formatValue('nozzle_temperature', '220,215,215'),
        'Extruder 1: 220 °C; Extruder 2: 215 °C; Extruder 3: 215 °C'
    );
    assert.equal(
        guideApi.formatValue('dont_slow_down_outer_wall', '0,1,1'),
        'Extruder 1: Disabled; Extruder 2: Enabled; Extruder 3: Enabled'
    );
});

test('uses filament names and colours for single-extruder multi-material slots', () => {
    const metadata = sampleMetadata();
    metadata.globalSettings.single_extruder_multi_material = '1';
    metadata.globalSettings.physical_extruder_map = ['0'];
    metadata.globalSettings.filament_settings_id = [
        'Elegoo PLA Basic @ECC2',
        'Elegoo PLA Matte @ECC2(project copy)',
        'Elegoo PLA Matte @ECC2(project copy)',
    ];
    metadata.globalSettings.filament_type = ['PLA', 'PLA', 'PLA'];
    metadata.globalSettings.filament_colour = ['#7c4c00', '#d6d6d6', '#f4a4c0'];

    const guide = buildPrintGuide(metadata);
    const guideApi = require('../print-guide.js');

    assert.deepEqual(
        guide.filamentSlots.map(slot => [slot.kind, slot.index, slot.name, slot.color]),
        [
            ['Filament', 1, 'Elegoo PLA Basic', '#7c4c00'],
            ['Filament', 2, 'Elegoo PLA Matte', '#d6d6d6'],
            ['Filament', 3, 'Elegoo PLA Matte', '#f4a4c0'],
        ]
    );
    assert.equal(
        guideApi.formatValue('fan_max_speed', '100,100,100', guide.filamentSlots),
        'Filament 1 · Elegoo PLA Basic: 100%; Filament 2 · Elegoo PLA Matte: 100%; Filament 3 · Elegoo PLA Matte: 100%'
    );
    assert.equal(
        guideApi.formatValue('extruder', '2', guide.filamentSlots),
        'Filament 2 · Elegoo PLA Matte'
    );

    const markdown = generateMarkdown(guide, metadata.globalSettings);
    assert.match(markdown, /\| Filament 1 \| Elegoo PLA Basic \| #7c4c00 \|/);
    assert.match(markdown, /\| Filament 2 \| Elegoo PLA Matte \| #d6d6d6 \|/);
    assert.match(markdown, /\| Filament 3 \| Elegoo PLA Matte \| #f4a4c0 \|/);
    assert.doesNotMatch(markdown, /\*\*Filament 1:\*\*/);
});

test('uses extruder labels for true multi-extruder hardware', () => {
    const metadata = sampleMetadata();
    metadata.globalSettings.single_extruder_multi_material = '0';
    metadata.globalSettings.physical_extruder_map = ['0', '1', '2'];
    metadata.globalSettings.filament_settings_id = [
        'Elegoo PLA Basic @ECC2',
        'Elegoo PLA Matte @ECC2',
        'Elegoo PLA Matte @ECC2',
    ];
    metadata.globalSettings.filament_type = ['PLA', 'PLA', 'PLA'];
    metadata.globalSettings.filament_colour = ['#7c4c00', '#d6d6d6', '#f4a4c0'];

    const guide = buildPrintGuide(metadata);

    assert.deepEqual(
        guide.filamentSlots.map(slot => slot.kind),
        ['Extruder', 'Extruder', 'Extruder']
    );
});

test('renders filament-oriented Markdown rows for first and other layers', () => {
    const metadata = sampleMetadata();
    metadata.globalSettings.single_extruder_multi_material = '1';
    metadata.globalSettings.filament_settings_id = ['PLA Basic', 'PLA Matte', 'PLA Matte'];
    metadata.globalSettings.filament_colour = ['#111111', '#222222', '#333333'];
    metadata.globalSettings.different_settings_to_system = [
        'initial_layer_speed',
        'nozzle_temperature',
        'print_host',
    ];
    metadata.globalSettings.nozzle_temperature = ['220', '215', '215'];
    metadata.globalSettings.nozzle_temperature_initial_layer = ['220', '220', '220'];

    const guide = buildPrintGuide(metadata);
    const markdown = generateMarkdown(guide, metadata.globalSettings);

    assert.match(markdown, /\| Filament 1 · PLA Basic \| Filament 2 · PLA Matte \| Filament 3 · PLA Matte \|/);
    assert.match(markdown, /\| Nozzle Temperature — First Layer \| 220 °C \| 220 °C \| 220 °C \|/);
    assert.match(markdown, /\| Nozzle Temperature — Other Layers \| 220 °C \| 215 °C \| 215 °C \|/);
});
