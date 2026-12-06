FONTS
=====
The site uses two Google Fonts, loaded from the <link> tag in each page's <head>:
  - Playfair Display (headings)
  - Inter (body text)

To self-host them (works offline):
  1. Download both families from https://gwfh.mranftl.com/fonts (google-webfonts-helper)
  2. Put the .woff2 files in this folder.
  3. Add @font-face rules at the top of assets/css/style.css, e.g.
       @font-face { font-family:"Inter"; font-weight:400; font-display:swap;
                    src:url("../fonts/inter-v13-latin-regular.woff2") format("woff2"); }
  4. Delete the three Google Fonts <link> lines from the <head> of each HTML page.
