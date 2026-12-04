export function decodeText(buffer) {
    const bytes = new Uint8Array(buffer);

    if (
        bytes[0] === 0xEF &&
        bytes[1] === 0xBB &&
        bytes[2] === 0xBF
    ) {
        return new TextDecoder("utf-8").decode(bytes);
    }

    if (
        bytes[0] === 0xFF &&
        bytes[1] === 0xFE
    ) {
        return new TextDecoder("utf-16le").decode(bytes);
    }

    if (
        bytes[0] === 0xFE &&
        bytes[1] === 0xFF
    ) {
        return new TextDecoder("utf-16be").decode(bytes);
    }

    try {
        return new TextDecoder("utf-8", {
            fatal: true
        }).decode(bytes);
    } catch {
        return new TextDecoder("windows-1252").decode(bytes);
    }
}