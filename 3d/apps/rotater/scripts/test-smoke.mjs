#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { computeExportCropFrameRect } from '../modules/export-crop-frame.js';
import { ensureAndConfigureExportPreviewCameraController } from '../modules/export-preview-camera.js';
import { shouldUseThumbnailContrastMat } from '../modules/thumbnail-mat.js';
import { queueModelPartSelectionThumbnailRefreshController } from '../modules/model-picker-controller.js';
import { createUploadActionController } from '../modules/upload-action-controller.js';

const ROOT = process.cwd();

function fail(message) {
  console.error(`FAIL: ${message}`);
  process.exit(1);
}

function pass(message) {
  console.log(`PASS: ${message}`);
}

function assertFile(relPath) {
  const full = path.join(ROOT, relPath);
  if (!fs.existsSync(full)) fail(`Missing file: ${relPath}`);
  pass(`Found ${relPath}`);
  return full;
}

function checkJson(relPath) {
  const full = assertFile(relPath);
  try {
    JSON.parse(fs.readFileSync(full, 'utf8'));
    pass(`Valid JSON: ${relPath}`);
  } catch (err) {
    fail(`Invalid JSON in ${relPath}: ${err.message}`);
  }
}

function checkNodeSyntax(relPath) {
  const full = assertFile(relPath);
  try {
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
    pass(`Syntax OK: ${relPath}`);
  } catch (err) {
    const stderr = err?.stderr?.toString?.() || err.message;
    fail(`Syntax check failed for ${relPath}: ${stderr}`);
  }
}

function stripEsmSyntaxForCompile(source) {
  return source
    .replace(/^\s*import\s+[^;]+;\s*$/gm, '')
    .replace(/\bimport\.meta\b/g, '({})')
    .replace(/^\s*export\s+default\s+/gm, '')
    .replace(/^\s*export\s+(?=(async\s+)?function|const\s+|let\s+|var\s+|class\s+)/gm, '')
    .replace(/^\s*export\s*\{[^}]*\}\s*;?\s*$/gm, '');
}

function checkCompileSyntax(relPath) {
  const full = assertFile(relPath);
  try {
    const source = fs.readFileSync(full, 'utf8');
    const compileSource = stripEsmSyntaxForCompile(source);
    // Compile only; do not execute. This catches malformed token structure reliably.
    new Function(compileSource);
    pass(`Compile syntax OK: ${relPath}`);
  } catch (err) {
    fail(`Compile syntax failed for ${relPath}: ${err.message}`);
  }
}

function expectSubstring(relPath, needle) {
  const full = assertFile(relPath);
  const content = fs.readFileSync(full, 'utf8');
  if (!content.includes(needle)) fail(`Expected '${needle}' in ${relPath}`);
  pass(`Found '${needle}' in ${relPath}`);
}

function checkBehavior(label, assertion) {
  try {
    assertion();
    pass(label);
  } catch (err) {
    fail(`${label}: ${err.message}`);
  }
}

console.log('Running Rotater smoke checks...');

