
/* ==========================================
   TAMEEM'S WORLD - LIVING ROOM ENGINE
========================================== */

const screen = document.querySelector(".game-screen");

const hotspots = document.querySelectorAll(".room-hotspot");
const tooltip = document.getElementById("object-tooltip");

const dialogue = document.getElementById("game-dialogue");
const dialogueTitle = document.getElementById("dialogue-title");
const dialogueMessage = document.getElementById("dialogue-message");
const dialogueExtra = document.getElementById("dialogue-extra");

const dialogueClose = document.getElementById("dialogue-close");

const destinationMenu = document.getElementById("destination-menu");
const destinationClose = document.getElementById("destination-close");

const gallery = document.getElementById("gallery-overlay");
const galleryClose = document.getElementById("gallery-close");

const lamp = document.getElementById("lamp-hotspot");

const UNLOCK_KEY = "tameemLampUnlockedThisVisit";

let discoveryStage = 0;
let typingTimer = null;
let currentTypingText = "";
let typingIndex = 0;
let isTyping = false;
let dialogueAction = null;

const discoveryOrder = [
    "fireplace",
    "sofa",
    "plant",
    "lamp"
];


// ==========================================
// DIALOGUE ENGINE
// ==========================================

function stopTyping() {
    if (typingTimer) {
        clearInterval(typingTimer);
        typingTimer = null;
    }

    isTyping = false;
}

function showDialogue(title, message, options = {}) {

    stopTyping();

    dialogueTitle.textContent = title;
    dialogueMessage.textContent = "";
    dialogueExtra.innerHTML = "";

    dialogue.hidden = false;
    dialogueAction = options.onContinue || null;

    if (options.typewriter) {
        currentTypingText = message;
        typingIndex = 0;
        isTyping = true;

        typingTimer = setInterval(() => {

            typingIndex++;

            dialogueMessage.textContent =
                currentTypingText.slice(0, typingIndex);

            if (typingIndex >= currentTypingText.length) {
                stopTyping();
                showContinuePrompt();
            }

        }, 28);

    } else {
        dialogueMessage.textContent = message;

        if (dialogueAction) {
            showContinuePrompt();
        }
    }
}

function showContinuePrompt() {

    dialogueExtra.innerHTML = `
        <span class="dialogue-prompt">
            CLICK TO CONTINUE
        </span>
    `;
}

function dismissDialogue() {

    if (isTyping) {
        stopTyping();
        dialogueMessage.textContent = currentTypingText;
        showContinuePrompt();
        return;
    }

    if (dialogueAction) {
        const action = dialogueAction;
        dialogueAction = null;
        action();
        return;
    }

    dialogue.hidden = true;
    dialogueExtra.innerHTML = "";
}

dialogue.addEventListener("click", (event) => {

    if (event.target.closest("button, input")) {
        return;
    }

    dismissDialogue();

});

dialogueClose.addEventListener("click", () => {
    stopTyping();
    dialogue.hidden = true;
});


// ==========================================
// OPENING WELCOME
// ==========================================

const welcomeMessage =
    "Well, well, well. Look who found his way here.\n\n" +
    "Welcome to your little corner of the universe. There's quite a bit to explore. " +
    "But before you go wandering, I should probably tell you something about that……\n\n" +
    "Gosh, it's hot in here, isn't it";

window.addEventListener("load", () => {

    updateNextDiscovery();

    showDialogue(
        "WELCOME TO TAMEEM'S WORLD",
        welcomeMessage,
        { typewriter: true }
    );

});


// ==========================================
// GUIDED DISCOVERY
// ==========================================

function updateNextDiscovery() {

    hotspots.forEach((object) => {
        object.classList.remove("next-discovery");
    });

    if (discoveryStage >= discoveryOrder.length) {
        return;
    }

    const nextObject = discoveryOrder[discoveryStage];

    const target = document.querySelector(
        `[data-object="${nextObject}"]`
    );

    if (target) {
        target.classList.add("next-discovery");
    }
}

function recordDiscovery(objectName) {

    const expectedObject = discoveryOrder[discoveryStage];

    if (objectName === expectedObject) {
        discoveryStage++;
        updateNextDiscovery();
    }
}


// ==========================================
// HOVER LABELS
// ==========================================

hotspots.forEach((object) => {

    object.addEventListener("mouseenter", () => {

        tooltip.textContent = object.dataset.label;
        tooltip.classList.add("visible");

    });

    object.addEventListener("mousemove", (event) => {

        tooltip.style.left = (event.clientX + 14) + "px";
        tooltip.style.top = (event.clientY + 14) + "px";

    });

    object.addEventListener("mouseleave", () => {
        tooltip.classList.remove("visible");
    });

});


// ==========================================
// FIREPLACE
// ==========================================

function openFireplace() {

    recordDiscovery("fireplace");

    showDialogue(
        "THE FIREPLACE",
        "Welcome, traveller. Sit, make yourself comfortable let me give you a clue"
    );

}


// ==========================================
// GREEN SOFA
// ==========================================

function openSofa() {

    recordDiscovery("sofa");

    showDialogue(
        "THE GREEN SOFA",
        "Thre seems to be an angry spirit that has not moved on, its hovering over you. Its vengeful and claims you killed it\n\nIts name is……Plant Baby?"
    );

}


// ==========================================
// PLANT BABY
// ==========================================

function openPlant() {

    recordDiscovery("plant");

    showDialogue(
        "PLANT BABY",
        "Father, why did you let me die.\n\nI too wanted life and light."
    );

}


// ==========================================
// LAMP OF ELSEWHERE
// ==========================================

