/**
 * fromAlternate tells whether the current validation runs as part of an alternation
 * (mask branch switch).
 * - `undefined` (or `false`): not alternating
 * - `true`: validating after an alternation decision was already made at the top level
 * - a number: an alternation re-insert is in progress; the value is the number of inputs
 *   still to be written, including the current one (`validInputs.length - i`, where `i` is
 *   the index of the input being re-inserted). A count of `1` marks the final write, so
 *   final constraints (e.g. numeric min/max) must be enforced on it.
 * @typedef {boolean | number | undefined} FromAlternate
 */

/** @typedef {string | { mask: string; [name: string]: any }} InputmaskMask */
/** @typedef {InputmaskMask | readonly InputmaskMask[] | null} MaskValue */
/** @typedef {{ begin: number; end: number }} Caret */

/**
 * What validators and the validation hooks can return instead of a boolean.
 * @typedef {{ pos?: number; c?: string; caret?: number | readonly number[] | Caret; [name: string]: any }} ValidationResult
 */

/**
 * A callback option. The method syntax makes TypeScript accept callbacks that
 * declare a narrower parameter type, e.g. a string value.
 * @template {any[]} Args
 * @template Result
 * @typedef {{ hook(this: any, ...args: Args): Result }["hook"]} Hook
 */

/**
 * Options of the core and of the built-in numeric and datetime aliases.
 *
 * @typedef {Object} InputmaskBuiltInOptions
 * @property {number} [_maxTestPos]
 * @property {string | Record<number, any> | null} [placeholder]
 * @property {readonly string[]} [optionalmarker]
 * @property {readonly string[]} [quantifiermarker]
 * @property {readonly string[]} [groupmarker]
 * @property {string} [alternatormarker]
 * @property {string} [escapeChar]
 * @property {MaskValue | Hook<[opts: InputmaskOptions], MaskValue>} [mask]
 * @property {string | null} [regex]
 * @property {Hook<[event: Event], void>} [oncomplete]
 * @property {Hook<[event: Event], void>} [onincomplete]
 * @property {Hook<[event: Event], void>} [oncleared]
 * @property {number | string} [repeat]
 * @property {boolean} [greedy]
 * @property {boolean} [autoUnmask]
 * @property {boolean} [removeMaskOnSubmit]
 * @property {boolean} [clearMaskOnLostFocus]
 * @property {boolean} [insertMode]
 * @property {boolean} [insertModeToggle]
 * @property {boolean} [insertModeVisual]
 * @property {boolean} [clearIncomplete]
 * @property {string | null} [alias]
 * @property {Hook<[event: KeyboardEvent, buffer: string[], caretPos: Caret, opts: InputmaskOptions], boolean | void>} [onKeyDown]
 * @property {Hook<[initialValue: any, opts: InputmaskOptions], any> | null} [onBeforeMask]
 * @property {Hook<[pastedValue: string, opts: InputmaskOptions], string | false | void> | null} [onBeforePaste]
 * @property {Hook<[event: Event | undefined, buffer: string[], caretPos: number | Caret | undefined, opts: InputmaskOptions], any> | null} [onBeforeWrite]
 * @property {Hook<[maskedValue: string, unmaskedValue: string, opts: InputmaskOptions], any> | null} [onUnMask]
 * @property {string | null} [outputMask]
 * @property {boolean} [showMaskOnFocus]
 * @property {boolean} [showMaskOnHover]
 * @property {Hook<[key: string, result: boolean | ValidationResult], void>} [onKeyValidation]
 * @property {string} [skipOptionalPartCharacter]
 * @property {boolean} [numericInput]
 * @property {boolean} [rightAlign]
 * @property {boolean} [undoOnEscape]
 * @property {string} [radixPoint]
 * @property {boolean} [_radixDance]
 * @property {string} [groupSeparator]
 * @property {boolean | number | null} [keepStatic]
 * @property {boolean} [positionCaretOnTab]
 * @property {boolean} [tabThrough]
 * @property {readonly string[]} [supportsInputType]
 * @property {Hook<[buffer: string[], opts: InputmaskOptions], boolean> | null} [isComplete]
 * @property {Hook<[buffer: string[], pos: number, char: string, isSelection: boolean, opts: InputmaskOptions, maskset: any, caretPos: number | Caret, strict: boolean], boolean | ValidationResult> | null} [preValidation]
 * @property {Hook<[buffer: string[], pos: number | Caret, char: string, currentResult: boolean | ValidationResult, opts: InputmaskOptions, maskset: any, strict: boolean, fromCheckval: boolean | undefined, fromAlternate: FromAlternate], boolean | ValidationResult | void> | null} [postValidation]
 * @property {string | undefined} [staticDefinitionSymbol]
 * @property {boolean | number} [jitMasking]
 * @property {boolean} [nullable]
 * @property {boolean} [inputEventOnly]
 * @property {boolean} [noValuePatching]
 * @property {"none" | "lvp" | "radixFocus" | "select" | "ignore"} [positionCaretOnClick]
 * @property {"upper" | "lower" | "title" | "follow" | Hook<[char: string, test: any, pos: number, validPositions: any], string> | null} [casing]
 * @property {string} [inputmode]
 * @property {boolean} [importDataAttributes]
 * @property {boolean} [shiftPositions]
 * @property {boolean} [usePrototypeDefinitions]
 * @property {boolean} [validateOnly]
 * @property {number} [validationEventTimeOut]
 * @property {Record<string, string>} [substitutes]
 * @property {Record<string, any>} [definitions]
 * @property {boolean} [isRTL]
 * @property {number | string} [digits]
 * @property {boolean} [digitsOptional]
 * @property {boolean} [enforceDigitsOnBlur]
 * @property {boolean} [allowMinus]
 * @property {boolean} [enforceNegative]
 * @property {{ front?: string; back?: string }} [negationSymbol]
 * @property {string} [prefix]
 * @property {string} [suffix]
 * @property {number | string | Date | null} [min]
 * @property {number | string | Date | null} [max]
 * @property {boolean} [setMinMaxOnOverflow]
 * @property {number | string} [step]
 * @property {"text" | "number"} [inputType]
 * @property {boolean} [unmaskAsNumber]
 * @property {(value: number) => number} [roundingFN]
 * @property {Record<string, string> | null} [shortcuts]
 * @property {boolean} [stripLeadingZeroes]
 * @property {boolean} [substituteRadixPoint]
 * @property {string} [inputFormat]
 * @property {string | null} [displayFormat]
 * @property {string | null} [outputFormat]
 * @property {boolean} [prefillYear]
 * @property {any} [i18n]
 */

