
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxTDY0FzhnfX5CznlOSzA1maraMwjdypDzEWi1NV9vuqWu5m86LzfFXHpankU-2pG9B/exec";

const AVATARS = Array.from(
    { length: 18 },
    (_, i) => `assets/avatars/avatar-${String(i + 1).padStart(2, "0")}.png`
);

const grid = document.getElementById("avatar-grid");

let selectedAvatar = 0;
let selectedTheme = "classic";

const nickname = document.getElementById("nickname");
const message = document.getElementById("message");

const previewAvatar = document.getElementById("preview-avatar");
const previewName = document.getElementById("preview-name");
const previewMessage = document.getElementById("preview-message");
const previewCard = document.getElementById("preview-card");

const status = document.getElementById("submit-status");
const submitButton = document.getElementById("submit-message");
const messageWall = document.getElementById("message-wall");

const allowedThemes = [
    "classic",
    "garden",
    "midnight",
    "postcard"
];


// ==========================================
// AVATAR SELECTION
// ==========================================

AVATARS.forEach((src, i) => {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "avatar-choice" + (i === 0 ? " selected" : "");
    button.setAttribute("aria-label", `Choose avatar ${i + 1}`);

    const img = document.createElement("img");
    img.src = src;
    img.alt = "";

    button.appendChild(img);

    button.addEventListener("click", () => {
        selectedAvatar = i;

        grid.querySelectorAll(".avatar-choice").forEach((b, j) => {
            b.classList.toggle("selected", j === i);
        });

        previewAvatar.src = src;
    });

    grid.appendChild(button);
});


// ==========================================
// LIVE MESSAGE PREVIEW
// ==========================================

function updatePreview() {
    previewName.textContent =
        nickname.value.trim() || "Your nickname";

    previewMessage.textContent =
        message.value.trim() ||
        "Your message will appear here as you write. It can be as long as you need.";

    document.getElementById("word-count").textContent =
        (message.value.trim()
            ? message.value.trim().split(/\s+/).length
            : 0) + " words";
}

nickname.addEventListener("input", updatePreview);
message.addEventListener("input", updatePreview);


// ==========================================
// CARD THEME SELECTION
// ==========================================

document.querySelectorAll(".theme-choice").forEach(button => {
    button.addEventListener("click", () => {
        selectedTheme = button.dataset.theme;

        document.querySelectorAll(".theme-choice").forEach(b => {
            b.classList.toggle("selected", b === button);
        });

        previewCard.className = "message-card " + selectedTheme;
    });
});


// ==========================================
// LOAD MESSAGES FROM GOOGLE SHEETS
// ==========================================

function loadMessages() {
    if (!messageWall) return;

    messageWall.textContent = "Loading messages...";

    const callbackName =
        "messagesCallback_" + Date.now() + "_" +
        Math.floor(Math.random() * 100000);

    const script = document.createElement("script");

    window[callbackName] = function (result) {
        delete window[callbackName];
        script.remove();

        if (!result || !result.success) {
            messageWall.textContent =
                "We couldn't load the messages just now. Please refresh the page.";
            return;
        }

        renderMessages(result.messages || []);
    };

    script.onerror = function () {
        delete window[callbackName];
        script.remove();

        messageWall.textContent =
            "Unable to connect to the message wall. Please try again later.";
    };

    script.src =
        SCRIPT_URL +
        "?callback=" + encodeURIComponent(callbackName) +
        "&_=" + Date.now();

    document.body.appendChild(script);
}


// ==========================================
// DISPLAY MESSAGES
// ==========================================

function renderMessages(messages) {
    messageWall.textContent = "";

    if (messages.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-wall";
        empty.textContent =
            "No messages yet. Be the first to leave Tameem a little note!";

        messageWall.appendChild(empty);
        return;
    }

    messages.forEach(item => {
        const card = document.createElement("article");

        const theme = allowedThemes.includes(item.theme)
            ? item.theme
            : "classic";

        card.className = "message-card " + theme;

        const header = document.createElement("div");
        header.className = "message-card-header";

        const avatar = document.createElement("img");
        avatar.className = "message-avatar";

        const avatarMatch = /^avatar-(\d{2})\.png$/.exec(
            String(item.avatar || "")
        );

        const avatarNumber = avatarMatch
            ? Number(avatarMatch[1])
            : 1;

        avatar.src = AVATARS[
            avatarNumber >= 1 && avatarNumber <= 18
                ? avatarNumber - 1
                : 0
        ];

        avatar.alt = "";

        const details = document.createElement("div");
        details.className = "message-author";

        const name = document.createElement("h3");
        name.textContent = item.nickname || "Anonymous";

        const date = document.createElement("p");
        date.className = "message-date";

        const parsedDate = new Date(item.timestamp);

        date.textContent = isNaN(parsedDate.getTime())
            ? ""
            : parsedDate.toLocaleDateString();

        details.appendChild(name);
        details.appendChild(date);

        header.appendChild(avatar);
        header.appendChild(details);

        const body = document.createElement("p");
        body.className = "message-body";
        body.textContent = item.message || "";

        card.appendChild(header);
        card.appendChild(body);

        messageWall.appendChild(card);
    });
}


// ==========================================
// SUBMIT A MESSAGE
// ==========================================

submitButton.addEventListener("click", async () => {
    const name = nickname.value.trim();
    const text = message.value.trim();

    if (!name) {
        status.textContent = "Please add a nickname first.";
        nickname.focus();
        return;
    }

    if (!text) {
        status.textContent = "Your message is still empty. Add a few words first.";
        message.focus();
        return;
    }

    if (name.length > 32 || text.length > 12000) {
        status.textContent = "Your nickname or message is too long.";
        return;
    }

    submitButton.disabled = true;
    status.textContent = "Sending your message...";

    const formData = new URLSearchParams();

    formData.append("nickname", name);
    formData.append(
        "avatar",
        `avatar-${String(selectedAvatar + 1).padStart(2, "0")}.png`
    );
    formData.append("message", text);
    formData.append("theme", selectedTheme);

    try {
        // Form-encoded request avoids a JSON preflight request.
        // no-cors means the browser cannot read Google's response.
        await fetch(SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            body: formData
        });

        status.textContent =
            "Your message has been sent. Checking the message wall...";

        // Give Google Sheets a moment to save the new row.
        await new Promise(resolve => setTimeout(resolve, 1800));

        loadMessages();

        nickname.value = "";
        message.value = "";

        updatePreview();

        selectedAvatar = 0;
        previewAvatar.src = AVATARS[0];

        grid.querySelectorAll(".avatar-choice").forEach((b, i) => {
            b.classList.toggle("selected", i === 0);
        });

        status.textContent =
            "Submission sent. If your message appears below, it has been saved!";

    } catch (error) {
        status.textContent =
            "Something went wrong. Please try submitting again.";

        console.error("Message submission error:", error);

    } finally {
        submitButton.disabled = false;
    }
});


// ==========================================
// ROOM MUSIC
// ==========================================

const audio = document.getElementById("room-audio");
const sound = document.getElementById("sound-toggle");

sound.addEventListener("click", async () => {
    try {
        if (audio.paused) {
            await audio.play();
            sound.textContent = "Ⅱ PAUSE MUSIC";
        } else {
            audio.pause();
            sound.textContent = "▶ ROOM MUSIC";
        }
    } catch (error) {
        sound.textContent = "MUSIC NOT ADDED YET";
    }
});


// ==========================================
// INITIALISE MESSAGE WALL
// ==========================================

updatePreview();
loadMessages();
