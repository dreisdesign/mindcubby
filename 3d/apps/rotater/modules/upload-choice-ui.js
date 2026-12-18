function normalizeIncomingFiles(fileList) {
    return Array.from(fileList || []).filter((file) => {
        const name = String(file?.name || '');
        return /\.(stl|zip)$/i.test(name);
    });
}

function getUploadIncomingLabel(files) {
    const arr = Array.from(files || []).filter(Boolean);
    if (!arr.length) return 'your STL or ZIP files';
    return arr.length > 1 ? `${arr.length} files` : `"${arr[0]?.name || 'file'}"`;
}

function normalizeExistingFiles(fileList) {
    return Array.from(fileList || [])
        .map((file, index) => ({
            ...file,
            name: String(file?.name || file || `Model ${index + 1}`),
            existingIndex: Number.isInteger(file?.existingIndex) ? file.existingIndex : index,
        }))
        .filter((file) => file.name);
}

export function createUploadChoiceUiController({
    textEl,
    instructionEl,
    decisionEl,
    actionsRightEl,
    fileListWrapEl,
    fileListEl,
    showMoreBtn,
    previewLimit = 5,
} = {}) {
    let existingFiles = [];
    let incomingFiles = [];
    let plateInitialized = false;
    let showAllFiles = false;

    const getVisibleEntries = () => [
        ...existingFiles.map((file, index) => ({ file, source: 'existing', sourceIndex: index })),
        ...incomingFiles.map((file, index) => ({ file, source: 'incoming', sourceIndex: index })),
    ];

    const setStepState = (hasIncomingFiles = incomingFiles.length > 0) => {
        if (decisionEl) {
            decisionEl.hidden = existingFiles.length === 0 && incomingFiles.length === 0;
        }
        if (actionsRightEl) actionsRightEl.hidden = !hasIncomingFiles;
    };

    const syncPromptText = () => {
        if (!textEl && !instructionEl) return;
        if (incomingFiles.length > 0) {
            const incomingLabel = getUploadIncomingLabel(incomingFiles);
            if (textEl) textEl.textContent = `Choose how to load ${incomingLabel}.`;
            if (instructionEl) instructionEl.textContent = 'Review the listed files, then add them to this plate or create a new one.';
        } else if (existingFiles.length > 0) {
            if (textEl) {
                textEl.textContent = `${existingFiles.length} ${existingFiles.length === 1 ? 'file is' : 'files are'} currently on the plate.`;
            }
            if (instructionEl) instructionEl.textContent = 'Choose files to add, or remove a file from the list.';
        } else {
            if (textEl) textEl.textContent = 'Drop STL or ZIP files here, or click Browse.';
            if (instructionEl) instructionEl.textContent = 'Choose files to add to this plate or start a new one.';
        }
    };

    const renderFileList = () => {
        if (!fileListWrapEl || !fileListEl) return;

        fileListEl.textContent = '';
        const entries = getVisibleEntries();
        const total = entries.length;
        if (!total) {
            fileListWrapEl.hidden = true;
            if (showMoreBtn) showMoreBtn.hidden = true;
            return;
        }

        fileListWrapEl.hidden = false;
        const showAll = showAllFiles || total <= previewLimit;
        const visibleFiles = showAll ? entries : entries.slice(0, previewLimit);

        visibleFiles.forEach(({ file, source, sourceIndex }, index) => {
            const item = document.createElement('li');
            item.className = 'upload-choice-file-item';
            item.classList.toggle('is-existing', source === 'existing');
            item.classList.toggle('is-incoming', source === 'incoming');

            const idx = document.createElement('span');
            idx.className = 'upload-choice-file-index';
            idx.textContent = String(index + 1).padStart(2, '0');

            const details = document.createElement('span');
            details.className = 'upload-choice-file-details';

            const name = document.createElement('span');
            name.className = 'upload-choice-file-name';
            name.textContent = file?.name || 'Unnamed file';

            const sourceLabel = document.createElement('span');
            sourceLabel.className = 'upload-choice-file-source';
            sourceLabel.textContent = source === 'existing' ? 'On plate' : 'New';

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'upload-choice-file-remove';
            removeBtn.setAttribute('aria-label', `Remove ${file?.name || 'file'}`);
            removeBtn.title = `Remove ${file?.name || 'file'}`;
            removeBtn.dataset.removeFileSource = source;
            removeBtn.dataset.removeFileIndex = String(sourceIndex);
            removeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';

            details.append(name, sourceLabel);
            item.append(idx, details, removeBtn);
            fileListEl.appendChild(item);
        });

        if (!showMoreBtn) return;
        if (total > previewLimit) {
            showMoreBtn.hidden = false;
            showMoreBtn.textContent = showAll ? 'Show less' : `Show ${total - previewLimit} more`;
            showMoreBtn.setAttribute('aria-expanded', showAll ? 'true' : 'false');
        } else {
            showMoreBtn.hidden = true;
        }
    };

    const setFiles = (fileList) => {
        incomingFiles = normalizeIncomingFiles(fileList);
        showAllFiles = false;
        syncPromptText();
        renderFileList();
        setStepState(incomingFiles.length > 0);
    };

    const setExistingFiles = (fileList) => {
        existingFiles = normalizeExistingFiles(fileList);
        plateInitialized = true;
        showAllFiles = false;
        syncPromptText();
        renderFileList();
        setStepState(incomingFiles.length > 0);
    };

    const addFiles = (fileList) => {
        incomingFiles.push(...normalizeIncomingFiles(fileList));
        showAllFiles = false;
        syncPromptText();
        renderFileList();
        setStepState(incomingFiles.length > 0);
    };

    const clearFiles = () => {
        existingFiles = [];
        incomingFiles = [];
        plateInitialized = false;
        showAllFiles = false;
        syncPromptText();
        renderFileList();
        setStepState(false);
    };

    const getRetainedExistingIndices = () => (
        existingFiles
            .map((file) => file.existingIndex)
            .filter((index) => Number.isInteger(index) && index >= 0)
    );

    return {
        setStepState,
        syncPromptText,
        renderFileList,
        setFiles,
        setExistingFiles,
        addFiles,
        clearFiles,
        hasPlateState() {
            return plateInitialized;
        },
        hasIncomingFiles() {
            return incomingFiles.length > 0;
        },
        toggleShowAll() {
            showAllFiles = !showAllFiles;
            renderFileList();
        },
        removeFileAtIndex(index, source = 'incoming') {
            const targetFiles = source === 'existing' ? existingFiles : incomingFiles;
            if (!Number.isInteger(index) || index < 0 || index >= targetFiles.length) return false;
            targetFiles.splice(index, 1);
            showAllFiles = false;
            syncPromptText();
            renderFileList();
            setStepState(incomingFiles.length > 0);
            return true;
        },
        getSelectedFiles() {
            return incomingFiles.slice();
        },
        getRetainedExistingIndices,
        getPlatePlan() {
            return {
                incomingFiles: incomingFiles.slice(),
                retainedExistingIndices: getRetainedExistingIndices(),
            };
        },
    };
}
