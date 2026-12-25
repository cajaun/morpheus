// a worklet runs on the UI thread from its own source with only what it carries along, Jest runs the same code as ordinary JavaScript, so a name that is missing there passes every other test and crashes the app
import { describe, expect, it } from "@jest/globals";
import * as babel from "@babel/core";
import fs from "fs";
import path from "path";

const SOURCE = path.resolve(__dirname, "..");
// what the UI runtime has of its own
const UI_GLOBALS = new Set([
  "Array",
  "Error",
  "Infinity",
  "JSON",
  "Map",
  "Math",
  "NaN",
  "Number",
  "Object",
  "Set",
  "String",
  "console",
  "global",
  "globalThis",
  "isFinite",
  "isNaN",
  "performance",
  "undefined",
]);
const BARE = { configFile: false, babelrc: false } as const;

const sourceFiles = (directory: string): string[] =>
  fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      return entry.name === "__tests__" ? [] : sourceFiles(file);
    }

    return /\.tsx?$/.test(entry.name) ? [file] : [];
  });

const compiledWorklets = (file: string) => {
  const compiled = babel.transformFileSync(file, {
    ...BARE,
    presets: [require.resolve("babel-preset-expo")],
    plugins: [require.resolve("react-native-worklets/plugin")],
    caller: { name: "metro", platform: "ios" } as babel.TransformCaller,
  });
  const worklets: string[] = [];

  babel.traverse(babel.parseSync(compiled!.code!, BARE)!, {
    ObjectProperty({ node }) {
      if (
        node.key.type === "Identifier" &&
        node.key.name === "code" &&
        node.value.type === "StringLiteral"
      ) {
        worklets.push(node.value.value);
      }
    },
  });

  return worklets;
};

const findMissingNames = (code: string) => {
  const missing: string[] = [];

  babel.traverse(babel.parseSync(`(${code})`, BARE)!, {
    Program({ scope }) {
      missing.push(
        ...Object.keys((scope as unknown as { globals: object }).globals).filter(
          (name) => !UI_GLOBALS.has(name) && !name.startsWith("_"),
        ),
      );
    },
  });

  return missing;
};

const STYLE_HOOKS = new Set(["useAnimatedStyle", "useDerivedValue"]);

// Reanimated runs a style again only for shared values the style itself carries, one read through a function of the same component never moves it
const findHiddenReads = (code: string, filename: string) => {
  const hidden: string[] = [];

  babel.traverse(
    babel.parseSync(code, {
      ...BARE,
      filename,
      presets: [require.resolve("babel-preset-expo")],
      caller: { name: "metro", platform: "ios" } as babel.TransformCaller,
    })!,
    {
      CallExpression(hook) {
        const { callee } = hook.node;

        if (callee.type !== "Identifier" || !STYLE_HOOKS.has(callee.name)) {
          return;
        }

        const updater = hook.get("arguments")[0];

        updater?.traverse({
          CallExpression(call) {
            const called = call.node.callee;
            const binding =
              called.type === "Identifier"
                ? call.scope.getBinding(called.name)
                : undefined;

            if (
              binding &&
              binding.scope.path.type !== "Program" &&
              !binding.path.isDescendant(updater)
            ) {
              hidden.push((called as { name: string }).name);
            }
          },
        });
      },
    },
  );

  return hidden;
};

describe("worklets on the UI thread", () => {
  it("catches a default parameter that reads an import", () => {
    expect(
      findMissingNames(
        "function wait(limit=MAX_WAIT){const{MAX_WAIT}=this.__closure;return limit;}",
      ),
    ).toEqual(["MAX_WAIT"]);
  });

  it("carry every name they use", () => {
    const files = sourceFiles(SOURCE);
    let checked = 0;
    const missing = files.flatMap((file) =>
      compiledWorklets(file).flatMap((code) => {
        checked += 1;
        return findMissingNames(code).map(
          (name) => `${path.relative(SOURCE, file)}: ${name}`,
        );
      }),
    );

    expect(missing).toEqual([]);
    expect(checked).toBeGreaterThan(100);
  }, 60_000);

  it("catches a style that reads its progress through a function of its component", () => {
    expect(
      findHiddenReads(
        "const A = () => { const inset = () => { 'worklet'; return p.value; }; return useAnimatedStyle(() => ({ left: inset() })); };",
        "a.tsx",
      ),
    ).toEqual(["inset"]);
  });

  it("read their shared values themselves in every style", () => {
    const hidden = sourceFiles(SOURCE).flatMap((file) =>
      findHiddenReads(fs.readFileSync(file, "utf8"), file).map(
        (name) => `${path.relative(SOURCE, file)}: ${name}`,
      ),
    );

    expect(hidden).toEqual([]);
  }, 60_000);
});
