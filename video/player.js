// The poster is a regular MP4 link, including when scripting is disabled.
for (const poster of document.querySelectorAll('.poster')) {
  function start(event) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const video = poster.nextElementSibling.content.querySelector('video').cloneNode(true);
    if (!video.canPlayType('video/mp4')) return;
    event.preventDefault();
    poster.removeEventListener('click', start);

    // Keep play() in the tap handler for iOS. Only load the selected film.
    if (matchMedia('(max-width: 820px)').matches) video.src = poster.href;
    poster.setAttribute('aria-busy', 'true');
    // A slow cellular connection can still succeed while the direct link is visible.
    const timeout = setTimeout(showLink, 8000);
    function showLink() {
      poster.removeAttribute('aria-busy');
      poster.dataset.open = document.documentElement.lang === 'he' ? 'פתיחה בנפרד ↗' : 'Open video directly ↗';
    }
    function fallback() {
      if (!video.isConnected) return;
      clearTimeout(timeout);
      const focused = document.activeElement === video;
      video.pause();
      video.remove();
      poster.hidden = false;
      showLink();
      if (focused) poster.focus({preventScroll: true});
    }

    video.addEventListener('error', fallback, {once: true});
    video.addEventListener('playing', () => {
      clearTimeout(timeout);
      poster.removeAttribute('aria-busy');
      if (document.activeElement === poster) video.focus({preventScroll: true});
      poster.hidden = true;
    }, {once: true});
    poster.after(video);
    video.play().catch(fallback);
  }
  poster.addEventListener('click', start);
}
