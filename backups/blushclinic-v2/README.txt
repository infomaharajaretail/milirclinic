BLUSH SKIN CLINIC — plain HTML / CSS / Bootstrap 5.2.3 / JavaScript
====================================================================
No build step, no Node, no React. Open index.html in a browser, or upload the
whole folder to any web host.

FILES
  index.html               Home page (hero, treatments, slider cards, reviews, form, contact, FAQ)
  transformations.html     Transformation gallery, filters, story pop-ups, before/after sliders
  privacy-policy.html  terms.html  medical-disclaimer.html  404.html
  assets/css/style.css     ALL custom styling. Colours & fonts are at the top (":root").
  assets/js/main.js        ALL custom behaviour (slider, carousels, form, modal, filters).
                           The clinic's WhatsApp number is at the very top of this file.
  assets/images/           Logo, photos, and transformations/ before-after images
  vendor/bootstrap/        Optional offline copy of Bootstrap (see README inside)

COMMON EDITS
  Change phone / address ........ search all .html files for "93615 30960" and "Thirucholai"
                                  (the WhatsApp number used by the form: top of assets/js/main.js)
  Change brand colours .......... assets/css/style.css  ->  :root { --color-plum ... }
  Add a Google review ........... copy one <article class="gr-card"> in index.html (#reviewTrack)
  Add a FAQ ..................... copy one <div class="accordion-item faq-item"> in index.html;
                                  give it a new id (faq-6) in BOTH data-bs-target and id
  Add a before/after slider ..... copy an existing <div class="ba-slider" data-ba-slider> block and
                                  change the two image paths + alt text. No JavaScript changes needed.
  Add a transformation story .... copy one <div class="col-md-6 col-xl-4 tf-gallery-item"> in
                                  transformations.html; edit data-* attributes + the <template> text
  Replace the hero photo ........ index.html -> <img class="hero__image"> (currently an Unsplash URL
                                  with assets/images/transformation-hero.jpg as automatic fallback)

SLIDER USAGE
  Drag the divider with mouse or finger, or click to jump. With the keyboard, focus the
  slider and use Left / Right / Home / End.

Shared header and footer are repeated in each HTML file (that is normal for plain static
sites). If you change the menu or footer, make the same edit in each page.
