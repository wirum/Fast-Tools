export function convertImage(file, format) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const imageURL = URL.createObjectURL(file);

        image.src = imageURL;

        image.onload = () => {
            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");

            canvas.width = image.width;
            canvas.height = image.height;

            context.drawImage(image, 0, 0);

            URL.revokeObjectURL(imageURL);

            let mimeType = `image/${format}`;

            if (format === "jpg") {
                mimeType = "image/jpeg";
            }

            canvas.toBlob(blob => {
                if (!blob) {
                    reject(new Error("Falha ao converter a imagem"));
                    return;
                }

                const link = document.createElement("a");
                const fileURL = URL.createObjectURL(blob);

                link.href = fileURL;
                link.download = `${file.name.split(".").slice(0, -1).join(".")}.${format}`;

                document.body.appendChild(link);
                link.click();
                link.remove();
                resolve(blob);

                setTimeout(() => {
                    URL.revokeObjectURL(fileURL);
                }, 1000);

            }, mimeType);
        };

        image.onerror = () => {
            URL.revokeObjectURL(imageURL);
            reject(new Error("Falha ao carregar a imagem"));
        };

    });
}