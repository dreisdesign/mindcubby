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

    assert.equal(guide.version, 5);
    assert.equal(cap.association, 'geometry');
    assert.equal(cap.rangeGroupId, '2');
    assert.equal(container.association, 'component-id');
    assert.equal(container.rangeGroupId, '1');
    assert.match(guide.warnings.join('\n'), /model geometry/);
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

test('generates a shareable Markdown setup summary', () => {
    const metadata = sampleMetadata();
    const markdown = generateMarkdown(buildPrintGuide(metadata), metadata.globalSettings);

    assert.match(markdown, /# SpoolPod — 3MF Setup Summary/);
    assert.match(markdown, /## cap\.stl/);
    assert.match(markdown, /#### 0\.00 mm–0\.60 mm/);
    assert.match(markdown, /\(`wall_loops`\): 4/);
    assert.match(markdown, /#### 41\.00 mm–99\.00 mm/);
    assert.match(markdown, /## Complete global settings/);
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
