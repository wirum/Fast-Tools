import {
    downloadFile
} from "../script.js";

export async function convertArchive(file, format, onProgress, shouldDownload = true) {
    const lowerName = file.name.toLowerCase();
    let extension = lowerName.split(".").pop();

    if (lowerName.endsWith(".tar.gz")) {
        extension = "tar.gz";
    }
    let name = file.name;

    if (extension === "tar.gz") {
        name = file.name.slice(0, -7);
    } else {
        name = file.name.slice(0, -(extension.length + 1));
    }

    onProgress?.(5, "Reading archive...");

    let output, outputName, mimeType;

    if (extension === "tar" && format === "tar.gz") {
        onProgress?.(30, "Compressing TAR archive...");

        const tar = new Uint8Array(await file.arrayBuffer());
        output = fflate.gzipSync(tar);

        outputName = `${name}.tar.gz`;
        mimeType = "application/gzip";
    } else if (extension === "tar.gz" && format === "tar") {
        onProgress?.(30, "Decompressing archive...");

        const compressed = new Uint8Array(await file.arrayBuffer());
        output = fflate.gunzipSync(compressed);

        outputName = `${name}.tar`;
        mimeType = "application/x-tar";
    }

    else if (extension === "zip" && format === "tar.gz") {
        const files = await readZip(file, onProgress);

        onProgress?.(50, "Creating TAR archive...");
        const tar = createTar(files, onProgress);

        onProgress?.(80, "Compressing archive...");
        output = fflate.gzipSync(tar);

        outputName = `${name}.tar.gz`;
        mimeType = "application/gzip";
    } else if (extension === "tar.gz" && format === "zip") {
        onProgress?.(15, "Decompressing archive...");
        const compressed = new Uint8Array(await file.arrayBuffer());
        const tar = fflate.gunzipSync(compressed);

        const files = readTar(tar, onProgress);

        onProgress?.(55, "Building ZIP archive...");
        const archive = new JSZip();

        for (const file of files) {
            archive.file(file.name, file.content);
        }

        output = await archive.generateAsync({
            type: "uint8array"
        }, metadata => {
            onProgress?.(55 + metadata.percent * 0.3, "Building ZIP archive...");
        });

        outputName = `${name}.zip`;
        mimeType = "application/zip";
    }

    else {
        throw new Error(`Unsupported conversion from ${extension} to ${format}`);
    }

    const blob = new Blob([output], {
        type: mimeType
    });

    if (shouldDownload) {
        onProgress?.(90, "Preparing download...");
        downloadFile(blob, outputName);
    }

    return { blob, filename: outputName };
}

async function readZip(file, onProgress) {
    const archive = await JSZip.loadAsync(file);

    const files = [];
    const entries = Object.entries(archive.files).filter(([, entry]) => !entry.dir);
    let completed = 0;

    for (const [path, entry] of entries) {
        const content = await entry.async("uint8array");

        files.push({
            name: path,
            content
        });
        completed++;
        onProgress?.(10 + (completed / entries.length) * 35, `Extracting file ${completed} of ${entries.length}...`);
    }
    return files;
}

function createTar(files, onProgress) {
    const blocks = [];

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const header = new Uint8Array(512);

        function writeString(str, offset, length) {
            const bytes = new TextEncoder().encode(str);
            header.set(bytes.slice(0, length), offset);
        }

        function writeOctal(value, offset, length) {
            const octal = value.toString(8).padStart(length - 1, "0") + "\0";
            writeString(octal, offset, length);
        }

        writeString(file.name, 0, 100);
        writeOctal(0o644, 100, 8);
        writeOctal(0, 108, 8);
        writeOctal(0, 116, 8);
        writeOctal(file.content.length, 124, 12);
        writeOctal(Math.floor(Date.now() / 1000), 136, 12);

        header.fill(32, 148, 156);
        header[156] = 48;

        writeString("ustar", 257, 6);
        writeString("00", 263, 2);

        let checksum = 0;

        for (const byte of header) {
            checksum += byte;
        }

        writeString(checksum.toString(8).padStart(6, "0") + "\0 ", 148, 8);

        blocks.push(header);
        blocks.push(file.content);

        const padding = (512 - (file.content.length % 512)) % 512;

        if (padding > 0) {
            blocks.push(new Uint8Array(padding));
        }

        onProgress?.(50 + ((i + 1) / files.length) * 25, `Adding file ${i + 1} of ${files.length}...`);
    }

    blocks.push(new Uint8Array(1024));

    const totalSize = blocks.reduce((sum, block) => sum + block.length, 0);
    const tar = new Uint8Array(totalSize);

    let offset = 0;

    for (const block of blocks) {
        tar.set(block, offset);
        offset += block.length;
    }

    return tar;
}

function readTar(tar, onProgress) {
    const files = [];
    const decoder = new TextDecoder();

    let offset = 0;

    while (offset + 512 <= tar.length) {
        const header = tar.slice(offset, offset + 512);

        if (header.every(byte => byte === 0)) {
            break;
        }

        const name = decoder.decode(header.slice(0, 100)).replace(/\0.*$/, "");
        const sizeText = decoder.decode(header.slice(124, 136)).replace(/\0.*$/, "").trim();
        const size = parseInt(sizeText, 8) || 0;

        const type = header[156];

        if (type === 0 || type === 48) {
            const content = tar.slice(offset + 512, offset + 512 + size);

            files.push({
                name,
                content
            });
        }

        offset += 512 + Math.ceil(size / 512) * 512;
        onProgress?.(15 + (offset / tar.length) * 35, "Extracting TAR archive...");
    }
    return files;
}

export function downloadExtractedFile(file) {
    const blob = new Blob([file.content]);

    downloadFile(blob, file.name);
}

export async function downloadExtractedFiles(files) {
    if (!files.length) {
        throw new Error("No extracted files available.");
    }

    for (let i = 0; i < files.length; i++) {
        downloadExtractedFile(files[i]);

        if (i < files.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
}

export async function extractArchive(file, onProgress) {
    const lowerName = file.name.toLowerCase();

    onProgress?.(5, "Reading archive...");

    if (lowerName.endsWith(".zip")) {
        return await readZip(file, onProgress);
    }

    if (lowerName.endsWith(".tar.gz")) {
        onProgress?.(15, "Decompressing archive...");

        const compressed = new Uint8Array(await file.arrayBuffer());
        const tar = fflate.gunzipSync(compressed);

        return readTar(tar, onProgress);
    }

    throw new Error(`Unsupported archive format: ${file.name}`);
}