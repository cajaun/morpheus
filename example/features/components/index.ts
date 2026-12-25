import type { DemoGroup } from "@/shared/demo/types";
import { aave } from "./demos/aave";
import { addPaymentMethod } from "./demos/add-payment-method";
import { addPaymentMethodKeyboard } from "./demos/add-payment-method-keyboard";
import { addStablecoins } from "./demos/add-stablecoins";
import { changeAvatar } from "./demos/change-avatar";
import { countryCode } from "./demos/country-code";
import { createWallet } from "./demos/create-wallet";
import { expandFromTriggerScene } from "./demos/expand-from-trigger";
import { footerEqualHeights } from "./demos/footer-equal-heights";
import { footerFullscreen } from "./demos/footer-fullscreen";
import { footerSteps } from "./demos/footer-steps";
import { helpSupport } from "./demos/help-support";
import { networkPicker } from "./demos/network-picker";
import { notifications } from "./demos/notifications";
import { onboarding } from "./demos/onboarding";
import { pageButton } from "./demos/page-button";
import { removeWallet } from "./demos/remove-wallet";
import { watchAddress } from "./demos/watch-address";
import { watchingWallets } from "./demos/watching-wallets";

// a new demo needs a folder in demos and a line here
export const components: DemoGroup = {
  id: "components",
  label: "Components",
  demos: [
    aave,
    onboarding,
    createWallet,
    watchAddress,
    helpSupport,
    countryCode,
    networkPicker,
    addPaymentMethod,
    addPaymentMethodKeyboard,
    changeAvatar,
    addStablecoins,
    notifications,
    watchingWallets,
    footerSteps,
    footerEqualHeights,
    footerFullscreen,
    pageButton,
    expandFromTriggerScene,
    removeWallet,
  ],
};
