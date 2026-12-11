// =================================
// TAMEEM'S WORLD - BIRTHDAY EFFECTS
// =================================

const confettiContainer = document.getElementById("confetti-container");
const confettiColors = ["#45d4bb", "#68f0c9", "#f1e4ce", "#f0a5bf", "#e8c46a"];
const confettiSymbols = ["◆", "●", "■", "♥"];

// Create a varied piece of confetti with a little sideways movement.
function createConfetti() {
    if (!confettiContainer) return;

    const piece = document.createElement("span");
    const useSymbol = Math.random() < 0.28;
    const color = confettiColors[Math.floor(Math.random() * confettiColors.length)];

    piece.className = useSymbol ? "confetti symbol" : "confetti";
    if (useSymbol) {
        piece.textContent = confettiSymbols[Math.floor(Math.random() * confettiSymbols.length)];
    }

    piece.style.left = Math.random() * 100 + "vw";
    piece.style.color = color;
    piece.style.backgroundColor = color;
    piece.style.setProperty("--piece-width", (4 + Math.random() * 7) + "px");
    piece.style.setProperty("--piece-height", (7 + Math.random() * 10) + "px");
    piece.style.setProperty("--piece-radius", Math.random() > 0.7 ? "50%" : "1px");
    piece.style.setProperty("--piece-opacity", (0.65 + Math.random() * 0.35).toFixed(2));
    piece.style.setProperty("--fall-duration", (3.2 + Math.random() * 3.8).toFixed(2) + "s");
    piece.style.setProperty("--drift", (-90 + Math.random() * 180).toFixed(0) + "px");
    piece.style.setProperty("--spin", (360 + Math.random() * 1080).toFixed(0) + "deg");
    if (useSymbol) piece.style.fontSize = (12 + Math.random() * 12) + "px";

    confettiContainer.appendChild(piece);
    window.setTimeout(() => piece.remove(), 7500);
}

// A fuller opening burst, followed by a steady shower for 30 seconds.
if (confettiContainer) {
    for (let i = 0; i < 55; i++) {
        window.setTimeout(createConfetti, i * 22);
    }

    const confettiInterval = window.setInterval(createConfetti, 45);
    window.setTimeout(() => {
        window.clearInterval(confettiInterval);
        document.body.classList.add("birthday-finished");
    }, 30000);
}

// =================================
// BIRTHDAY MUSIC
// =================================

const birthdayAudio = document.getElementById("birthday-audio");
const musicButton = document.getElementById("birthday-music-button");

if (birthdayAudio && musicButton) {
    musicButton.addEventListener("click", async () => {
        try {
            if (birthdayAudio.paused) {
                await birthdayAudio.play();
                musicButton.textContent = "Ⅱ PAUSE BIRTHDAY SONG";
            } else {
                birthdayAudio.pause();
                musicButton.textContent = "▶ PLAY BIRTHDAY SONG";
            }
        } catch (error) {
            musicButton.textContent = "COULDN'T PLAY SONG — CHECK FILE";
            console.error("Birthday song could not be played. Check the audio file path, filename, and browser console.", error);
        }
    });

    birthdayAudio.addEventListener("ended", () => {
        musicButton.textContent = "▶ PLAY BIRTHDAY SONG";
    });
}