assertFile('index.html');
assertFile('script.js');
assertFile('modules/shade-system.js');
assertFile('style.css');
assertFile('modules/stl-parse-worker.js');
assertFile('modules/model-picker-floating.js');
assertFile('modules/model-edit-commit.js');
assertFile('modules/settings-url-sync.js');
assertFile('modules/upload-action-controller.js');
assertFile('modules/upload-choice-ui.js');
assertFile('modules/export-collapsed-confirm.js');
assertFile('modules/export-collapsed-summary.js');
assertFile('modules/export-labels.js');
assertFile('modules/export-workspace.js');
assertFile('modules/export-transparency-sync.js');
assertFile('modules/export-panel-state.js');
assertFile('modules/export-motion-labels.js');
assertFile('modules/export-estimate.js');
assertFile('modules/export-format-sync.js');
assertFile('modules/export-preview-details.js');
assertFile('modules/desktop-v2-rail-layout.js');
assertFile('modules/export-preview-activity.js');
assertFile('modules/export-preview-scene-state.js');
assertFile('modules/export-preview-timing.js');
assertFile('modules/export-preview-transparency.js');
assertFile('modules/export-preview-dimensions.js');
assertFile('modules/export-preview-camera.js');
assertFile('modules/export-preview-render-target.js');
assertFile('modules/export-preview-readback.js');
assertFile('modules/export-preview-crop-overlay.js');
assertFile('modules/export-preview-refresh.js');
assertFile('modules/export-preview-render-pass.js');
assertFile('modules/export-preview-canvas-commit.js');
assertFile('modules/export-preview-camera-state.js');
assertFile('modules/export-preview-readback-commit.js');
assertFile('modules/export-preview-overlays.js');
assertFile('modules/export-preview-target-size.js');
assertFile('modules/export-preview-resources.js');
assertFile('modules/export-preview-preflight.js');
assertFile('modules/export-preview-canvas-prep.js');
assertFile('modules/export-preview-pipeline.js');
assertFile('modules/export-preview-update.js');
assertFile('modules/export-preview-state-commit.js');
assertFile('modules/export-preview-update-context.js');
assertFile('modules/export-preview-runtime.js');
assertFile('modules/export-panel-drag.js');
assertFile('modules/thumbnail-mat.js');
assertFile('modules/export-workspace-runtime.js');
assertFile('modules/export-crop-ui.js');
assertFile('modules/export-crop-frame.js');
assertFile('modules/crop-dimensions-dock.js');
assertFile('modules/export-progress-overlay.js');
assertFile('modules/export-status.js');
assertFile('modules/export-busy-state.js');
assertFile('modules/export-progress-timing.js');
assertFile('modules/export-download.js');
assertFile('modules/export-filename.js');
assertFile('modules/export-gif-runtime.js');
assertFile('modules/export-mp4-preflight.js');
assertFile('modules/export-mp4-encoder-queue.js');
assertFile('modules/export-mp4-codec-config.js');
assertFile('modules/export-mp4-scene-prep.js');
assertFile('modules/export-mp4-runtime.js');
assertFile('modules/right-pan-lock.js');

checkJson('color-rules.json');
checkJson('presets.json');

