#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const root = execFileSync('git', ['rev-parse', '--show-toplevel'], {
    cwd: process.cwd(),
    encoding: 'utf8',
}).trim();
const args = process.argv.slice(2);
const stagedOnly = args.includes('--staged');
const stageOutput = args.includes('--stage');
const suppliedFiles = args.filter(arg => !arg.startsWith('--'));

function normalizeRelative(filePath) {
    const absolute = path.isAbsolute(filePath) ? filePath : path.resolve(root, filePath);
    return path.relative(root, absolute).split(path.sep).join('/');
}

function listPngFiles(directory) {
    if (!fs.existsSync(directory)) return [];

    const files = [];
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        if (entry.isDirectory() && /^(?:_archive|_ARCHIVE|_IGNORE)$/i.test(entry.name)) continue;
        const entryPath = path.join(directory, entry.name);
        if (entry.isDirectory()) files.push(...listPngFiles(entryPath));
        else if (entry.isFile() && /\.png$/i.test(entry.name)) files.push(normalizeRelative(entryPath));
    }
    return files;
}

function getCandidates() {
    if (suppliedFiles.length > 0) {
        return suppliedFiles.map(normalizeRelative);
    }

    if (stagedOnly) {
        const output = execFileSync('git', [
            'diff',
            '--cached',
            '--name-only',
            '--diff-filter=ACMR',
            '-z',
        ], {
            cwd: root,
            encoding: 'utf8',
        });
        return output.split('\0').filter(Boolean);
    }

    return listPngFiles(path.join(root, 'assets', 'previews'));
}

const candidates = getCandidates()
    .filter(file => file.startsWith('assets/previews/') && /\.png$/i.test(file));

if (candidates.length === 0) {
    process.exit(0);
}

const ffmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
if (ffmpeg.error?.code === 'ENOENT' || ffmpeg.status !== 0) {
    console.error('[preview optimizer] FFmpeg is required to optimize staged app preview PNGs.');
    console.error('Install FFmpeg, then rerun the commit.');
    process.exit(1);
}

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'mindcubby-previews-'));

try {
    for (const relativeSource of candidates) {
        const relativeOutput = relativeSource.replace(/\.png$/i, '.jpg');
        const absoluteOutput = path.join(root, relativeOutput);
        let absoluteInput = path.join(root, relativeSource);

        if (stagedOnly) {
            const stagedInput = execFileSync('git', ['show', `:${relativeSource}`], {
                cwd: root,
            });
            absoluteInput = path.join(
                temporaryDirectory,
                `${path.basename(relativeSource, path.extname(relativeSource))}-${candidates.indexOf(relativeSource)}.png`,
            );
            fs.writeFileSync(absoluteInput, stagedInput);
        } else if (!fs.existsSync(absoluteInput)) {
            throw new Error(`Preview source does not exist: ${relativeSource}`);
        }

        fs.mkdirSync(path.dirname(absoluteOutput), { recursive: true });
        execFileSync('ffmpeg', [
            '-y',
            '-hide_banner',
            '-loglevel', 'error',
            '-i', absoluteInput,
            '-vf', 'scale=384:-2',
            '-frames:v', '1',
            '-q:v', '3',
            absoluteOutput,
        ], {
            cwd: root,
            stdio: 'inherit',
        });

        console.log(`[preview optimizer] ${relativeSource} -> ${relativeOutput}`);

        if (stageOutput) {
            execFileSync('git', ['add', '--', relativeOutput], { cwd: root });
            execFileSync('git', ['rm', '--cached', '--ignore-unmatch', '--quiet', '--', relativeSource], {
                cwd: root,
            });
        }
    }
} finally {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}
