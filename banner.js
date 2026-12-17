(function () {
  const bannerImg = document.querySelector(".hero-banner-img");
  if (!bannerImg) return;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    // Efeito parallax suave (semelhante ao data-stellar-background-ratio)
    const offset = Math.min(scrollY * 0.45, 160);
    bannerImg.style.transform = `translate3d(0, ${offset}px, 0)`;
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateParallax);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateParallax();
})();
