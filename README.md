# My Style Assistant

Your personal stylist for India, covering hair, outfits, jewellery and shoes, for men and women.
Developed by **ALIF**.

## What it does
- **Style DNA**: gender, age, height, body shape, skin tone and undertone, face shape, hair type, length and current style, maintenance, style likes, budget and climate. A selfie scan fills in face shape and skin tone on the phone itself.
- **Complete looks** for 13 occasions, or any occasion you type ("cousin's haldi", "Goa trip"). Each look covers hairstyle, outfit with colours, jewellery or accessories, shoes, grooming or make-up, and *why it suits you*.
- **Studio**: haircuts ranked for your face and hair (with what to tell the barber), beard styles, outfits by occasion, jewellery by face shape and neckline, shoe guide, your colour palette and body-fit tips.
- **Wardrobe**: add what you own (photo plus auto colour). The app styles outfits from it and suggests what to buy next.
- **Try it on me**
  - *AI photo try-on*: hairstyles, looks, colours, or **a style you upload** (a screenshot of a hairstyle, outfit, saree, shoes or jewellery). The result is shown as a before/after slider.
  - *Live camera*: clothes colour, hair colour, earrings, bindi, nose pin, necklace or chain and sunglasses, in real time and fully on the phone.
- **Shopping**: Myntra, AJIO, Amazon, Flipkart, Nykaa Fashion, Meesho, Tata CLiQ and Google Shopping. On a phone, links open the store's app when it is installed.
- **AI without paying for an API**: the app shares a ready-made question (with photos) into the AI app each person already uses: ChatGPT, Gemini, Claude, Copilot, Perplexity, Meta AI, Grok, DeepSeek, Le Chat or any other. Each person can also add their own **free Google AI key** to get answers and photo try-on inside the app.
- **12 languages**: English (default), Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Urdu and Odia.
- ALIF opening animation with the Royal Arabian music, plus the ALIF seal on the Me tab.

## Install on iPhone
1. Open **https://alifs-hub.github.io/My-Style-Assistant/** in **Safari**.
2. Tap **Share**, then **Add to Home Screen**, then **Add**.
3. Open **My Style** from the home screen. It runs full-screen, works offline and keeps all data on the phone.

To update, close the app and open it again. Never delete the icon, because that deletes your data. Use Me → Backup first.

## For developers
```
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```
Stack: Vite + React + TypeScript, installable web app (service worker + manifest), MediaPipe Tasks Vision (face landmarks + multiclass selfie segmentation) running in the browser, and the Gemini API called directly from the phone with the user's own key.
Everything runs on the user's device: there is no server and no database.

Folders: `src/data` (hair, outfits, colours, rules), `src/lib` (style engine, AI routes, vision, storage, i18n), `src/screens`, `src/components`, `public/` (icons, ALIF brand assets, MediaPipe models and wasm).
