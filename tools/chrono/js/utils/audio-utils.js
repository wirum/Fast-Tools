const alarmSound = new Audio("../../assets/Chrono/audio/bell.wav");

export function playAlarm() {
    alarmSound.currentTime = 0;
    alarmSound.play().catch(error => console.error("Erro ao reproduzir alarme:", error));
}