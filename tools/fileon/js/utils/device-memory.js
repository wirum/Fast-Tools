export function getDeviceMemory() {
    if ("deviceMemory" in navigator) {
        return navigator.deviceMemory;
    }
    return null;
}

export function getFileWarningThreshold() {
    const memory = navigator.deviceMemory;

    if (!memory) {
        return 20;
    }

    return Math.ceil(memory * 5);
}