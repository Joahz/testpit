# Giftdar (Expo app)

Giftdar keeps every birthday, holiday, anniversary and gift hint on your radar. This is the phone app version of the web tracker in `../gift-tracker/`. Built with Expo (SDK 58) and Expo Router.

## What's in it

- **Gifts:** a tag for each person on the current occasion, with a budget, gift ideas, prices, store or link, notes, and a status that goes Idea → Bought → Wrapped. Christmas occasions also get **stocking stuffers**. Each tag has a fold-out **Ideas for next year** list.
- **Occasions:** tap the occasion name or "Occasions" in the green banner to switch, add or edit one (Christmas, birthdays, anniversaries…).
- **Shopping:** everything still to buy, grouped by store, with a **Copy list** button.
- **Received:** gifts you got, with a thank-you checkbox for each.
- **Next year:** every saved idea, with **Use now** to move one onto the current occasion.
- **People:** everyone with search, plus a **Birthdays** view with countdowns and **Plan gifts**. Tap a name for their profile: sizes, likes, dislikes, hints, gift history.
- **Hide prices:** the button in the banner turns every amount into `$•••`.

Data is saved on the phone (AsyncStorage). People → **Your data** copies it out or pastes it in. Use that with the web tracker's "Copy data for the app" and "Paste data from the app" buttons to move your list between them.

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. On your computer:
   ```bash
   cd gift-tracker-app
   npm install
   npx expo start
   ```
3. Scan the QR code. On iPhone, use the Camera app. On Android, use Expo Go.

`npx expo start --web` runs it in a browser instead.

## Install it as a real app

Use EAS Build (`npx eas-cli@latest build`) to make an installable build for iOS or Android. That needs a free Expo account. The App Store also needs an Apple developer account.
