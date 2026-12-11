import {
    downloadFile
} from "../script.js";

export async function convertArchive(file, format) {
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

    console.log("[FileOn] Archive received:", file.name);
    console.log("[FileOn] Input format:", extension);
    console.log("[FileOn] Output format:", format);

    let output, outputName, mimeType;

    if (extension === "zip" && format === "tar.gz") {
        const files = await readZip(file);

        const tar = createTar(files);

        output = fflate.gzipSync(tar);

        outputName = `${name}.tar.gz`;
        mimeType = "application/gzip";
    } else if (extension === "tar.gz" && format === "zip") {
        const compressed = new Uint8Array(await file.arrayBuffer());
        const tar = fflate.gunzipSync(compressed);

        const files = readTar(tar);

        const archive = new JSZip();

        for (const file of files) {
            archive.file(file.name, file.content);
        }

        output = await archive.generateAsync({
            type: "uint8array"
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

    downloadFile(blob, outputName);
}

async function readZip(file) {
    const archive = await JSZip.loadAsync(file);

    const files = [];

    for (const [path, entry] of Object.entries(archive.files)) {
        if (entry.dir) {
            continue;
        }

        const content = await entry.async("uint8array");

        files.push({
            name: path,
            content
        });
    }
    return files;
}

function createTar(files) {
    const blocks = [];

    for (const file of files) {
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

function readTar(tar) {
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
    }
    return files;
}