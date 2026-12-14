/* PhotoSwipe v5 lightbox for #clinic-gallery (loaded only on the photo gallery page). */
import PhotoSwipeLightbox from "https://cdn.jsdelivr.net/npm/photoswipe@5/dist/photoswipe-lightbox.esm.js";

const gallery = document.getElementById("clinic-gallery");
if (gallery && !gallery.dataset.photoswipeInitialized) {
  gallery.dataset.photoswipeInitialized = "true";
  const links = Array.from(gallery.querySelectorAll(".clinic-gallery-item"));

  const size = (src) => new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve({ src, width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => resolve(null);
    image.src = src;
  });

  Promise.all(links.map((l) => size(l.href))).then((dims) => {
    const items = dims.map((d, i) => d && d.width > 0 ? { ...d, alt: links[i].querySelector("img")?.alt || "" } : null);
    const valid = items.filter(Boolean);
    if (!valid.length) return;
    const lightbox = new PhotoSwipeLightbox({
      dataSource: valid,
      pswpModule: () => import("https://cdn.jsdelivr.net/npm/photoswipe@5/dist/photoswipe.esm.js")
    });
    links.forEach((link, i) => {
      if (!items[i]) { link.removeAttribute("href"); link.setAttribute("aria-disabled", "true"); return; }
      link.addEventListener("click", (e) => { e.preventDefault(); lightbox.loadAndOpen(valid.indexOf(items[i])); });
    });
    lightbox.init();
  });
}
