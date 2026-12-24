import { downloadFile } from "../script.js";

function escapeHtml(text) {
    return text.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function htmlToText(html) {
    const document = new DOMParser().parseFromString(html, "text/html");
    document.querySelectorAll("script, style, noscript, template").forEach(node => node.remove());
    document.querySelectorAll("br").forEach(node => node.replaceWith("\n"));
    document.querySelectorAll("p, div, li, h1, h2, h3, h4, h5, h6, tr").forEach(node => node.append("\n"));
    return document.body.textContent.trim();
}

function cleanHtml(html) {
    const template = document.createElement("template");
    template.innerHTML = html;
    const allowed = new Set("p br hr h1 h2 h3 h4 h5 h6 blockquote ul ol li pre code em strong del a img table thead tbody tr th td".split(" "));

    template.content.querySelectorAll("script, style, iframe, object, embed, svg, math, template").forEach(node => node.remove());
    template.content.querySelectorAll("*").forEach(node => {
        if (!allowed.has(node.localName)) {
            node.replaceWith(...node.childNodes);
            return;
        }

        for (const attribute of Array.from(node.attributes)) {
            const safeUrl = (attribute.name === "href" && node.localName === "a" ||
                attribute.name === "src" && node.localName === "img") &&
                /^(https?:|mailto:|#)/i.test(attribute.value.trim());
            if (!safeUrl && !["title", "alt"].includes(attribute.name)) {
                node.removeAttribute(attribute.name);
            }
        }
    });
    return template.innerHTML;
}

export async function convertText(file, format, onProgress, shouldDownload = true) {
    onProgress?.(10, "Reading text file...");
    const content = await file.text();
    onProgress?.(60, "Preparing output...");

    const extension = file.name.toLowerCase().split(".").pop();
    let output = content;
    let type = "text/plain;charset=utf-8";

    let html = extension === "html" ? cleanHtml(content) : null;
    if (extension === "md") {
        const { marked } = await import("../vendor/marked.esm.js");
        html = cleanHtml(marked.parse(content));
    }

    if (format === "txt" && html !== null) {
        output = htmlToText(html);
    } else if (format === "md" && extension === "html") {
        const { default: TurndownService } = await import("../vendor/turndown.browser.es.js");
        output = new TurndownService().turndown(html);
    } else if (format === "md" && extension === "txt") {
        output = content.replace(/[\\`*_{}\[\]<>#+.!|>-]/g, "\\$&");
    } else if (format === "html") {
        const body = html ?? `<pre>${escapeHtml(content)}</pre>`;
        output = `<!doctype html>\n<html><head><meta charset="utf-8"></head><body>${body}</body></html>`;
        type = "text/html;charset=utf-8";
    }

    const blob = new Blob([output], { type });

    const filename = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

    if (shouldDownload) {
        onProgress?.(90, "Preparing download...");
        downloadFile(blob, filename);
    }

    return { blob, filename };
}

