# Morpheus demos

The demo app holds 27 trays about one subject, sending a parcel. You can open each one from the home screen and see its steps drawn on the page behind it.

## Run it

From the root of the repository:

```sh
npm install
npm run ios
```

The settings button switches the theme and turns haptics or the drawings off. `expo-file-system` saves your choices on the device.

`modules/theme-fade` crossfades the screen on a theme change. Run `pod install` in `ios/` after you pull it for the first time. The app switches without the fade until you do.

## Folders

```text
app/                    Routes
features/
  about/                The info tray on the home screen
  catalog/              The list of demos and the page that shows one
  how-it-works/
    demos/<id>/         tray.tsx, skeleton.tsx, index.ts and the pieces that demo needs
    parcel/             Flags, routes and prices
  settings/             The settings tray
modules/theme-fade/     Native crossfade for a theme change
shared/
  demo/                 The Demo type and the triggers
  preferences/          Saved settings
  skeleton/             The drawing on a demo's page
  theme/                Colors and type sizes
  tray/                 Headers, rows, fields and buttons for trays
  ui/                   Pressables
```

Imports go one way, from `app` to `features` to `shared`. A demo owns what is in its folder. Move a piece to `shared/tray` once a second demo needs it.

## Add a demo

1. Write the tray in `demos/<id>/tray.tsx`. Open it with `DemoTrigger`.
2. Draw its steps in `skeleton.tsx` with the shapes from `shared/skeleton`. Use the widths you see in the tray. Wrap the part a tap lands on in `Tap`.
3. Export a `Demo` from `index.ts` and add it to a group in `how-it-works/index.ts`.

## Credits

The flags come from [circle-flags](https://github.com/HatScripts/circle-flags) by HatScripts, under the MIT license.
