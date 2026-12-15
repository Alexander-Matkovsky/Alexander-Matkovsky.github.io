// Posters are regular MP4 links when scripting or inline playback is unavailable.
let releasePlayer;
for (const poster of document.querySelectorAll('.poster')) {
  const template = poster.nextElementSibling;
  let resumeAt = 0;

  function start(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const video = template.content.querySelector('video').cloneNode(true);
    if (!video.canPlayType('video/mp4')) return;
    event.preventDefault();
    if (releasePlayer) releasePlayer();
    releasePlayer = release;
    poster.removeEventListener('click', start);

    // Pausing alone can leave the previous stream downloading on mobile.
    function release() {
      clearTimeout(timeout);
      releasePlayer = null;
      resumeAt = video.ended ? 0 : video.currentTime;
      video.pause();
      video.remove();
      video.removeAttribute('src');
      video.load();
      poster.hidden = false;
      poster.removeAttribute('aria-busy');
      delete poster.dataset.open;
      poster.addEventListener('click', start);
    }

    function showLink() {
      poster.removeAttribute('aria-busy');
      poster.dataset.open = document.documentElement.lang === 'he' ? 'פתיחה בנפרד ↗' : 'Open video directly ↗';
    }

    function fallback() {
      if (!video.isConnected) return;
      const focused = document.activeElement === video;
      release();
      poster.removeEventListener('click', start);
      showLink();
      if (focused) poster.focus({preventScroll: true});
    }

    if (matchMedia('(max-width: 820px)').matches) video.src = poster.href;
    poster.setAttribute('aria-busy', 'true');
    // Offer the link on slow connections without interrupting buffering.
    const timeout = setTimeout(showLink, 8000);
    video.addEventListener('error', fallback, {once: true});
    if (resumeAt) video.addEventListener('loadedmetadata', () => {
      if (video.isConnected) video.currentTime = resumeAt;
    }, {once: true});
    video.addEventListener('playing', () => {
      if (!video.isConnected) return;
      clearTimeout(timeout);
      poster.removeAttribute('aria-busy');
      if (document.activeElement === poster) video.focus({preventScroll: true});
      poster.hidden = true;
    }, {once: true});
    poster.after(video);
    // Keep play() in the tap handler so iOS can start with sound.
    video.play().catch(fallback);
  }
  poster.addEventListener('click', start);
}
