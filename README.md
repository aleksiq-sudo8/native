# mise.

> **Android APK:** Not published yet. Create a preview APK with the build steps below, then replace this line with the public APK download URL before submitting the project.

## Functional Guide

**Purpose.** mise. is a recipe discovery and personal kitchen app. Browse recipes from an external API, search by dish or ingredient, and keep your own recipes with preparation details and photos.

**User flow.**
1. Register with a name, valid email, and password of at least eight characters, or sign in with a valid email and an eight-character password. This course MVP uses simulated authentication; any values that pass validation work.
2. Browse and search the recipe catalogue. Pull down on the list to fetch the latest recipes.
3. Open a recipe to see its ingredients and instructions. Create a recipe with the plus button, or edit and delete recipes from the detail screen.
4. Open **My kitchen** to see your account and the count of recipes you created. Sign out to return to the authentication screens.

**Features.**
- A protected authentication flow with login, registration, logout, and secure on-device session persistence.
- Nested stack and bottom-tab navigation: Discover, My kitchen, recipe details, and recipe form screens.
- Search, loading/error/empty states, and pull-to-refresh.
- GET recipes and POST/PUT/DELETE recipe mutations through the DummyJSON REST API. DummyJSON simulates writes rather than permanently changing its server data; successful changes are cached on-device for short-term persistence.
- Form validation for recipe name, ingredients, instructions, and preparation time. The form includes a servings slider, vegetarian switch, difficulty picker, keyboard-aware scrolling, and image-library photo selection.
- Session tokens are stored with Expo SecureStore. Passwords are not stored; registration names are kept in AsyncStorage for this simulated login flow.

## Setup

Requirements: Node.js (LTS recommended), npm, and Expo Go for device testing. An Android SDK is needed for local Android builds; EAS Build can build remotely.

```sh
npm install
npm start
```

Scan the QR code with Expo Go to open the app on a device. You can also run `npm run android` with an Android emulator and SDK configured.

Run the TypeScript check:

```sh
npm run typecheck
```

## Build an Android APK

1. Install and sign in to [EAS CLI](https://docs.expo.dev/build/setup/):

   ```sh
   npx eas-cli login
   npx eas-cli build:configure
   ```

2. Build the preview APK:

   ```sh
   npx eas-cli build --platform android --profile preview
   ```

3. Publish the resulting APK at a publicly accessible URL and replace the APK notice at the top of this README with that link.

## Submission checklist

- Publish this project to a public GitHub, GitLab, or Bitbucket repository.
- Make at least five meaningful commits across at least three different days; do not squash the development history into one commit.
- Add the public APK download link at the top of this README.