checkNodeSyntax('script.js');
checkNodeSyntax('modules/shade-system.js');
checkNodeSyntax('modules/stl-parse-worker.js');
checkNodeSyntax('modules/model-picker-floating.js');
checkNodeSyntax('modules/model-edit-commit.js');
checkNodeSyntax('modules/settings-url-sync.js');
checkNodeSyntax('modules/upload-action-controller.js');
checkNodeSyntax('modules/upload-choice-ui.js');
checkNodeSyntax('modules/export-collapsed-confirm.js');
checkNodeSyntax('modules/export-collapsed-summary.js');
checkNodeSyntax('modules/export-labels.js');
checkNodeSyntax('modules/export-workspace.js');
checkNodeSyntax('modules/export-transparency-sync.js');
checkNodeSyntax('modules/export-panel-state.js');
checkNodeSyntax('modules/export-motion-labels.js');
checkNodeSyntax('modules/export-estimate.js');
checkNodeSyntax('modules/export-format-sync.js');
checkNodeSyntax('modules/export-preview-details.js');
checkNodeSyntax('modules/desktop-v2-rail-layout.js');
checkNodeSyntax('modules/export-preview-activity.js');
checkNodeSyntax('modules/export-preview-scene-state.js');
checkNodeSyntax('modules/export-preview-timing.js');
checkNodeSyntax('modules/export-preview-transparency.js');
checkNodeSyntax('modules/export-preview-dimensions.js');
checkNodeSyntax('modules/export-preview-camera.js');
checkNodeSyntax('modules/export-preview-render-target.js');
checkNodeSyntax('modules/export-preview-readback.js');
checkNodeSyntax('modules/export-preview-crop-overlay.js');
checkNodeSyntax('modules/export-preview-refresh.js');
checkNodeSyntax('modules/export-preview-render-pass.js');
checkNodeSyntax('modules/export-preview-canvas-commit.js');
checkNodeSyntax('modules/export-preview-camera-state.js');
checkNodeSyntax('modules/export-preview-readback-commit.js');
checkNodeSyntax('modules/export-preview-overlays.js');
checkNodeSyntax('modules/export-preview-target-size.js');
checkNodeSyntax('modules/export-preview-resources.js');
checkNodeSyntax('modules/export-preview-preflight.js');
checkNodeSyntax('modules/export-preview-canvas-prep.js');
checkNodeSyntax('modules/export-preview-pipeline.js');
checkNodeSyntax('modules/export-preview-update.js');
checkNodeSyntax('modules/export-preview-state-commit.js');
checkNodeSyntax('modules/export-preview-update-context.js');
checkNodeSyntax('modules/export-preview-runtime.js');
checkNodeSyntax('modules/export-panel-drag.js');
checkNodeSyntax('modules/thumbnail-mat.js');
checkNodeSyntax('modules/export-workspace-runtime.js');
checkNodeSyntax('modules/export-crop-ui.js');
checkNodeSyntax('modules/export-crop-frame.js');
checkNodeSyntax('modules/crop-dimensions-dock.js');
checkNodeSyntax('modules/export-progress-overlay.js');
checkNodeSyntax('modules/export-status.js');
checkNodeSyntax('modules/export-busy-state.js');
checkNodeSyntax('modules/export-progress-timing.js');
checkNodeSyntax('modules/export-download.js');
checkNodeSyntax('modules/export-filename.js');
checkNodeSyntax('modules/export-gif-runtime.js');
checkNodeSyntax('modules/export-mp4-preflight.js');
checkNodeSyntax('modules/export-mp4-encoder-queue.js');
checkNodeSyntax('modules/export-mp4-codec-config.js');
checkNodeSyntax('modules/export-mp4-scene-prep.js');
checkNodeSyntax('modules/export-mp4-runtime.js');
checkNodeSyntax('modules/right-pan-lock.js');
checkNodeSyntax('scripts/bump-build.mjs');
checkNodeSyntax('scripts/setup-precommit-smoke.mjs');
checkCompileSyntax('script.js');
checkCompileSyntax('modules/shade-system.js');
checkCompileSyntax('modules/model-edit-commit.js');
checkCompileSyntax('modules/settings-url-sync.js');
checkCompileSyntax('modules/upload-action-controller.js');
checkCompileSyntax('modules/upload-choice-ui.js');
checkCompileSyntax('modules/export-collapsed-confirm.js');
checkCompileSyntax('modules/export-collapsed-summary.js');
checkCompileSyntax('modules/export-labels.js');
checkCompileSyntax('modules/export-workspace.js');
checkCompileSyntax('modules/export-transparency-sync.js');
checkCompileSyntax('modules/export-panel-state.js');
checkCompileSyntax('modules/export-motion-labels.js');
checkCompileSyntax('modules/export-estimate.js');
checkCompileSyntax('modules/export-format-sync.js');
checkCompileSyntax('modules/export-preview-details.js');
checkCompileSyntax('modules/desktop-v2-rail-layout.js');
checkCompileSyntax('modules/export-preview-activity.js');
checkCompileSyntax('modules/export-preview-scene-state.js');
checkCompileSyntax('modules/export-preview-timing.js');
checkCompileSyntax('modules/export-preview-transparency.js');
checkCompileSyntax('modules/export-preview-dimensions.js');
checkCompileSyntax('modules/export-preview-camera.js');
checkCompileSyntax('modules/export-preview-render-target.js');
checkCompileSyntax('modules/export-preview-readback.js');
checkCompileSyntax('modules/export-preview-crop-overlay.js');
checkCompileSyntax('modules/export-preview-refresh.js');
checkCompileSyntax('modules/export-preview-render-pass.js');
checkCompileSyntax('modules/export-preview-canvas-commit.js');
checkCompileSyntax('modules/export-preview-camera-state.js');
checkCompileSyntax('modules/export-preview-readback-commit.js');
checkCompileSyntax('modules/export-preview-overlays.js');
checkCompileSyntax('modules/export-preview-target-size.js');
checkCompileSyntax('modules/export-preview-resources.js');
checkCompileSyntax('modules/export-preview-preflight.js');
checkCompileSyntax('modules/export-preview-canvas-prep.js');
checkCompileSyntax('modules/export-preview-pipeline.js');
checkCompileSyntax('modules/export-preview-update.js');
checkCompileSyntax('modules/export-preview-state-commit.js');
checkCompileSyntax('modules/export-preview-update-context.js');
checkCompileSyntax('modules/export-preview-runtime.js');
checkCompileSyntax('modules/export-panel-drag.js');
checkCompileSyntax('modules/thumbnail-mat.js');
checkCompileSyntax('modules/export-workspace-runtime.js');
checkCompileSyntax('modules/export-crop-ui.js');
checkCompileSyntax('modules/export-crop-frame.js');
checkCompileSyntax('modules/crop-dimensions-dock.js');
checkCompileSyntax('modules/export-progress-overlay.js');
checkCompileSyntax('modules/export-status.js');
checkCompileSyntax('modules/export-busy-state.js');
checkCompileSyntax('modules/export-progress-timing.js');
checkCompileSyntax('modules/export-download.js');
checkCompileSyntax('modules/export-filename.js');
checkCompileSyntax('modules/export-gif-runtime.js');
checkCompileSyntax('modules/export-mp4-preflight.js');
checkCompileSyntax('modules/export-mp4-encoder-queue.js');
checkCompileSyntax('modules/export-mp4-codec-config.js');
checkCompileSyntax('modules/export-mp4-scene-prep.js');
checkCompileSyntax('modules/export-mp4-runtime.js');
checkCompileSyntax('modules/right-pan-lock.js');

