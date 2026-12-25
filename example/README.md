# Example app

```text
app/                    Routes only, each one hands over to a feature
features/
  catalog/              The list of demos and the page that shows one
  how-it-works/         One demo per tray behavior, all about sending a parcel
    demos/<id>/         tray.tsx, skeleton.tsx, index.ts and the pieces only it uses
    kit/                Headers, rows, fields and buttons with no idea what they are about
    parcel/             Flags, routes and prices, what the demos are about
  components/           Trays rebuilt from real apps
    demos/<id>/
    kit/
shared/
  demo/                 The Demo type and the button that opens every tray
  skeleton/             The drawing that plays on a demo's page
  theme/, ui/
```

Imports go one way: `app` → `catalog` → `how-it-works` and `components` → `shared`. A demo owns everything in its folder, so deleting the folder and its line in the group's `index.ts` removes it. A piece moves to `kit` once a second demo needs it. Two demos are variants of another one and use its steps: `page-button` of `create-wallet`, and `add-payment-method-keyboard` of `add-payment-method`.

## Adding a demo

1. Make `demos/<id>/tray.tsx` with the tray.
2. Describe its steps in `skeleton.tsx` with the shapes from `shared/skeleton`. Widths are in the tray's own points and the heights follow from the content. Wrap what the tap lands on in `Tap`.
3. Export a `Demo` from `index.ts` and add it to the group's `index.ts`.
