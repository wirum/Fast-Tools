const conversionLogs = [];

const reportTemplateURL = new URL("./reports/conversion-report.html", import.meta.url);

export function addConversionLog(log) {
    conversionLogs.push({
        timestamp: new Date().toISOString(), ...log
    });

    updateExportVisibility();
}

function updateExportVisibility() {
    const hasLogs = conversionLogs.length > 0;
    const reportExport = document.querySelector(".report-export");

    if (reportExport) {
        reportExport.style.display = hasLogs ? "flex" : "none";
    }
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

function formatBytes(bytes) {
    if (!bytes) {
        return "0 Bytes";
    }

    const units = ["Bytes", "KB", "MB", "GB", "TB"];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));

    const value = bytes / Math.pow(1024, index);

    return `${value.toFixed(2)} ${units[index]}`;
}

export async function generateHTMLReport(logs = conversionLogs) {
    const response = await fetch(reportTemplateURL);

    if (!response.ok) {
        throw new Error("Failed to load HTML report template");
    }

    let template = await response.text();

    const summary = generateSummary(logs);

    const rows = logs.map(log => {
        const status = String(log.status || "UNKNOWN")
        const statusClass = status.toLowerCase();

        return `
            <tr>
                <td>${escapeHTML(new Date(log.timestamp).toLocaleString())}</td>
                <td>${escapeHTML(log.level)}</td>
                <td>${escapeHTML(log.fileName)}</td>
                <td>${escapeHTML(log.conversion)}</td>
                <td>${escapeHTML(log.attempt)}</td>
                <td>
                    <span class="status ${escapeHTML(statusClass)}">
                        ${escapeHTML(status)}
                    </span>
                </td>
                <td>${escapeHTML(log.details || "No details")}</td>
            </tr>
        `;
    }).join("");

    const replacements = {
        "{{GENERATED_AT}}": new Date().toLocaleString(),
        "{{TOTAL}}": summary.total,
        "{{COMPLETED}}": summary.completed,
        "{{FAILED}}": summary.failed,
        "{{CANCELLED}}": summary.cancelled,
        "{{INPUT_SIZE}}": formatBytes(summary.totalInputSize),
        "{{OUTPUT_SIZE}}": formatBytes(summary.totalOutputSize),
        "{{LOG_ROWS}}": rows || `
            <tr>
                <td colspan="7" class="empty-state">
                    No conversion logs available.
                </td>
            </tr>
        `
    };

    for (const [placeholder, value] of Object.entries(replacements)) {
        template = template.replaceAll(placeholder, String(value));
    }

    return template;
}

export function setupReportExport() {
    const exportButtons = document.querySelectorAll(".export-report");
    const reportExport = document.querySelector(".report-export");

    exportButtons.forEach(button => {
        button.addEventListener("click", async () => {
            const format = button.dataset.format;

            let content;
            let type;

            try {
                if (format === "txt") {
                    content = generateTXTReport();
                    type = "text/plain";
                } else if (format === "csv") {
                    content = generateCSVReport();
                    type = "text/csv";
                } else if (format === "html") {
                    content = await generateHTMLReport();
                    type = "text/html";
                } else {
                    return;
                }

                downloadReport(content, `fileon-report.${format}`, type);
            } catch (error) {
                console.error("[FileOn][ERROR] Report export failed:", error);
            }
        });
    });

    updateExportVisibility();
}