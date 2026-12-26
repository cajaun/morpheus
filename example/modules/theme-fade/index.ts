import { requireOptionalNativeModule } from "expo";

type ThemeFadeModule = {
  cover(duration: number, delay: number): Promise<void>;
};

const FADE_SECONDS = 0.35;

const REDRAW_SECONDS = 0.12;

const native = requireOptionalNativeModule<ThemeFadeModule>("ThemeFade");

export const coverThemeChange = async () => {
  await native?.cover(FADE_SECONDS, REDRAW_SECONDS).catch(() => {});
};
