BOOTSTRAP 5.2.3  —  OPTIONAL LOCAL COPY (for 100% offline use)
==============================================================
Every page already works as-is: it loads Bootstrap 5.2.3 from the jsDelivr CDN.

To make the site fully standalone (no internet needed for Bootstrap), download
these two files and save them EXACTLY here:

  vendor/bootstrap/css/bootstrap.min.css
      https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/css/bootstrap.min.css

  vendor/bootstrap/js/bootstrap.bundle.min.js
      https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/js/bootstrap.bundle.min.js

The HTML tries the local files first and only falls back to the CDN if they are
missing, so there is nothing else to change.

Quick download (run inside the website/ folder):
  macOS / Linux :
      curl -L -o vendor/bootstrap/css/bootstrap.min.css https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/css/bootstrap.min.css
      curl -L -o vendor/bootstrap/js/bootstrap.bundle.min.js https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/js/bootstrap.bundle.min.js
  Windows PowerShell :
      Invoke-WebRequest https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/css/bootstrap.min.css -OutFile vendor/bootstrap/css/bootstrap.min.css
      Invoke-WebRequest https://cdn.jsdelivr.net/npm/bootstrap@5.2.3/dist/js/bootstrap.bundle.min.js -OutFile vendor/bootstrap/js/bootstrap.bundle.min.js
