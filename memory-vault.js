const PHOTO_FILES = ["assets/memory-vault/tameem-001.webp", "assets/memory-vault/tameem-002.webp", "assets/memory-vault/tameem-003.webp", "assets/memory-vault/tameem-004.webp", "assets/memory-vault/tameem-005.webp", "assets/memory-vault/tameem-006.webp", "assets/memory-vault/tameem-007.webp", "assets/memory-vault/tameem-008.webp", "assets/memory-vault/tameem-009.webp", "assets/memory-vault/tameem-010.webp", "assets/memory-vault/tameem-011.webp", "assets/memory-vault/tameem-012.webp", "assets/memory-vault/tameem-013.webp", "assets/memory-vault/tameem-014.webp", "assets/memory-vault/tameem-015.webp", "assets/memory-vault/tameem-016.webp", "assets/memory-vault/tameem-017.webp", "assets/memory-vault/tameem-018.webp", "assets/memory-vault/tameem-019.webp", "assets/memory-vault/tameem-020.webp", "assets/memory-vault/tameem-021.webp", "assets/memory-vault/tameem-022.webp", "assets/memory-vault/tameem-023.webp", "assets/memory-vault/tameem-024.webp", "assets/memory-vault/tameem-025.webp", "assets/memory-vault/tameem-026.webp", "assets/memory-vault/tameem-027.webp", "assets/memory-vault/tameem-028.webp", "assets/memory-vault/tameem-029.webp", "assets/memory-vault/tameem-030.webp", "assets/memory-vault/tameem-031.webp", "assets/memory-vault/tameem-032.webp", "assets/memory-vault/tameem-033.webp", "assets/memory-vault/tameem-034.webp", "assets/memory-vault/tameem-035.webp", "assets/memory-vault/tameem-036.webp", "assets/memory-vault/tameem-037.webp", "assets/memory-vault/tameem-038.webp", "assets/memory-vault/tameem-039.webp", "assets/memory-vault/tameem-040.webp", "assets/memory-vault/tameem-041.webp", "assets/memory-vault/tameem-042.webp", "assets/memory-vault/tameem-043.webp", "assets/memory-vault/tameem-044.webp", "assets/memory-vault/tameem-045.webp", "assets/memory-vault/tameem-046.webp", "assets/memory-vault/tameem-047.webp", "assets/memory-vault/tameem-048.webp", "assets/memory-vault/tameem-049.webp", "assets/memory-vault/tameem-050.webp", "assets/memory-vault/tameem-051.webp", "assets/memory-vault/tameem-052.webp", "assets/memory-vault/tameem-053.webp", "assets/memory-vault/tameem-054.webp", "assets/memory-vault/tameem-055.webp", "assets/memory-vault/tameem-056.webp", "assets/memory-vault/tameem-057.webp", "assets/memory-vault/tameem-058.webp", "assets/memory-vault/tameem-059.webp", "assets/memory-vault/tameem-060.webp", "assets/memory-vault/tameem-061.webp", "assets/memory-vault/tameem-062.webp", "assets/memory-vault/tameem-063.webp", "assets/memory-vault/tameem-064.webp", "assets/memory-vault/tameem-065.webp", "assets/memory-vault/tameem-066.webp", "assets/memory-vault/tameem-067.webp", "assets/memory-vault/tameem-068.webp", "assets/memory-vault/tameem-069.webp", "assets/memory-vault/tameem-070.webp", "assets/memory-vault/tameem-071.webp", "assets/memory-vault/tameem-072.webp", "assets/memory-vault/tameem-073.webp", "assets/memory-vault/tameem-074.webp", "assets/memory-vault/tameem-075.webp"];
const accessForm = document.getElementById('access-form');
const answerInput = document.getElementById('access-answer');
const errorMessage = document.getElementById('error-message');
const accessScreen = document.getElementById('access-screen');
const declassifyScreen = document.getElementById('declassify-screen');
const archiveScreen = document.getElementById('archive-screen');
const progressFill = document.getElementById('progress-fill');
const entryAudio = document.getElementById('entry-audio');
const memoryAudio = document.getElementById('memory-audio');
const photoWall = document.getElementById('photo-wall');
const photoViewer = document.getElementById('photo-viewer');
const viewerImage = document.getElementById('viewer-image');
const viewerClose = document.getElementById('viewer-close');
const viewerCaption = document.getElementById('viewer-caption');
const suspenseButton = document.getElementById('suspense-button');

// This is a playful checkpoint, not real authentication.
const acceptedAnswers = new Set(['autism', 'autistic']);
let suspenseStarted = false;

suspenseButton.addEventListener('click', () => {
  entryAudio.volume = 0.65;
  entryAudio.play().then(() => {
    suspenseStarted = true;
    suspenseButton.textContent = '■ SUSPENSE MUSIC PLAYING';
  }).catch(() => {
    suspenseButton.textContent = 'AUDIO COULD NOT START — TRY AGAIN';
  });
});

accessForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const answer = answerInput.value.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!acceptedAnswers.has(answer)) {
    errorMessage.textContent = 'ACCESS DENIED. PLEASE CHECK YOUR ANSWER.';
    answerInput.focus();
    return;
  }

  errorMessage.textContent = '';
  accessScreen.hidden = true;
  declassifyScreen.hidden = false;
  entryAudio.volume = 0.65;
  if (!suspenseStarted) {
    entryAudio.currentTime = 0;
    entryAudio.play().catch(() => {});
  }
  requestAnimationFrame(() => { progressFill.style.width = '100%'; });

  window.setTimeout(async () => {
    entryAudio.pause();
    entryAudio.currentTime = 0;
    memoryAudio.volume = 0;
    memoryAudio.play().catch(() => {});
    const fade = window.setInterval(() => {
      if (memoryAudio.volume < 0.62) memoryAudio.volume = Math.min(0.62, memoryAudio.volume + 0.04);
      else window.clearInterval(fade);
    }, 180);
    declassifyScreen.hidden = true;
    archiveScreen.hidden = false;
    revealPhotos();
  }, 5000);
});

function revealPhotos() {
  const fragment = document.createDocumentFragment();
  PHOTO_FILES.forEach((src, index) => {
    const figure = document.createElement('figure');
    figure.className = 'photo-card';
    figure.style.setProperty('--tilt', `${((index * 7) % 9) - 4}deg`);
    const img = document.createElement('img');
    img.src = src;
    img.alt = `Photograph ${String(index + 1).padStart(3, '0')} from Tameem's archive`;
    img.loading = index < 8 ? 'eager' : 'lazy';
    img.decoding = 'async';
    const caption = document.createElement('figcaption');
    caption.textContent = `FILE // ${String(index + 1).padStart(3, '0')}`;
    figure.append(img, caption);
    figure.addEventListener('click', () => openPhoto(src, caption.textContent));
    fragment.appendChild(figure);
  });
  photoWall.appendChild(fragment);

  const cards = [...photoWall.querySelectorAll('.photo-card')];
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '80px 0px' });
  cards.forEach((card, index) => {
    observer.observe(card);
    // Reveal in small waves rather than animating the whole archive at once.
    card.style.transitionDelay = `${(index % 8) * 65}ms`;
  });
}

function openPhoto(src, caption) {
  viewerImage.src = src;
  viewerCaption.textContent = caption;
  photoViewer.showModal();
}
function closePhoto() {
  photoViewer.close();
  viewerImage.src = '';
}
viewerClose.addEventListener('click', closePhoto);
photoViewer.addEventListener('click', event => { if (event.target === photoViewer) closePhoto(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && photoViewer.open) closePhoto(); });
