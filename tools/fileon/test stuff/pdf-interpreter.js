const fileInput = document.getElementById("pdf-file");
const filename = document.getElementById("filename");
const status = document.getElementById("status");
const metadata = document.getElementById("metadata");
const missingValue = "Missing or empty";

const metadataFields = [
    ["title", (pdf) => pdf.getTitle()],
    ["author", (pdf) => pdf.getAuthor()],
    ["subject", (pdf) => pdf.getSubject()],
    ["creator", (pdf) => pdf.getCreator()],
    ["producer", (pdf) => pdf.getProducer()],
    ["creation-date", (pdf) => formatDate(pdf.getCreationDate())],
    ["modification-date", (pdf) => formatDate(pdf.getModificationDate())],
    ["keywords", (pdf) => pdf.getKeywords()]
];

function formatDate(value) {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
        return "";
    }

    return value.toLocaleString();
}

function displayValue(value) {
    if (value === null || value === undefined || String(value).trim() === "") {
        return missingValue;
    }

    return String(value);
}

fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    if (!file) {
        return;
    }

    filename.textContent = file.name;
    status.textContent = "Reading PDF metadata...";
    status.classList.remove("error");
    metadata.hidden = true;
    fileInput.disabled = true;

    try {
        const pdf = await PDFLib.PDFDocument.load(await file.arrayBuffer(), {
            updateMetadata: false
        });

        metadataFields.forEach(([id, getValue]) => {
            document.getElementById(id).textContent = displayValue(getValue(pdf));
        });

        metadata.hidden = false;
        status.textContent = "Metadata loaded.";
    } catch (error) {
        status.textContent = "Could not read this PDF. It may be invalid, damaged, or password-protected.";
        status.classList.add("error");
        console.error("PDF metadata inspection failed:", error);
    } finally {
        fileInput.disabled = false;
    }
});
