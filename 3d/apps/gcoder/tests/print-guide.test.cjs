const test = require('node:test');
const assert = require('node:assert/strict');
const {
    buildPrintGuide,
    generateMarkdown,
} = require('../print-guide.js');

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
                ],
            },
        ],
        coreMetadata: {
            Application: 'ElegooSlicer-1.5.3.5',
            OrcaSlicer: '2.4.2',
        },
    };
}

test('maps exact IDs and remaining objects by project order', () => {
    const guide = buildPrintGuide(sampleMetadata());
    const cap = guide.objects.find(object => object.id === '4');
    const container = guide.objects.find(object => object.id === '2');

    assert.equal(cap.association, 'project-order');
    assert.equal(cap.rangeGroupId, '1');
    assert.equal(container.association, 'exact');
    assert.equal(container.rangeGroupId, '2');
    assert.match(guide.warnings.join('\n'), /project order/);
});

test('filters inherited values and merges adjacent equivalent ranges', () => {
    const guide = buildPrintGuide(sampleMetadata());
    const cap = guide.objects.find(object => object.id === '4');
    const container = guide.objects.find(object => object.id === '2');

    assert.deepEqual(
        cap.ranges[0].changes.map(change => [change.key, change.value]),
        [
            ['sparse_infill_density', '40%'],
            ['wall_loops', '6'],
        ]
    );
    assert.equal(container.ranges.length, 2);
    assert.equal(container.ranges[1].minZ, 0.6);
    assert.equal(container.ranges[1].maxZ, 7.8);
    assert.equal(container.ranges[1].sourceRangeCount, 2);
});

test('retains unknown slicer-specific settings instead of allow-listing keys', () => {
    const metadata = sampleMetadata();
    metadata.modelSettings.objects[0].settings.future_vendor_setting = 'enabled-mode';
    metadata.rangeGroups[0].ranges[0].settings.future_range_setting = '17';

    const guide = buildPrintGuide(metadata);
    const cap = guide.objects.find(object => object.id === '4');

    assert.ok(cap.baseOverrides.some(entry => entry.key === 'future_vendor_setting'));
    assert.ok(cap.ranges[0].changes.some(entry => entry.key === 'future_range_setting'));
});

test('generates a copyable Markdown guide', () => {
    const markdown = generateMarkdown(buildPrintGuide(sampleMetadata()));

    assert.match(markdown, /# SpoolPod — Print Guide/);
    assert.match(markdown, /### cap\.stl/);
    assert.match(markdown, /\*\*0\.00 mm–0\.60 mm\*\*/);
    assert.match(markdown, /\(`wall_loops`\): 6/);
    assert.match(markdown, /matched by project order/);
});
