# Vector Portfolio 2.0

A responsive personal portfolio for Vector / Vector Empire, built with HTML, CSS, and vanilla JavaScript.

## Files
- `index.html` — page content and sections
- `style.css` — visual design and responsive layouts
- `main.js` — mobile navigation, reveal animations, active navigation, back-to-top button, and current year
- `assets/vector-profile.jpg` — supplied profile photo
- `assets/favicon.svg` — simple site icon

## Preview locally
Open `index.html` in a browser. For a smoother development experience, use VS Code with Live Server or a local server in Acode if available.

## Publish on GitHub Pages
1. Extract the ZIP.
2. Upload the contents of this folder (not the ZIP itself) to your repository.
3. Ensure `index.html` is in the repository root.
4. In GitHub, open **Settings → Pages** and publish from the desired branch and root folder.
5. Give GitHub Pages a moment to deploy.

## Before publishing
- Confirm phone and WhatsApp details.
- Confirm all social links.
- Add future project links and screenshots when they are available.
- The Google Fonts import requires an internet connection; the site still has fallback fonts.

## Notes
This project intentionally uses only HTML, CSS, and vanilla JavaScript. No build tools or npm packages are required.


## Contact form setup
The contact section includes both options:
1. **Email-app fallback:** visitors can fill in the form and tap “Use my email app instead.” This opens their email app with the message prepared.
2. **Online form delivery:** the form is ready for Formspree, but you must create a form at Formspree and replace `YOUR_FORM_ID` in `index.html` with your actual form ID. Without that setup, the online form cannot deliver messages to your inbox.

Your contact email is `vectorempire.tech@gmail.com`.


## GitHub Pages upload structure
Keep `index.html`, `style.css`, `main.js`, `favicon.svg`, and `README.md` in the repository root. Keep the logo and profile image inside the `assets` folder.
