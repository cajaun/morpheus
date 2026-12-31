# Morpheus

Morpheus is a dynamic tray library for React Native and Expo. You write the steps, and one tray changes shape to move between them. You can grow a tray into a full page, bring up the keyboard with it or open a second tray on top.

Read the documentation at [morpheus.cajaun.com](https://morpheus.cajaun.com), with a clip for each part of the library.

https://github.com/user-attachments/assets/ce32677e-d99a-48f2-be6b-0ff3ab75220a

## Installation

```sh
npx expo install react-native-morpheus \
  expo-haptics \
  react-native-gesture-handler \
  react-native-keyboard-controller \
  react-native-reanimated \
  react-native-safe-area-context \
  react-native-worklets
```

Your app owns these peer dependencies. Follow the setup steps each one gives for your React Native or Expo version.

| Package | Minimum |
| --- | --- |
| `react` | 19.2.0 |
| `react-native` | 0.83.0 with the New Architecture |
| `react-native-reanimated` | 4.2.0 |
| `react-native-worklets` | 0.7.0 |
| `react-native-gesture-handler` | 2.30.0 |
| `react-native-keyboard-controller` | 1.20.0 |
| `react-native-safe-area-context` | 5.6.0 |
| `expo-haptics` | 55.0.0 |

Expo SDK 55 is the first SDK that meets these versions. Use Morpheus 2.x on an older one.

## App setup

Put `TrayProvider` inside the gesture handler, safe area and keyboard providers. You need one provider for the whole app. Expo Router adds the safe area provider for you.

```tsx
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { TrayProvider } from "react-native-morpheus";
import { SafeAreaProvider } from "react-native-safe-area-context";

export function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <TrayProvider>{/* app navigation */}</TrayProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

## Your first tray

`Tray.Root` holds a trigger and the steps. You move between steps with `useTrayNavigation`. The tray is white by default. Set `stepOptions={{ style: { backgroundColor } }}` on `Tray.Root` to change it.

```tsx
import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";

function StepHeader({ title, back = false }: { title: string; back?: boolean }) {
  const navigation = useTrayNavigation();

  return (
    <Tray.Header withSeparator>
      <Tray.HeaderRow
        left={
          back ? (
            <Tray.HeaderButton onPress={navigation.back}>
              <Text>‹</Text>
            </Tray.HeaderButton>
          ) : undefined
        }
        right={
          back ? undefined : (
            <Tray.HeaderButton onPress={navigation.close}>
              <Text>×</Text>
            </Tray.HeaderButton>
          )
        }
      >
        <Text style={{ fontSize: 25, fontWeight: "600" }}>{title}</Text>
      </Tray.HeaderRow>
    </Tray.Header>
  );
}

function Button({ label, onPress }: { label: string; onPress?: () => void }) {
  const { next } = useTrayNavigation();

  return (
    <Tray.PrimaryButton
      onPress={onPress ?? next}
      style={{ backgroundColor: "black" }}
    >
      <Text style={{ color: "white", fontSize: 21 }}>{label}</Text>
    </Tray.PrimaryButton>
  );
}

function DoneButton() {
  const { close } = useTrayNavigation();

  return <Button label="Done" onPress={close} />;
}

export function ParcelTray() {
  return (
    <Tray.Root>
      <Tray.Trigger>
        <Text>Send a parcel</Text>
      </Tray.Trigger>

      <Tray.Step>
        <StepHeader title="Send a Parcel" />
        <Tray.Body>
          <Tray.Section>
            <Text>We collect it from your door tomorrow.</Text>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Button label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step>
        <StepHeader title="You're Booked" back />
        <Tray.Body>
          <Tray.Section>
            <Text>The courier comes between 9 AM and noon.</Text>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <DoneButton />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
}
```

## Navigation

`useTrayNavigation` returns `next`, `back`, `goTo`, `close`, `requestClose`, `open` and `closeAndNextParentPage`. `goTo("sizes")` jumps to the step with that `key`, which other steps can leave out. The hook holds no state, so a component that calls it skips the render on a step change.

Read the state with `useTrayNavigationState`. Pass a selector to render only on the part you use.

```tsx
const index = useTrayNavigationState((state) => state.index);
```

## Footers

https://github.com/user-attachments/assets/f57603d8-b3bd-4e93-96c2-cfb3e8161c57

Put a `Tray.Footer` inside a step, after its content. Morpheus pins it to the bottom of the tray and leaves room for it.

- **Two neighbouring steps with a footer** share one place on screen. The footer stays put while the label inside it crossfades.
- **A step without a footer** sends the last one away with the content it came with. Set `exit="inPlace"` to fade it where it sits. Fullscreen footers use `inPlace` unless you set `exit`.
- **An `id`** marks a different footer. Morpheus brings it in with its own step and sends the old one out.
- **A `footer` on `Tray.Root`** covers the steps that declare none.

## Height and scrolling

A tray grows with its content and stops 45pt below the safe area. Use `<Tray.Section scrollable>` for content that can pass that limit.

```tsx
const scrollRef = useRef<ScrollView>(null);

<Tray.Section scrollable scrollRef={scrollRef}>
  {rows}
</Tray.Section>
```

Use `scrollRef` to scroll the section yourself, for example back to the top on a new search. Rows fade at the top edge and under the footer into the `backgroundColor` of the step's `footerStyle`. Set `fadeColor` to change the top one.

You can fix a section's height with `maxHeight` or `maxHeightRatio`. Give your own list `flexShrink: 1`, along with any plain `View` around it.

## Keyboard

https://github.com/user-attachments/assets/b974feff-2cd6-44d4-8b2b-ac870a20b919

Set `keyboardAware` in a step's `options`:

| Value | Use it for |
| --- | --- |
| `true` | A step that opens with the keyboard, with an `autoFocus` field |
| `"onFocus"` | A step that waits for a tap on a field, like a search over a list |

```tsx
<Tray.Step options={{ keyboardAware: true, keyboardType: "email-address" }}>
  <Tray.Body>
    <Tray.Section>
      <Tray.TextInput autoFocus placeholder="you@example.com" />
    </Tray.Section>
  </Tray.Body>
</Tray.Step>
```

Use `Tray.TextInput` for your fields. It takes the step's `keyboardType` unless you set one on the field.

The tray rises with the keyboard and keeps its footer above it. A tray too tall for that space rises to 21pt below the safe area, and its scrollable section gets shorter.

https://github.com/user-attachments/assets/d23d08b9-5036-4b74-9751-e8f1e383da66

## Fullscreen and pages

Set `fullScreen: true` in a step's `options` to grow the tray into a page. The page holds still when the keyboard comes up, and its footer rises. Wrap any other control you keep at the bottom in `Tray.KeyboardSticky`.

Use `Tray.Pages` for several pages in one fullscreen step. `next` and `back` walk the pages first, then the steps.

```tsx
<Tray.Step options={{ fullScreen: true }}>
  <Tray.Pages contentTransition="slide">
    <Tray.Page>{/* first page */}</Tray.Page>
    <Tray.Page>{/* second page */}</Tray.Page>
  </Tray.Pages>
</Tray.Step>
```

Read `pageIndex`, `totalPages` and `progress` from `useTrayPages` to draw your own page marks.

## Slide or crossfade

Steps and pages crossfade. Set `contentTransition: "slide"` in a step's `options` to slide it in from the side, and back out the same way. The header and footer hold still. Morpheus morphs between a tray and a full page with either setting.

## Nested trays

`Tray.Nested` is a trigger and a tray in one. Put it inside a step to open a second tray over the first.

```tsx
<Tray.Nested>
  <Tray.Step>{/* second tray */}</Tray.Step>
  <Text>More info</Text>
</Tray.Nested>
```

## Growing out of the trigger

Set `transition={{ open: "expandFromTrigger" }}` on `Tray.Root` or `Tray.Nested` to grow the tray out of its trigger. Morpheus measures the trigger on the way in and again on the way out, so you can put it anywhere on screen.

`useTrayFooterWidth()` returns `{ width, restWidth }` for footer content that grows with it. `width` is an animated value.

## Preloading

Morpheus renders the next and the last step ahead of time inside a hidden React `<Activity>`, so a tap on Continue has no mount to wait for. Effects in a hidden step wait until you open it. Code in the render body runs early.

Opt a step out with `preload: false`:

```tsx
<Tray.Step options={{ preload: false }}>
  <CheckoutStep />
</Tray.Step>
```

A step you leave loses its component state. Keep anything you need later above `Tray.Root`.

## API

| Component | Purpose |
| --- | --- |
| `Tray.Root`, `Tray.Trigger`, `Tray.Step` | The tray, the button that opens it and its steps |
| `Tray.Nested` | A tray inside a step |
| `Tray.Header`, `Tray.HeaderRow`, `Tray.HeaderButton`, `Tray.Separator` | The title and the actions beside it |
| `Tray.Body`, `Tray.Section` | The content and its padding |
| `Tray.Footer`, `Tray.PrimaryButton` | The pinned bottom row |
| `Tray.Pages`, `Tray.Page`, `Tray.Pages.Header`, `Tray.Pages.Footer` | Pages inside a fullscreen step |
| `Tray.TextInput`, `Tray.KeyboardSticky` | Fields and controls that follow the keyboard |

`stepOptions` on `Tray.Root` applies to all of its steps. A step's own `options` win.

| Hook | Returns |
| --- | --- |
| `useTrayNavigation` | The navigation commands |
| `useTrayNavigationState` | The step and page you are on |
| `useTrayPages`, `useOptionalTrayPages` | Page state and commands |
| `useTrayKeyboard` | `dismiss` for the keyboard |
| `useTrayMorphProgress`, `useTrayOriginProgress`, `useTrayFooterWidth` | Animated values for your own motion |
| `useTrayProgress` | The morph and origin progress together |
| `useTrayHost`, `useTrayTransitionLifecycle` | The open stack and the transition in progress |

Import the public layout constants from `react-native-morpheus/constants`.

## Known limits

- We have tested Morpheus on iPhone. The Android code has run in simulated tests and not on a phone.
- The Android back button neither steps back nor closes a tray.
- VoiceOver and TalkBack can reach the content behind an open tray.
- Morpheus has no support for rotation or iPad split view.

## Repository

```text
src/
  core/               The tray's measurement, animation and keyboard motion
  primitives/         The components you write trays with
  runtime/            Steps, navigation and transitions
  step-content/       Motion of the content and the header
  telemetry/          Diagnostics, off by default
example/              Demo app
quality/              Test strategy and checklists
scripts/              Package checks
```

```sh
npm install
npm run ios        # demo app
npm run typecheck
npm run test:ci
npm run quality    # every check a release needs
```

`npm run build` writes `lib/` with [React Native Builder Bob](https://oss.callstack.com/react-native-builder-bob/build).

## License

[MIT](LICENSE)