expectSubstring('index.html', 'id="btnResetEverything"');
expectSubstring('index.html', 'id="btnClearBuildPlate"');
expectSubstring('index.html', 'id="btnLoadBenchy"');
expectSubstring('index.html', 'id="exportFormat"');
expectSubstring('index.html', 'data-copy-link-label');
expectSubstring('styles/_sidebar.css', 'html.theme-dark .export-format-tab--size.is-active .export-size-dimensions');
expectSubstring('styles/_export-panel.css', '.thumb-select-btn.is-static .thumb-select-text');
expectSubstring('styles/_export-panel.css', 'var(--thumbnail-mat-color, #bbb8da)');
expectSubstring('script.js', "modelPartSelectorBtn?.addEventListener('contextmenu'");
expectSubstring('script.js', '_pendingCanvasModelContextMenu');
expectSubstring('script.js', "closeUploadChoicePrompt('append')");
expectSubstring('script.js', 'retainedExistingIndices');
expectSubstring('index.html', 'class="upload-choice-dropzone-limit">150 MB max per file</span>');
expectSubstring('script.js', 'function resetEverything()');
expectSubstring('script.js', 'async function clearBuildPlateModels()');
expectSubstring('script.js', 'function restoreSettings()');
expectSubstring('script.js', 'function saveSettings()');
expectSubstring('script.js', 'const IMPORT_STL_LIMITS = {');
expectSubstring('script.js', 'const EXPORT_GUARD_LIMITS = {');
expectSubstring('script.js', 'maxCompressionRatio');
expectSubstring('script.js', 'function validateExportWorkload(');
expectSubstring('script.js', 'function getExportCapabilityMultiplier(');
expectSubstring('script.js', 'async function parseStlItemsWithWorker(');
expectSubstring('script.js', 'async function parseSingleStlGeometry(');
expectSubstring('script.js', 'async function parseMultipartStlGeometries(');

checkBehavior('Incomplete Recipe action is absent from the export menu', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const script = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
  assert.equal(html.includes('id="btnGenerateRecipe"'), false);
  assert.equal(script.includes("document.getElementById('btnGenerateRecipe')"), false);
});

const originalCropRect = computeExportCropFrameRect({
  viewportWidth: 315,
  viewportHeight: 680,
  targetAspect: 720 / 1280,
  uiScale: 0.82,
});
const cachedCropScale = originalCropRect.sh / 680;
const expandedCropRect = computeExportCropFrameRect({
  viewportWidth: 768,
  viewportHeight: 680,
  targetAspect: 720 / 1280,
  uiScale: 0.82,
  cachedVerticalScale: cachedCropScale,
});
const tallerCropRect = computeExportCropFrameRect({
  viewportWidth: 500,
  viewportHeight: 1020,
  targetAspect: 720 / 1280,
  uiScale: 0.82,
  cachedVerticalScale: cachedCropScale,
});

