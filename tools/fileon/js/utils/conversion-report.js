const conversionLogs = [];

export function addConversionLog(log) {
    conversionLogs.push({
        timestamp: new Date().toISOString(), ...log
    });
}

export function getConversionLogs() {
    return conversionLogs;
}

export function clearConversionLogs() {
    conversionLogs.length = 0;
}

export function generateSummary(logs = conversionLogs) {
    const summary = {
        total: 0,
        completed: 0,
        failed: 0,
        cancelled: 0,
        processing: 0,
        totalInputSize: 0,
        totalOutputSize: 0
    };

    const finalStatuses = ["COMPLETED", "FAILED", "CANCELLED"];

    const latestLogs = new Map();

    for (const log of logs) {
        if (finalStatuses.includes(log.status)) {
            const previous = latestLogs.get(log.fileName);

            if (!previous || log.timestamp >= previous.timestamp) {
                latestLogs.set(log.fileName, log);
            }
        }
    }

    for (const log of latestLogs.values()) {
        summary.total++;

        if (log.status === "COMPLETED") {
            summary.completed++;
        } else if (log.status === "FAILED") {
            summary.failed++;
        } else if (log.status === "CANCELLED") {
            summary.cancelled++;
        }

        summary.totalInputSize += log.inputSize || 0;
        summary.totalOutputSize += log.outputSize || 0;
    }

    summary.processing = logs.filter(log => log.status === "PROCESSING").length;

    return summary;
}

export function generateTXTReport(logs = conversionLogs) {
    const summary = generateSummary(logs);

    let report = "FileOn - Conversion Report\n";
    report += `Generated: ${new Date().toLocaleString()}\n\n`;

    report += "=== SUMMARY ===\n";
    report += `Total files: ${summary.total}\n`;
    report += `Completed: ${summary.completed}\n`;
    report += `Failed: ${summary.failed}\n`;
    report += `Cancelled: ${summary.cancelled}\n`;
    report += `Processing: ${summary.processing}\n`;
    report += `Input size: ${summary.totalInputSize} bytes\n`;
    report += `Output size: ${summary.totalOutputSize} bytes\n\n`;

    report += "=== CONVERSION LOG ===\n";

    for (const log of logs) {
        report += `[${log.timestamp}] [${log.level}] `;
        report += `${log.fileName} | ${log.conversion} | `;
        report += `${log.status} | ${log.details || "No details"}\n`;
    }

    return report;
}

export function generateCSVReport(logs = conversionLogs) {
    const headers = [
        "Timestamp",
        "Level",
        "File",
        "Extension",
        "Conversion",
        "Attempt",
        "Status",
        "Input Size",
        "Output Size",
        "Details"
    ];

    const rows = logs.map(log => [
        log.timestamp,
        log.level,
        log.fileName,
        log.extension,
        log.conversion,
        log.attempt,
        log.status,
        log.inputSize,
        log.outputSize,
        log.details
    ]);

    const escapeCSV = (value) => {
        const text = String(value ?? "");
        return `"${text.replace(/"/g, '""')}"`;
    };

    return [headers.map(escapeCSV).join(","),
    ...rows.map(row => row.map(escapeCSV).join(","))
    ].join("\n");
}

export function downloadReport(content, filename, type) {
    const blob = new Blob([content], {
        type: `${type};charset=utf-8`
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}