/**
 * Public options surface for Inputmask instances. Custom aliases can define
 * options of their own, so other names are allowed.
 *
 * @typedef {InputmaskBuiltInOptions & { [name: string]: any }} InputmaskOptions
 */

/** @type {InputmaskOptions} */
const defaults = {
  _maxTestPos: 500,
  // No placeholder default ~ each definition carries its own (see
  // definitions.js), so an option-less mask renders from the definition and a
  // user placeholder only applies where one was asked for.
  optionalmarker: ["[", "]"],
  quantifiermarker: ["{", "}"],
  groupmarker: ["(", ")"],
  alternatormarker: "|",
  escapeChar: "\\",
  mask: null, // needs tobe null instead of undefined as the extend method does not consider props with the undefined value
  regex: null, // regular expression as a mask
  oncomplete: () => {}, // executes when the mask is complete
  onincomplete: () => {}, // executes when the mask is incomplete and focus is lost
  oncleared: () => {}, // executes when the mask is cleared
  repeat: 0, // repetitions of the mask: * ~ forever, otherwise specify an integer
  greedy: false, // true: allocated buffer for the mask and repetitions - false: allocate only if needed
  autoUnmask: false, // automatically unmask when retrieving the value with $.fn.val or value if the browser supports __lookupGetter__ or getOwnPropertyDescriptor
  removeMaskOnSubmit: false, // remove the mask before submitting the form.
  clearMaskOnLostFocus: true,
  insertMode: true, // insert the input or overwrite the input
  insertModeToggle: true, // allow the INSERT key to switch between insert- and overwrite-mode
  insertModeVisual: true, // show selected caret when insertmode = false
  clearIncomplete: false, // clear the incomplete input on blur
  alias: null,
  onKeyDown: () => {}, // callback to implement autocomplete on certain keys for example. args => event, buffer, caretPos, opts
  onBeforeMask: null, // executes before masking the initial value to allow preprocessing of the initial value.	args => initialValue, opts => return processedValue
  onBeforePaste: function (pastedValue, opts) {
    return typeof opts.onBeforeMask === "function"
      ? opts.onBeforeMask.call(this, pastedValue, opts)
      : pastedValue;
  }, // executes before masking the pasted value to allow preprocessing of the pasted value.	args => pastedValue, opts => return processedValue
  onBeforeWrite: null, // executes before writing to the masked element. args => event, opts
  onUnMask: null, // executes after unmasking to allow postprocessing of the unmaskedvalue.	args => maskedValue, unmaskedValue, opts
  outputMask: null, // mask to apply when unmasking
  showMaskOnFocus: true, // show the mask-placeholder when the input has focus
  showMaskOnHover: true, // show the mask-placeholder when hovering the empty input
  onKeyValidation: () => {}, // executes on every key-press with the result of isValid. Params: key, result, opts
  skipOptionalPartCharacter: " ", // a character which can be used to skip an optional part of a mask
  numericInput: false, // numericInput input direction style (input shifts to the left while holding the caret position)
  rightAlign: false, // align to the right
  undoOnEscape: true, // pressing escape reverts the value to the value before focus
  // numeric basic properties
  radixPoint: "", // ".", // | ","
  _radixDance: false, // dance around the radixPoint
  groupSeparator: "", // ",", // | "."
  // numeric basic properties
  keepStatic: null, // try to keep the mask static while typing. Decisions to alter the mask will be posponed if possible
  positionCaretOnTab: true, // when enabled the caret position is set after the latest valid position on TAB
  tabThrough: false, // allows for tabbing through the different parts of the masked field
  supportsInputType: ["text", "tel", "url", "password", "search"], // list with the supported input types
  isComplete: null, // override for isComplete - args => buffer, opts - return true || false
  preValidation: null, // hook to preValidate the input.  Usefull for validating regardless the definition.	args => buffer, pos, char, isSelection, opts, maskset, caretPos, strict => return true/false/command object
  postValidation: null, // hook to postValidate the result from isValid.	Usefull for validating the entry as a whole.	args => buffer, pos, c, currentResult, opts, maskset, strict, fromCheckval, fromAlternate (number of inputs still to write during an alternation, otherwise undefined) => return true/false/json
  staticDefinitionSymbol: undefined, // specify a definitionSymbol for static content, used to make matches for alternators
  jitMasking: false, // just in time masking ~ only mask while typing, can n (number), true or false
  nullable: true, // return nothing instead of the buffertemplate when the user hasn't entered anything.
  inputEventOnly: false, // dev option - testing inputfallback behavior
  noValuePatching: false, // disable value property patching
  positionCaretOnClick: "lvp", // none, lvp (based on the last valid position (default), radixFocus (position caret to radixpoint on initial click), select (select the whole input), ignore (ignore the click and continue the mask)
  casing: null, // mask-level casing. Options: null, "upper", "lower" or "title" or "follow" or callback args => elem, test, pos, validPositions return charValue
  inputmode: "text", // specify the inputmode
  importDataAttributes: true, // import data-inputmask attributes
  shiftPositions: true, // shift position of the mask entries on entry and deletion.
  usePrototypeDefinitions: true, // use the default defined definitions from the prototype
  validationEventTimeOut: 3000, // Time to show validation error on form submit
  substitutes: {}, // define character substitutes
  validateOnly: false // regex masks of a single character class with a "*" quantifier (e.g. "[^<|>]*") apply the same test at every position ~ reuse it instead of re-resolving the mask per position, so long free-form input (see #2567) stays cheap. Ignored with a warning for any other mask.
};

export default defaults;