function openLamp() {

    recordDiscovery("lamp");

    const unlocked =
        sessionStorage.getItem(UNLOCK_KEY) === "true";

    if (unlocked) {
        openDestinations();
        return;
    }

    screen.classList.add("lamp-awake");

    showDialogue(
        "THE LAMP OF ELSEWHERE",
        "Curious, aren't you?\n\nThis isn't an ordinary lamp. It has a rather unusual talent.\n\nIt can take you anywhere in this little world. But first, you'll have to figure out how to wake it."
    );

    dialogueExtra.innerHTML = `
        <button class="game-action" id="begin-riddle">
            I'M LISTENING
        </button>
    `;

    document
        .getElementById("begin-riddle")
        .addEventListener("click", openRiddle);

}

function openRiddle() {

    showDialogue(
        "A RIDDLE FOR THE TRAVELLER",
        "I have no feet, yet I can take you places.\n\n" +
        "I have no voice, yet I can tell you stories.\n\n" +
        "I am not a door, but I can lead you somewhere new.\n\n" +
        "What am I?"
    );

    dialogueExtra.innerHTML = `
        <input
            type="text"
            class="riddle-input"
            id="riddle-answer"
            placeholder="Enter your answer..."
            autocomplete="off"
        >

        <button class="game-action" id="submit-riddle">
            SUBMIT ANSWER
        </button>

        <p class="riddle-feedback" id="riddle-feedback"
           aria-live="polite"></p>
    `;

    const answerInput = document.getElementById("riddle-answer");
    const submitButton = document.getElementById("submit-riddle");
    const feedback = document.getElementById("riddle-feedback");

    function checkAnswer() {

        const answer = answerInput.value.trim().toLowerCase();

        if (answer === "lamp" || answer === "the lamp" || answer === "a lamp") {

            awakenLamp();

        } else {

            feedback.textContent =
                "Not quite, traveller. Have another think.";

            answerInput.value = "";
            answerInput.focus();

        }
    }

    submitButton.addEventListener("click", checkAnswer);

    answerInput.addEventListener("keydown", (event) => {

        if (event.key === "Enter") {
            checkAnswer();
        }

    });

}

function awakenLamp() {

    sessionStorage.setItem(UNLOCK_KEY, "true");

    screen.classList.add("lamp-awake");

    showDialogue(
        "THE LAMP IS AWAKE",
        "Ah! There you are.\n\nThe lamp is awake. It seems you've figured out how things work around here.\n\nSo, where shall we go?"
    );

    dialogueExtra.innerHTML = `
        <button class="game-action" id="choose-destination">
            CHOOSE YOUR DESTINATION
        </button>
    `;

    document
        .getElementById("choose-destination")
        .addEventListener("click", openDestinations);

}


// ==========================================
// ARTWORK GALLERY
// ==========================================

function openGallery() {

    gallery.hidden = false;

}

function closeGallery() {

    gallery.hidden = true;

}

galleryClose.addEventListener("click", closeGallery);


// Add artwork files to assets/artwork/.
// Update these filenames to match your actual drawings.
const artworkFiles = [
    "assets/artwork/Tameem Art 1.jfif",
    "assets/artwork/Tameem Art 2.jfif",
    "assets/artwork/Tameem Art 3.jfif"
];

const artworkGrid = document.getElementById("artwork-grid");

function loadArtworkGallery() {

    if (artworkFiles.length === 0) {
        return;
    }

    artworkGrid.innerHTML = "";

    artworkFiles.forEach((filename) => {

        const image = document.createElement("img");

        image.src = filename;
        image.alt = "Artwork by Tameem";
        image.loading = "lazy";

        artworkGrid.appendChild(image);

    });

}

loadArtworkGallery();


// ==========================================
// DESTINATION MENU
// ==========================================

function openDestinations() {

    stopTyping();
    dialogue.hidden = true;
    destinationMenu.hidden = false;

}

function closeDestinations() {

    destinationMenu.hidden = true;

}


destinationClose.addEventListener("click", closeDestinations);


// ==========================================
// OBJECT CLICK ROUTER
// ==========================================

hotspots.forEach((object) => {

    object.addEventListener("click", () => {

        const objectName = object.dataset.object;

        tooltip.classList.remove("visible");

        switch (objectName) {

            case "fireplace":
                openFireplace();
                break;

            case "sofa":
                openSofa();
                break;

            case "plant":
                openPlant();
                break;

            case "lamp":
                openLamp();
                break;

            case "art":
                openGallery();
                break;

        }

    });

});


// ==========================================
// KEYBOARD CONTROLS
// ==========================================

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        stopTyping();

        dialogue.hidden = true;
        gallery.hidden = true;
        destinationMenu.hidden = true;

    }

});


// ==========================================
// HOTSPOT DEBUG MODE
// ==========================================

if (window.location.search.includes("debug=1")) {

    document.body.classList.add("debug-hotspots");

    console.info(
        "Hotspot debug mode enabled. Pink rectangles show clickable areas."
    );

}
// ==========================================
// FIREPLACE AMBIENCE
// ==========================================

const fireplaceAudio = document.getElementById("fireplace-audio");
const fireplaceToggle = document.getElementById("fireplace-toggle");

fireplaceAudio.volume = 0.25;

fireplaceToggle.addEventListener("click", async () => {

    if (fireplaceAudio.paused) {

        try {
            await fireplaceAudio.play();
            fireplaceToggle.textContent = "MUTE FIREPLACE";

        } catch (error) {
            console.log("Could not play fireplace audio:", error);
        }

    } else {

        fireplaceAudio.pause();
        fireplaceToggle.textContent = "TURN ON FIREPLACE";

    }

});