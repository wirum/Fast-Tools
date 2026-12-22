const xmasTime = document.getElementById("xmasTime");

function updateXmas() {
    const now = new Date();
    let year = now.getFullYear();

    // after day 25, counts to next year
    if (now.getMonth() === 11 && now.getDate() > 25) year++;

    const diff = new Date(year, 11, 25) - now;

    if (diff <= 0) {
        xmasTime.textContent = "Merry Christmas!";
        return;
    }

    const total = Math.floor(diff / 1000);
    const d = Math.floor(total / 86400);
    const h = Math.floor(total / 3600) % 24;
    const m = Math.floor(total / 60) % 60;
    const s = total % 60;

    xmasTime.textContent = `${d}d ${h}h ${m}m ${s}s`;
}

updateXmas();
setInterval(updateXmas, 1000);
