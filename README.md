# TCS Farewell — A Journey of 5.5 Years

A personal farewell website for Gopi Chand Vasireddy. It is an independent, static site—not an official TCS website. It uses plain HTML, CSS and JavaScript and has no build step or runtime dependencies.

## Project files

- `index.html` — accessible page structure, supplied farewell message, expanded wishes, names, navigation and closing scene.
- `css/style.css` — responsive layout, visual theme, typography, animations and reduced-motion styles, including the final shutdown-and-departure sequence and message form.
- `js/script.js` — mobile menu, scroll reveals, active-section navigation, expandable people acknowledgements, message-form submission handling and cursor-following character movement.
- `apps-script/Code.gs` — Google Apps Script endpoint that stores messages in a private spreadsheet and emails notifications to the deploying account.
- `assets/images/campus.svg` — original, self-contained campus-inspired illustration used in the hero and team message backgrounds.
- `assets/icons/favicon.svg` — simple initial-based favicon placeholder.
- `assets/icons/boy-with-laptop.svg` — original decorative character that follows the pointer.
- `.nojekyll` — tells GitHub Pages not to run Jekyll processing.

## Preview locally

1. Download or clone the `tcs-farewell` folder.
2. Open `index.html` in a current desktop or mobile browser. No installation or server is required.
3. Resize the browser or use its responsive-device mode to check mobile and tablet layouts.

The page and its illustrations are local and use relative paths. The message form and optional Google Fonts require an internet connection.

The final office scene is an original, silent SVG/CSS animation that begins when the closing screen enters view and repeats automatically: the laptop closes, the character collects the ID and laptop, and walks toward the exit before the scene resets. With reduced motion enabled, it displays a static departure pose instead.

## Personalize the website

### Replace the campus illustration

The included campus scene is a custom illustration, not a photograph of the TCS Deccan Park office. To use a photograph, choose an image you own or have permission to publish, optimize it as a compressed `.webp` or `.jpg`, and save it under `assets/images/` (for example, `campus.webp`). In `css/style.css`, replace `../assets/images/campus.svg` in the `.hero` and `.team-message-section` background declarations with `../assets/images/campus.webp`. Keep the dark overlays in `.hero::after` so the text remains legible. Do not use the official TCS logo or a photo you are not allowed to share.

### Update the farewell message

The supplied farewell message is included in full in the “My final words” section of `index.html`. Keep its paragraphs as separate `<p>` elements when editing so the reading layout stays clear. The public page intentionally omits personal contact details and the employee ID. The site has no personal photo gallery.

### Message form and email delivery

The final “Leave me a message” section is styled to match the site. It submits to the Google Apps Script web app in `apps-script/Code.gs`; accepted messages are saved to a private Google spreadsheet and emailed to the account that deployed the web app. The public page does not contain the recipient's email address. Do not use the form to collect sensitive information.

To configure or redeploy the endpoint:

1. Create a Google Apps Script project and replace its starter `Code.gs` with `apps-script/Code.gs`.
2. Select `setupResponseSheet` in the Apps Script editor and run it once. Authorize the requested spreadsheet access. The response spreadsheet is created in the deploying account's Drive and its ID is stored in script properties.
3. Run `authorizeEmailNotifications` once to authorize email notifications without sending a test email.
4. Deploy as a **Web app**, executing as your account and allowing access to **Anyone**.
5. Copy the deployment URL and replace the placeholder `action` in the form in `index.html` with that URL.
6. Test using a message you are comfortable receiving, then publish the updated site. The form confirms when a message is saved; if email delivery fails, the page says so while preserving the saved response.

### Other edits

The supplied name spellings and section copy are in `index.html`. Update wording there, and keep personal contact details private unless you explicitly want them published.

## Publish with GitHub Pages

1. Create a new GitHub repository. For a project URL, name it as you like (for example, `tcs-farewell`); make sure the repository is public if your plan requires that for Pages.
2. Open a terminal in the `tcs-farewell` folder and run:

   ```sh
   git init
   git add .
   git commit -m "Create personal farewell website"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/tcs-farewell.git
   git push -u origin main
   ```

3. On GitHub, open the repository and go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)` folder, then select **Save**.
6. Wait for the Pages deployment to finish. The site URL will be:
   `https://YOUR-USERNAME.github.io/tcs-farewell/`
7. Open that URL and test the navigation, mobile menu, back-to-top link, contact links and farewell message. After any edits, commit and push again; Pages will redeploy automatically.

If you use a custom domain or a repository with a different name, use the URL shown in **Settings → Pages**. This project has relative asset paths and a `.nojekyll` file, so it also works under the normal GitHub Pages project subpath.
