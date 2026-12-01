// Keep the embedded MIA slide on the current fragment of the defence deck.
(() => {
  if (window.parent === window) return;
  let fragment = -1;
  const update = () => {
    if (Reveal.isReady()) Reveal.navigateFragment(fragment);
  };

  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || event.data?.type !== 'mia-set-fragment') return;
    if (!Number.isInteger(event.data.fragment)) return;
    fragment = event.data.fragment;
    update();
  });
  const ready = () => window.parent.postMessage({type: 'mia-ready'}, '*');
  if (Reveal.isReady()) ready();
  else Reveal.on('ready', ready);

  const arrow = document.querySelector('.mia-relu-arrow');
  if (arrow) {
    const slide = arrow.closest('section');
    const positionArrow = () => {
      const label = slide.querySelector('.mia-relu');
      if (!label) return;
      const target = label.getBoundingClientRect();
      const origin = slide.getBoundingClientRect();
      const scale = Reveal.getScale();
      arrow.style.left = `${(target.left + target.width / 2 - origin.left) / scale - 5}px`;
      arrow.style.top = `${(target.bottom - origin.top) / scale + 2}px`;
      arrow.style.opacity = '1';
    };
    Reveal.on('ready', positionArrow);
    Reveal.on('fragmentshown', positionArrow);
    Reveal.on('resize', positionArrow);
    new MutationObserver(positionArrow).observe(slide, {childList: true, subtree: true});
    positionArrow();
  }

  // Forward presentation keys if the speaker has clicked into the frame.
  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const next = ['ArrowRight', 'ArrowDown', 'PageDown', ' '];
    const previous = ['ArrowLeft', 'ArrowUp', 'PageUp'];
    if (!next.includes(event.key) && !previous.includes(event.key)) return;
    event.preventDefault();
    window.parent.postMessage({
      type: 'mia-navigate',
      direction: previous.includes(event.key) || event.shiftKey ? 'previous' : 'next'
    }, '*');
  });
})();
