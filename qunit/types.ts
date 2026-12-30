// Compiled by "npm run test:types", never run. A broken import in the JSDoc
// silently turns the option types into any and these errors disappear.
import Inputmask, {
  type InputmaskInstance,
  type InputmaskOptions,
  type InputmaskStatic
} from "../dist/types/index.js";
import { datetime } from "../dist/types/extensions/date.js";
import { numeric } from "../dist/types/extensions/numeric.js";

const valid: InputmaskOptions[] = [
  { mask: ["9", { mask: "99", ownData: 1 }], placeholder: null },
  { mask: (opts) => [opts.prefix ?? "", "99"], keepStatic: true },
  { mask: ["99", "999"] as const, keepStatic: 2 },
  { mask: () => null, regex: "[0-9]*" },
  { alias: "decimal", digits: 2, min: 0, max: "1,000.5", shortcuts: null },
  { alias: "ownAlias", ownOption: 5 },
  { oncomplete: () => {}, oncleared: (event: Event) => event.type },
  { onBeforePaste: () => false, casing: (char) => char.toUpperCase() },
  { onBeforeMask: (value: string) => value.trim(), onBeforePaste: null },
  { onBeforeMask: (value: Date) => value.toISOString() },
  { onUnMask: (masked) => Number(masked) },
  { onKeyDown: (e, buffer, pos) => e.key !== "Enter" || pos.begin > 0 },
  { onKeyValidation: (key: string, result: boolean) => {} },
  { preValidation: (buffer, pos, char) => ({ pos: pos + 1, c: char }) },
  { postValidation: (buffer, pos, char, result) => result },
  { postValidation: () => {}, onBeforePaste: () => {} },
  {
    onBeforeWrite() {
      return this.isComplete() ? { caret: 0 } : undefined;
    }
  }
];
const library: InputmaskStatic = Inputmask;
valid.map((options): InputmaskInstance => new library(options));
Inputmask(numeric({ digits: "0,2", clearIncomplete: true }));
Inputmask(datetime({ min: new Date(), outputFormat: null }));
Inputmask(null, { mask: "99" });
Inputmask.format("1234", "99-99");
Inputmask.unmask("12-34", "99-99");
Inputmask.isValid("12-34", { mask: "99-99" });

// @ts-expect-error not a boolean
Inputmask({ greedy: "no" });
// @ts-expect-error not a boolean
new Inputmask({ greedy: "no" });
// @ts-expect-error neither a number nor a string
numeric({ digits: true });
// @ts-expect-error neither a number nor a string
numeric().digits = true;
// @ts-expect-error not a string
datetime({ inputFormat: 5 });
// @ts-expect-error not a string
datetime().inputFormat = 5;
// @ts-expect-error the callback gets a string
Inputmask({ casing: (element: HTMLElement) => element.id });
