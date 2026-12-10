# Glance

Glance is a mobile-friendly meal review prototype. Take or upload a meal photo, check a suggested dish, and confirm the foods and portions you plan to eat. Photos are processed on your device. The sample meal demonstrates how an estimate could look. Personal glucose forecasts are outside the scope of this prototype.

## Run locally

From the repository directory, run `python3 -m http.server 8000` and open `http://localhost:8000/`. On a phone, use the HTTPS link in the repository's About section. The first photo check loads the bundled food model.

## Project files

- `index.html` contains the responsive interface and meal-entry flow.
- `vision/` contains the on-device recognition code, model, runtime, and third-party notices.
- GitHub Pages serves the root of the `main` branch.