checkBehavior('Crop frame stays the same size and recenters when the viewport widens', () => {
  assert.deepEqual(expandedCropRect, {
    sx: 255,
    sy: 110,
    sw: originalCropRect.sw,
    sh: originalCropRect.sh,
  });
});
checkBehavior('Crop frame scale follows viewport height changes', () => {
  assert.ok(Math.abs((tallerCropRect.sh / 1020) - cachedCropScale) < 0.001);
});

let appliedPreviewCameraState = null;
const previewCam = {
  fov: 0,
  near: 0,
  far: 0,
  up: { copy() { } },
  aspect: 1,
  zoom: 1,
  updateProjectionMatrix() { },
};
ensureAndConfigureExportPreviewCameraController({
  previewCam,
  sourceCamera: {
    fov: 45,
    near: 0.1,
    far: 500,
    up: {},
    zoom: 1,
  },
  pxW: 720,
  pxH: 1280,
  exportFrameEnabled: true,
  getOrbitFrameState: () => ({
    target: 'live-target',
    dist: 12,
    elev: 0.1,
    az: 0.4,
  }),
  setCameraFromOrbitState: (cam, target, dist, elev, az) => {
    appliedPreviewCameraState = { cam, target, dist, elev, az };
  },
  exportCamState: {
    exportCamDist: 8,
    exportCamElev: 0.3,
    exportCamZoom: 1.5,
  },
});
checkBehavior('Crop preview camera reuses committed export framing', () => {
  assert.deepEqual(appliedPreviewCameraState, {
    cam: previewCam,
    target: 'live-target',
    dist: 8,
    elev: 0.3,
    az: 0.4,
  });
  assert.equal(previewCam.zoom, 1.5);
});

checkBehavior('Light-on-light thumbnails use the adaptive contrast mat', () => {
  assert.equal(shouldUseThumbnailContrastMat({
    modelColor: '#cacdd3',
    surfaceColor: '#ffffff',
  }), true);
  assert.equal(shouldUseThumbnailContrastMat({
    modelColor: '#ffffff',
    surfaceColor: '#f6f5ff',
  }), true);
});
checkBehavior('Contrasting thumbnail surfaces keep the original rendering', () => {
  assert.equal(shouldUseThumbnailContrastMat({
    modelColor: '#cacdd3',
    surfaceColor: '#1f1a47',
  }), false);
  assert.equal(shouldUseThumbnailContrastMat({
    modelColor: '#0a0a0a',
    surfaceColor: '#ffffff',
  }), false);
});

checkBehavior('Model selection refreshes its summary thumbnail without Background Sync', () => {
  let queuedTargets = 'not-called';
  const targets = queueModelPartSelectionThumbnailRefreshController({
    selectedIndices: [1],
    queueModelPartThumbsRender: (nextTargets) => {
      queuedTargets = nextTargets;
    },
  });
  assert.deepEqual(targets, [1]);
  assert.deepEqual(queuedTargets, [1]);

  const allTargets = queueModelPartSelectionThumbnailRefreshController({
    selectedIndices: [],
    queueModelPartThumbsRender: (nextTargets) => {
      queuedTargets = nextTargets;
    },
  });
  assert.equal(allTargets, null);
  assert.equal(queuedTargets, null);
});

const uploadActionController = createUploadActionController();
const appendPrompt = uploadActionController.beginPrompt();
uploadActionController.resolvePrompt({
  action: 'append',
  incomingFiles: [{ name: 'new.stl' }],
  retainedExistingIndices: [1],
});
const appendPlan = await appendPrompt;
checkBehavior('Upload append keeps the staged plate plan', () => {
  assert.equal(appendPlan.action, 'append');
  assert.deepEqual(appendPlan.incomingFiles, [{ name: 'new.stl' }]);
  assert.deepEqual(appendPlan.retainedExistingIndices, [1]);
});

console.log('All smoke checks passed.');
