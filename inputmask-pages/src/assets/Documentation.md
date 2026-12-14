## Setup

### dependencyLibs

Inputmask can run against different javascript libraries.
You can choose between:

- inputmask.dependencyLib (vanilla)
- inputmask.dependencyLib.jquery

### Classic web with <script\> tag

Include the js-files which you can find in the `dist` folder.

Inputmask with vanilla dependencylib.

```html
<script src="inputmask.js"></script>
```

**jQuery plugin and bindings are a separate package** — they are no longer bundled in the main `inputmask` dist folder.

For jQuery projects using script tags, download `jquery.inputmask.umd.js` from the [@inputmask/jquery releases](https://github.com/RobinHerbots/Inputmask/releases) or install via npm and copy from `node_modules/@inputmask/jquery/dist/jquery.inputmask.umd.js`:

```html
<script src="jquery.js"></script>
<script src="jquery.inputmask.umd.js"></script>
```

The **bindings** (auto-initialization of inputs with `data-inputmask` attributes) are **only available with the jQuery variant** and included in the `@inputmask/jquery` package.

The `data-inputmask` attribute itself works on **all variants** — you can manually initialize: `Inputmask().mask(document.querySelectorAll("[data-inputmask]"))`.

For modern bundlers, use the `@inputmask/jquery` package:

```bash
npm install @inputmask/jquery "inputmask@^5.1.0-beta.37" jquery
```

```js
import $ from "jquery";
import "@inputmask/jquery"; // registers $.fn.inputmask and auto-bindings
```

Inputmask with vanilla dependencylib.

```html
<script src="inputmask.js"></script>
```

### Module bundlers (Vite, Rollup, esbuild, Webpack, etc.)

#### Install the package

```bash
npm install inputmask --save
```

##### Install the latest beta version

```bash
npm install inputmask@next --save
```

#### In your modules

If you want to include the Inputmask and all extensions.

```javascript
// CommonJS
var Inputmask = require('inputmask');

// ES Modules
import Inputmask from "inputmask";
```

### Modern ES Modules (tree-shakable)

Inputmask exposes a modern, tree-shakable ES Module build. Import only the modules you need and use the exported factories to build the options for your mask. No global registration is required:

```javascript
import Inputmask from "inputmask";
import { url } from "inputmask/extensions/url";
import { email } from "inputmask/extensions/email";
import { numeric } from "inputmask/extensions/numeric";
import { datetime } from "inputmask/extensions/date";

Inputmask(url()).mask(document.getElementById("linkInput"));
Inputmask(email()).mask(document.getElementById("mailInput"));
Inputmask(numeric({ digits: 2, prefix: "€ " })).mask(
  document.getElementById("amountInput")
);
Inputmask(datetime({ inputFormat: "dd/MM/yyyy" })).mask(
  document.getElementById("dateInput")
);
```

Every factory accepts an options object to customize the mask, e.g. `Inputmask(numeric({ radixPoint: ",", digits: 2 }))`.

Each extension is available as a separate module under `inputmask/extensions/<name>` and exports a factory that returns the options for that mask:

| module | factory exports | alias(es) |
|---|---|---|
| `inputmask/extensions/url` | `url()` | `url` |
| `inputmask/extensions/ip` | `ip()` | `ip` |
| `inputmask/extensions/email` | `email()` | `email` |
| `inputmask/extensions/mac` | `mac()` | `mac` |
| `inputmask/extensions/vin` | `vin()` | `vin` |
| `inputmask/extensions/ssn` | `ssn()` | `ssn` |
| `inputmask/extensions/cssunit` | `cssunit()` | `cssunit` |
| `inputmask/extensions/date` | `datetime()` | `datetime` |
| `inputmask/extensions/numeric` | `numeric()`, `currency()`, `decimal()`, `integer()`, `percentage()`, `indianns()` | `numeric`, `currency`, `decimal`, `integer`, `percentage`, `indianns` |
| `inputmask/extensions/definitions` | `definitions()` | the `A`, `&` and `#` definitions |

The `A`, `&` and `#` definitions are not registered automatically. Merge them into the `definitions` option instead:

```javascript
import Inputmask from "inputmask";
import { definitions } from "inputmask/extensions/definitions";

Inputmask({ mask: "999-AAA", definitions: definitions() }).mask(selector);
```

The `mac` mask uses the `#` hexadecimal definition, so it needs them as well:

```javascript
import Inputmask from "inputmask";
import { mac } from "inputmask/extensions/mac";
import { definitions } from "inputmask/extensions/definitions";

Inputmask(mac({ definitions: definitions() })).mask(selector);
```

If you prefer the classic string aliases (`Inputmask("email")`, `Inputmask("numeric")`, ...), each module also exports a `register*` function (`registerEmail`, `registerNumeric`, `registerDatetime`, `registerDefinitions`, ...) that registers the aliases globally. Registering is optional.

### Framework packages

First-party wrappers are available as separate packages. They all use the core
`inputmask` package and the same framework-agnostic controller, so mask updates,
remasking, cleanup and change payloads behave consistently. All wrappers require
`inputmask` 5.1.0-beta.37 or newer.

| Framework | Package | Adapter |
| --- | --- | --- |
| React | `@inputmask/react` | `<Inputmask />` component |
| Vue 3 | `@inputmask/vue` | `v-inputmask` directive and plugin |
| Svelte | `@inputmask/svelte` | `use:inputmask` action |
| Angular | `@inputmask/angular` | `[inputmask]` directive |
| jQuery | `@inputmask/jquery` | `$.fn.inputmask` plugin |

Install the wrapper together with the core package:

```bash
npm install @inputmask/react "inputmask@^5.1.0-beta.37"     # React 18+
npm install @inputmask/vue "inputmask@^5.1.0-beta.37"       # Vue 3.3+
npm install @inputmask/svelte "inputmask@^5.1.0-beta.37"    # Svelte 4+
npm install @inputmask/angular "inputmask@^5.1.0-beta.37"   # Angular 18+
npm install @inputmask/jquery "inputmask@^5.1.0-beta.37"    # jQuery 3.7+
```

#### React

```tsx
import { Inputmask } from "@inputmask/react";

<Inputmask
  mask="+99 999 99 99"
  onChange={(event, { unmaskedValue }) => console.log(unmaskedValue)}
/>;
```

#### Vue 3

```vue
<script setup>
import { vInputmask } from "@inputmask/vue";
</script>

<template>
  <input v-inputmask="'+99 999 99 99'" v-model="phone" />
</template>
```

#### Svelte

```svelte
<script>
  import { inputmask } from "@inputmask/svelte";

  let phone = "";
</script>

<input use:inputmask={"+99 999 99 99"} bind:value={phone} />
```

#### Angular

The standalone directive implements `ControlValueAccessor`, so it works with
template-driven and reactive forms.

```ts
import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { InputmaskDirective } from "@inputmask/angular";

@Component({
  standalone: true,
  imports: [FormsModule, InputmaskDirective],
  template: `<input inputmask="+99 999 99 99" [(ngModel)]="phone" />`
})
export class PhoneComponent {
  phone = "";
}
```

Use `ReactiveFormsModule` and `[formControl]` instead of `FormsModule` and
`[(ngModel)]` for reactive forms. `[inputmaskOptions]` passes extra options
separately.

#### jQuery

```js
import $ from "jquery";
import "@inputmask/jquery";

$(document).ready(function () {
  // Phone
  $("#phone").inputmask("+99 999 99 99");

  // Phone with extra options
  $("#phone").inputmask({ mask: "+99 999 99 99", clearIncomplete: true });

  // Email (register the email extension first)
  import { registerEmail } from "inputmask/extensions/email";
  registerEmail();
  $("#email").inputmask({ alias: "email" });
});
```

Optional aliases are not registered by the core entry. Register the extensions
you use once, before mounting the app:

```ts
import { registerDatetime } from "inputmask/extensions/date";
import { registerNumeric } from "inputmask/extensions/numeric";

registerDatetime();
registerNumeric();
```

See the [framework package documentation](https://github.com/RobinHerbots/Inputmask/blob/5.x/packages/README.md)
for the full component and directive API.

### Colormask

```javascript
import "inputmask/colormask.css";
import Colormask from "inputmask/colormask";

Colormask({ mask: "999-999-9999" }).mask(selector);
```

### InputmaskElement (custom element)

```javascript
import "inputmask/inputmaskElement";

<input-mask mask="999-999-9999" />;
```

### Legacy ES6 via explicit path

```
import Inputmask from "inputmask/dist/esm/inputmask.mjs";
```

## Usage

### via Inputmask class

```javascript
var selector = document.getElementById("selector");

var im = new Inputmask("99-9999999");
im.mask(selector);

//or

Inputmask({"mask": "(999) 999-9999", ... other_options, ...}).mask(selector);
Inputmask("9-a{1,3}9{1,3}").mask(selector);
Inputmask("9", { repeat: 10 }).mask(selector);

Inputmask({ regex: "\\d*" }).mask(selector);
Inputmask({ regex: String.raw`\d*` }).mask(selector);
```

### via jquery plugin

```javascript
$(document).ready(function () {
  $(selector).inputmask("99-9999999"); //static mask
  $(selector).inputmask({ mask: "(999) 999-9999" }); //specifying options
  $(selector).inputmask("9-a{1,3}9{1,3}"); //mask with dynamic syntax
});
```

### via data-inputmask attribute

```html
<input data-inputmask="'alias': 'datetime'" />
<input data-inputmask="'mask': '9', 'repeat': 10, 'greedy' : false" />
<input data-inputmask="'mask': '99-9999999'" />
```

```javascript
$(document).ready(function () {
  $(":input").inputmask();
  or;
  Inputmask().mask(document.querySelectorAll("input"));
});
```

#### Any option can also be passed through the use of a data attribute. Use data-inputmask-<**_the name of the option_**>="value"

```html
<input id="example1" data-inputmask-clearmaskonlostfocus="false" />
<input
  id="example2"
  data-inputmask-regex="[a-za-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?"
/>
```

```javascript
$(document).ready(function () {
  $("#example1").inputmask("99-9999999");
  $("#example2").inputmask();
});
```

### via \<input-mask\> element

Use the input-mask element in your HTML code and set the options as attributes.

```html
<input-mask alias="currency"></input-mask>
```

### Allowed HTML-elements

- `<input type="text">`
- `<input type="search">`
- `<input type="tel">`
- `<input type="url">`
- `<input type="password">`
- `<div contenteditable="true">` (and all others supported by contenteditable)
- `<textarea>`
- any html-element (mask text content or set maskedvalue with jQuery.val)

The allowed input types are defined in the supportsInputType option. Also see ([input-type-ref])

### Default masking definitions

- `9` : numeric
- `a` : alphabetical
- `*` : alphanumeric

There are more definitions defined within the extensions.<br>You can find info within the js-files or by further exploring the options.

###### Note

When your new mask is acting strange and replaces some static chars with the mask, then there is a definition that uses the char as a symbol.
To solve this you need to [double escape the char](#escape-special-mask-chars).

## Masking types

### Static masks

These are the very basics of masking. The mask is defined and will not change during the input.

```javascript
$(document).ready(function () {
  $(selector).inputmask("aa-9999"); //static mask
  $(selector).inputmask({ mask: "aa-9999" }); //static mask
});
```

### Optional masks

It is possible to define some parts in the mask as optional. This is done by using [ ].

Example:

```javascript
$("#test").inputmask("(99) 9999[9]-9999");
```

This mask will allow input like `(99) 99999-9999` or `(99) 9999-9999`.

Input => 12123451234 mask => (12) 12345-1234 (trigger complete)<br>
Input => 121234-1234 mask => (12) 1234-1234 (trigger complete)<br>
Input => 1212341234 mask => (12) 12341-234\_ (trigger incomplete)

#### skipOptionalPartCharacter

As an extra, there is another configurable character which is used to skip an optional part in the mask.

```javascript
skipOptionalPartCharacter: " ";
```

Input => 121234 1234 mask => (12) 1234-1234 (trigger complete)

When `clearMaskOnLostFocus: true` is set in the options (default), the mask will clear out the optional part when it is not filled in, and this only in case the optional part is at the end of the mask.

For example, given:

```javascript
$("#test").inputmask("999[-AAA]");
```

While the field has focus and is blank, users will see the full mask `___-___`. When the required part of the mask is filled and the field loses focus, the user will see `123`. When both the required and optional parts of the mask are filled out and the field loses focus, the user will see `123-ABC`.

#### Optional masks with greedy false

When defining an optional mask together with the greedy: false option, the inputmask will show the smallest possible mask as input first.

```javascript
$(selector).inputmask({ mask: "9[-9999]", greedy: false });
```

The initial mask shown will be "**\_**" instead of "**\_**-\_\_\_\_".

### Dynamic masks

Dynamic masks can change during input. To define a dynamic part use { }.

{n} => n repeats
{n|j} => n repeats, with j jitmasking
{n,m} => from n to m repeats
{n,m|j} => from n to m repeats, with j jitmasking

Also {+} and {_} is allowed. + start from 1 and_ start from 0.

```javascript
$(document).ready(function () {
  $(selector).inputmask("aa-9{4}"); //static mask with dynamic syntax
  $(selector).inputmask("aa-9{1,4}"); //dynamic mask ~ the 9 def can be occur 1 to 4 times

  //email mask
  $(selector).inputmask({
    mask: "*{1,20}[.*{1,20}][.*{1,20}][.*{1,20}]@*{1,20}[.*{2,6}][.*{1,2}]",
    greedy: false,
    onBeforePaste: function (pastedValue, opts) {
      pastedValue = pastedValue.toLowerCase();
      return pastedValue.replace("mailto:", "");
    },
    definitions: {
      "*": {
        validator: "[0-9A-Za-z!#$%&'*+/=?^_`{|}~\-]",
        casing: "lower"
      }
    }
  });
  //decimal mask
  Inputmask("(.999){+|1},00", {
    positionCaretOnClick: "radixFocus",
    radixPoint: ",",
    _radixDance: true,
    numericInput: true,
    placeholder: "0",
    definitions: {
      0: {
        validator: "[0-9\uFF11-\uFF19]"
      }
    }
  }).mask(selector);
});
```

### Alternator masks

The alternator syntax is like an **OR** statement. The mask can be one of the 3 choices specified in the alternator.

To define an alternator use the |.
ex: "a|9" => a or 9
"(aaa)|(999)" => aaa or 999
"(aaa|999|9AA)" => aaa or 999 or 9AA  
"aaaa|9999" => aaa a or 9 999

**Also make sure to read about the [keepStatic](#keepstatic) option.**

```javascript
$("selector").inputmask("(99.9)|(X)", {
  definitions: {
    X: {
      validator: "[xX]",
      casing: "upper"
    }
  }
});
```

or

```javascript
$("selector").inputmask({
  mask: ["99.9", "X"],
  definitions: {
    X: {
      validator: "[xX]",
      casing: "upper"
    }
  }
});
```

### Preprocessing masks

You can define the mask as a function that can allow you to preprocess the resulting mask. Example sorting for multiple masks or retrieving mask definitions dynamically through ajax. The preprocessing fn should return a valid mask definition.

```javascript
$(selector).inputmask({
  mask: function () {
    /* do stuff */ return ["[1-]AAA-999", "[1-]999-AAA"];
  }
});
```

### JIT Masking

Just in time masking. With the jitMasking option, you can enable jit masking. The mask will only be visible for the user-entered characters.
Default: false

Value can be true or a threshold number or false.

```javascript
Inputmask("datetime", { jitMasking: true }).mask(selector);
```

## Define custom definitions

You can define your own definitions to use in your mask.<br>Start by choosing a masksymbol.

### validator(chrs, maskset, pos, strict, opts)

Next, define your validator. The validator can be a regular expression or a function.

The return value of a validator can be true, false, or a command object.

#### Options of the command object

- pos : position to insert
- c : character to insert
- caret : position of the caret
- remove : position(s) to remove
  - pos or [pos1, pos2]

- insert : position(s) to add :
  - { pos : position to insert, c : character to insert, fromIsValid : true/false, strict : true/false }
  - [{ pos : position to insert, c : character to insert, fromIsValid : true/false, strict : true/false }, { ...}, ... ]

  fromIsValid & strict defaults to true.

- refreshFromBuffer :
  - true => refresh validPositions from the complete buffer
  - { start: , end: } => refresh from start to end
- rewritePosition: rewrite the maskPos within the isvalid function  
  See [preValidation option](#prevalidation)

### definitionSymbol

When you insert or delete characters, they are only shifted when the definition type is the same. This behavior can be overridden by giving a definitionSymbol. (see example x, y, z, which can be used for IP-address masking, the validation is different, but it is allowed to shift the characters between the definitions)

```javascript
Inputmask.extendDefinitions({
  f: {
    //masksymbol
    validator: "[0-9\(\)\.\+/ ]"
  },
  g: {
    validator: function (chrs, buffer, pos, strict, opts) {
      //do some logic and return true, false, or { "pos": new position, "c": character to place }
    }
  },
  j: {
    //basic year
    validator: "(19|20)\\d{2}"
  },
  x: {
    validator: "[0-2]",
    definitionSymbol: "i" //this allows shifting values from other definitions, with the same masksymbol or definitionSymbol
  },
  y: {
    validator: function (chrs, buffer, pos, strict, opts) {
      var valExp2 = new RegExp("2[0-5]|[01][0-9]");
      return valExp2.test(buffer[pos - 1] + chrs);
    },
    definitionSymbol: "i"
  },
  z: {
    validator: function (chrs, buffer, pos, strict, opts) {
      var valExp3 = new RegExp("25[0-5]|2[0-4][0-9]|[01][0-9][0-9]");
      return valExp3.test(buffer[pos - 2] + buffer[pos - 1] + chrs);
    },
    definitionSymbol: "i"
  }
});
```

### placeholder

Specify a placeholder for a definition. This can also be a function.

### displayChar

Specify a character that is shown in the masked element instead of the entered character. The entered (native) value is still stored and can be retrieved via `unmaskedvalue()` or the `autoUnmask` option.

For example, hide all but the last 4 digits of a US social security number (see [#2402](https://github.com/RobinHerbots/Inputmask/issues/2402)):

```javascript
$("#ssn").inputmask({
  mask: "999-99-9999",
  definitions: {
    "9": {
      validator: "\\d",
      displayChar: "*" // hide the entered digits
    }
  },
  autoUnmask: true
});
```

Entering `123-45-6789` shows `***-**-6789` in the field, while `$(selector).val()` (and `unmaskedvalue()`) returns `123-45-6789`.  
The `displayChar` must be a single character. The native value is preserved when a masked value is re-read (e.g. on form reset or paste).

### optional

Mark the definition as optional

### static

Mark the definition as static

### casing (definition option)

Specify casing options.  
The options are the same as the [Casing option](#casing)

### generated

Mark the definition as generated

## set defaults

The defaults can be set as below.

```javascript
Inputmask.extendDefaults({
  'autoUnmask': true
});
Inputmask.extendDefinitions({
  'A': {
    validator: "[A-Za-z\u0410-\u044F\u0401\u0451\u00C0-\u00FF\u00B5]",
    casing: "upper" //auto uppercasing
  },
  '+': {
    validator: "[0-9A-Za-z\u0410-\u044F\u0401\u0451\u00C0-\u00FF\u00B5]",
    casing: "upper"
  }
});
Inputmask.extendAliases({
  'numeric': {
    mask: "r",
    greedy: false,
    ...
  }
});
```

But if the property is defined within an alias you need to set it for the alias definition.
This is also for default plugin options. If the alias definitions extend on default options, you can only override it at alias level.

```javascript
Inputmask.extendAliases({
  numeric: {
    autoUnmask: true,
    allowPlus: false,
    allowMinus: false
  }
});
```

However, the preferred way to alter properties for an alias is by creating a new alias that inherits from the default alias definition.

```javascript
Inputmask.extendAliases({
  myNum: {
    alias: "numeric",
    placeholder: "",
    allowPlus: false,
    allowMinus: false
  }
});
```

Once defined, you can call the alias by:

```javascript
Inputmask("myNum").mask(selector);
```

All callbacks are implemented as options. This means that you can set general implementations for the callbacks by setting a default.

```javascript
Inputmask.extendDefaults({
  onKeyValidation: function (key, result) {
    if (!result) {
      alert("Your input is not valid");
    }
  }
});
```

## Methods

### mask(elems)

Create a mask for the input.

```javascript
$(selector).inputmask({ mask: "99-999-99" });
```

or

```javascript
Inputmask({ mask: "99-999-99" }).mask(document.querySelectorAll(selector));
```

or

```javascript
Inputmask("99-999-99").mask(document.querySelectorAll(selector));
```

or

```javascript
var im = new Inputmask("99-999-99");
im.mask(document.querySelectorAll(selector));
```

or

```javascript
Inputmask("99-999-99").mask(selector);
```

### unmaskedvalue

Get the `unmaskedvalue`

```javascript
$(selector).inputmask("unmaskedvalue");
```

or

```javascript
var input = document.getElementById(selector);
if (input.inputmask) input.inputmask.unmaskedvalue();
```

#### Value unmasking

Unmask a given value against the mask.

```javascript
var unformattedMask = Inputmask.unmask("123-45678-90", {
  mask: "999-99999-99"
}); //1234567890
var unformattedDate = Inputmask.unmask("23/03/1973", {
  alias: "datetime",
  inputFormat: "dd/MM/yyyy",
  outputFormat: "ddMMyyyy"
}); //23031973
```

### remove

Remove the `inputmask`.

```javascript
$(selector).inputmask("remove");
```

or

```javascript
var input = document.getElementById(selector);
if (input.inputmask) input.inputmask.remove();
```

or

```javascript
Inputmask.remove(document.getElementById(selector));
```

### getemptymask

return the default (empty) mask value

```javascript
$(document).ready(function () {
  $("#test").inputmask("999-AAA");
  var initialValue = $("#test").inputmask("getemptymask"); // initialValue  => "___-___"
});
```

### hasMaskedValue

Check whether the returned value is masked or not; currently only works reliably when using jquery.val fn to retrieve the value

```javascript
$(document).ready(function () {
  function validateMaskedValue(val) {}
  function validateValue(val) {}

  var val = $("#test").val();
  if ($("#test").inputmask("hasMaskedValue")) validateMaskedValue(val);
  else validateValue(val);
});
```

### isComplete

Verify whether the current value is complete or not.

```javascript
$(document).ready(function () {
  if ($(selector).inputmask("isComplete")) {
    //do something
  }
});
```

### getmetadata

The metadata of the actual mask provided in the mask definitions can be obtained by calling getmetadata. If only a mask is provided the mask definition will be returned by the getmetadata.

```javascript
$(selector).inputmask("getmetadata");
```

### setvalue

The setvalue functionality is to set a value to the inputmask like you would do with jQuery.val,
BUT it will trigger the internal event used by the inputmask always, whatever the case.
This is particular usefull when cloning an inputmask with jQuery.clone. Cloning an inputmask is not a fully functional clone.
On the first event (mouseenter, focus, ...) the inputmask can detect if it were cloned and can reactivate the masking. However when setting the value with jQuery.val there is none of the events triggered in that case. The setvalue functionality does this for you.

```
$(selector).inputmask("setvalue", value);

var selector = document.getElementById("selector");
selector.inputmask.setValue(value);

Inputmask.setValue(selector, value);
```

### option(options, noremask)

Get or set an option on an existing inputmask.
The option method is intented for adding extra options like callbacks, etc at a later time to the mask.

When extra options are set the mask is automatically reapplied, unless you pas true for the noremask argument.

Set an option

```javascript
document.querySelector("#CellPhone").inputmask.option({
  onBeforePaste: function (pastedValue, opts) {
    return phoneNumOnPaste(pastedValue, opts);
  }
});
```

```javascript
$("#CellPhone").inputmask("option", {
  onBeforePaste: function (pastedValue, opts) {
    return phoneNumOnPaste(pastedValue, opts);
  }
});
```

### format

Instead of masking an input element, it is also possible to use the inputmask for formatting given values. Think of formatting values to show in jqGrid or on other elements then inputs.

```javascript
var formattedDate = Inputmask.format("2331973", {
  alias: "datetime",
  inputFormat: "dd/MM/yyyy"
});
```

### isValid

Validate a given value against the mask.

```javascript
var isValid = Inputmask.isValid("23/03/1973", {
  alias: "datetime",
  inputFormat: "dd/MM/yyyy"
});
```

### Headless Interactive Session

Inputmask can run in-memory without a DOM element for use in Node.js, React controlled inputs, React Native, SSR, terminal CLI prompts, or test suites.

An interactive session is created using `Inputmask(options)` (or `new Inputmask(options)`); the mask state initializes lazily on the first session call:

```javascript
import Inputmask from "inputmask";

const session = Inputmask({ mask: "99/99/9999" });
```

#### Interactive Methods

##### `session.input(chars)`

Types characters at the current caret position, advancing across static mask tokens and placeholders.

```javascript
session.input("12");
session.getValue(); // "12/__/____"
session.caret;      // { begin: 3, end: 3 }
```

##### `session.delete(direction)` / `session.backspace()`

Deletes a character backward (`"backspace"`) or forward (`"delete"`) from the current caret, handling separators and re-padding placeholders.

```javascript
session.backspace();
session.getValue(); // "1_/__/____"
```

##### `session.paste(text)`

Pastes text starting at the current cursor/selection.

```javascript
session.paste("231973");
session.getValue(); // "12/31/973_"
```

##### `session.setValue(value, caretPos)`

Sets a value headlessly and computes mask state, optionally placing the caret.

```javascript
session.setValue("23031973");
session.getValue(); // "23/03/1973"
```

##### `session.getValue()` / `session.value`

Returns the current masked display string.

##### `session.unmaskedvalue()` / `session.unmaskedValue`

Returns the raw unmasked string.

##### `session.getSelection()` / `session.caret`

Returns `{ begin: number, end: number }`.

##### `session.setSelection(begin, end)`

Sets the in-memory cursor or selection range.

##### `session.isComplete()`

Returns boolean indicating whether the mask pattern is completely filled.

#### Controlled inputs (React, etc.)

There is no separate reconcile method: push the raw text with `setValue`, mirror the view's selection with `setSelection`, and read the state back with the getters. The element itself gets no inputmask binding, so React stays the only writer:

```jsx
import Inputmask from "inputmask";
import { useLayoutEffect, useMemo, useRef } from "react";

function MaskedInput({ mask, value, onChange }) {
  // one session per mask; the mask set is parsed lazily on first use
  const session = useMemo(() => Inputmask({ mask }), [mask]);
  const inputRef = useRef(null);
  const syncCaret = useRef(false);

  const handleChange = (e) => {
    // re-derive the state from the view's text
    session.setValue(e.target.value);
    // setValue re-parses the value and resets the caret, so restore the view's selection after it
    session.setSelection(e.target.selectionStart, e.target.selectionEnd);
    syncCaret.current = true;
    onChange(session.getValue(), {
      unmasked: session.unmaskedvalue(), // .unmaskedvalue() / .unmaskedValue
      caret: session.getSelection(), // .getSelection() / .caret
      complete: session.isComplete() // .isComplete()
    });
  };

  // seed external values (initial value, programmatic set, form reset) into the session
  useLayoutEffect(() => {
    if (
      value == null ||
      value === session.getValue() ||
      value === session.unmaskedvalue()
    )
      return;
    session.setValue(value);
    syncCaret.current = true;
  }, [session, value]);

  // the session's caret is in memory only: put it back in the element after React commits
  useLayoutEffect(() => {
    if (!syncCaret.current || !inputRef.current) return;
    syncCaret.current = false;
    const { begin, end } = session.getSelection();
    inputRef.current.setSelectionRange(begin, end);
  });

  return <input ref={inputRef} value={value} onChange={handleChange} />;
}
```

## Options

### placeholder

Change the mask placeholder.
Default: "\_"

Instead of "\_", you can change the unfilled characters mask as you like, simply by adding the `placeholder` option.<br>
For example, `placeholder: " "` will change the default autofill with empty values

```javascript
$(document).ready(function () {
  $("#date").inputmask("99/99/9999", { placeholder: "*" });
});
```

or a multi-char placeholder. A multi-char placeholder is mapped onto the mask
tokens by index, so it only lines up for a mask without groups or quantifiers:

```javascript
$(document).ready(function () {
  $("#date").inputmask("99/99/9999", { placeholder: "dd/MM/yyyy" });
});
```

For anything else, pass a placeholder map with one entry per mask position. A map
is looked up per position, so a missing entry falls back to the placeholder of
the definition:

```javascript
$(document).ready(function () {
  $("#date").inputmask("(999) 999-9999", {
    placeholder: { 0: "(", 1: "a", 2: "b", 3: "c", 4: ")", 5: "d", 6: "e", 7: "f" }
  });
});
```

### optionalmarker

Definition of the symbols used to indicate an optional part in the mask.

```javascript
optionalmarker: { start: "[", end: "]" }
```

### quantifiermarker

Definition of the symbols used to indicate a quantifier in the mask.

```javascript
quantifiermarker: { start: "{", end: "}" }
```

### groupmarker

Definition of the symbols used to indicate a group in the mask.

```javascript
groupmarker: { start: "(", end: ")" }
```

### alternatormarker

Definition of the symbols used to indicate an alternator part in the mask.

```javascript
alternatormarker: "|";
```

### escapeChar

Definition of the symbols used to escape a part in the mask.

```javascript
escapeChar: "\\";
```

See [escape special mask chars](#escape-special-mask-chars)

### mask

The mask to use.

```
Inputmask({ mask: "9{*}"}).mask(selector);
```

### regex

Use a regular expression as a mask

```
Inputmask({ regex: "[0-9]*" }).mask(selector);
```

When using shorthands be aware that you need to double escape or use String.raw with a string literal.

```
Inputmask({ regex: "\\d*" }).mask(selector);
~
Inputmask({ regex: String.raw`\d*` }).mask(selector);
```

### oncomplete

Execute a function when the mask is completed

```javascript
$(document).ready(function () {
  $("#date").inputmask("99/99/9999", {
    oncomplete: function () {
      alert("inputmask complete");
    }
  });
});
```

### onincomplete

Execute a function when the mask is incomplete. Executes on blur.

```javascript
$(document).ready(function () {
  $("#date").inputmask("99/99/9999", {
    onincomplete: function () {
      alert("inputmask incomplete");
    }
  });
});
```

### oncleared

Execute a function when the mask is cleared.

```javascript
$(document).ready(function () {
  $("#date").inputmask("99/99/9999", {
    oncleared: function () {
      alert("inputmask cleared");
    }
  });
});
```

### repeat

Mask repeat function. Repeat the mask definition x-times.

```javascript
$(document).ready(function () {
  $("#number").inputmask({ mask: "9", repeat: 10 }); // ~ mask "9999999999"
});
```

### greedy

Default: false
Toggle to allocate as much possible or the opposite. Non-greedy repeat function.

```javascript
$(document).ready(function () {
  $("#number").inputmask({ mask: "9", repeat: 10, greedy: false }); // ~ mask "9" or mask "99" or ... mask "9999999999"
});
```

With the non-greedy option set to false, you can specify \* as repeat. This makes an endless repeat.

### autoUnmask

Automatically unmask the value when retrieved.<br>Default: false.

**When setting this option to true the plugin also expects the initial value from the server to be unmasked.**

### removeMaskOnSubmit

Remove the mask before submitting the form.<br>Default: false

### clearMaskOnLostFocus

Remove the empty mask on blur or when not empty remove the optional trailing part Default: true

```javascript
$(document).ready(function () {
  $("#ssn").inputmask("999-99-9999", {
    placeholder: " ",
    clearMaskOnLostFocus: true
  }); //default
});
```

### insertMode

Toggle to insert or overwrite input.<br>Default: true.<br>This option can be altered by pressing the Insert key.

#### insertModeVisual

Show selected caret when insertmode = false.

### clearIncomplete

Clear the incomplete input on blur

```javascript
$(document).ready(function () {
  $("#date").inputmask("99/99/9999", { clearIncomplete: true });
});
```

### aliases

Definitions of aliases.

With an alias, you can define a complex mask definition and call it by using an alias name. So this is mainly to simplify the use of your masks. Some aliases found in the extensions are email, currency, decimal, integer, date, DateTime, dd/MM/yyyy, etc.

First, you have to create an alias definition. The alias definition can contain options for the mask, custom definitions, the mask to use, etc.

When you pass in an alias, the alias is first resolved and then the other options are applied. So you can call an alias and pass another mask to be applied over the alias. This also means that you can write aliases that "inherit" from another alias.

Some examples can be found in lib/extensions/*.js

use:

```javascript
$("#date").inputmask("datetime");
```

or

```javascript
$("#date").inputmask({ alias: "datetime" });
```

You can also call an alias and extend it with some more options

```javascript
$("#date").inputmask("datetime", { clearIncomplete: true });
```

or

```javascript
$("#date").inputmask({ alias: "datetime", clearIncomplete: true });
```

### alias

The alias to use.

```javascript
$("#date").inputmask({ alias: "email" });
```

### onKeyDown

Callback to implement autocomplete on certain keys for example

Function arguments: event, buffer, caretPos, opts<br>Function return:

### onBeforeMask

Executes before masking the initial value to allow preprocessing of the initial value.

Function arguments: initialValue, opts<br>Function return: processedValue

```javascript
$(selector).inputmask({
  alias: "phonebe",
  onBeforeMask: function (value, opts) {
    var processedValue = value.replace(/^0/g, "");
    if (
      processedValue.indexOf("32") > 1 ||
      processedValue.indexOf("32") == -1
    ) {
      processedValue = "32" + processedValue;
    }

    return processedValue;
  }
});
```

### onBeforePaste

This callback allows for preprocessing the pasted value before actually handling the value for masking. This can be useful for stripping away some characters before processing.

Function arguments: pastedValue, opts<br>Function return: processedValue

```javascript
$(selector).inputmask({
  mask: "9999 9999 9999 9999",
  placeholder: " ",
  showMaskOnHover: false,
  showMaskOnFocus: false,
  onBeforePaste: function (pastedValue, opts) {
    var processedValue = pastedValue;

    //do something with it

    return processedValue;
  }
});
```

You can also disable pasting a value by returning false in the onBeforePaste call.

For fixed-length numeric masks with a static international prefix such as
`+32 9 (999)99 99`, a complete pasted number starting with `0032` is also
recognized as starting with `+32`. Shorter local numbers, variable-length
masks, and numbers with a different country code are left unchanged.

Default: Calls the onBeforeMask

### onBeforeWrite

Executes before writing to the masked element

Use this to do some extra processing of the input. This can be useful when implementing an alias, ex. decimal alias, autofill the digits when leaving the inputfield.

Function arguments: event, buffer, caretPos, opts<br>Function return: command object (see [Define custom definitions](#define-custom-definitions))

### onUnMask

Executes after unmasking to allow post-processing of the unmaskedvalue.

Function arguments: maskedValue, unmaskedValue<br>Function return: processedValue

```javascript
$(document).ready(function () {
  $("#number").inputmask("decimal", {
    onUnMask: function (maskedValue, unmaskedValue) {
      //do something with the value
      return unmaskedValue;
    }
  });
});
```

### showMaskOnFocus

Shows the mask when the input gets focus. (default = true)

```javascript
$(document).ready(function () {
  $("#ssn").inputmask("999-99-9999", { showMaskOnFocus: true }); //default
});
```

To make sure no mask is visible on focus also set the showMaskOnHover to false. Otherwise hovering with the mouse will set the mask and will stay on focus.

### showMaskOnHover

Shows the mask when hovering the mouse. (default = true)

```javascript
$(document).ready(function () {
  $("#ssn").inputmask("999-99-9999", { showMaskOnHover: true }); //default
});
```

### onKeyValidation

Callback function is executed on every keyvalidation with the key, result as the parameter.

```javascript
$(document).ready(function () {
  $("#ssn").inputmask("999-99-9999", {
    onKeyValidation: function (key, result) {
      console.log(key + " - " + result);
    }
  });
});
```

### skipOptionalPartCharacter

### numericInput

Numeric input direction. Keeps the caret at the end.

```javascript
$(document).ready(function () {
  $(selector).inputmask("€ 999.999.999,99", { numericInput: true }); //123456  =>  € ___.__1.234,56
});
```

### rightAlign

Align the input to the right

By setting the rightAlign you can specify to right-align an inputmask. This is only applied in combination op the numericInput option or the dir-attribute. The default is true.

```javascript
$(document).ready(function () {
  $(selector).inputmask("decimal", { rightAlign: false }); //disables the right alignment of the decimal input
});
```

### undoOnEscape

Make escape behave like undo. (ctrl-Z)<br>Pressing escape reverts the value to the value before focus.<br>Default: true

### radixPoint (numerics)

Define the radixpoint (decimal separator)<br>Default: ""

### groupSeparator (numerics)

Define the groupseparator<br>Default: ""

### keepStatic

Default: null (~false) Use in combination with the alternator syntax Try to keep the mask static while typing. Decisions to alter the mask will be postponed if possible.

ex. $(selector).inputmask({ mask: ["+55-99-9999-9999", "+55-99-99999-9999", ], keepStatic: true });

typing 1212345123 => should result in +55-12-1234-5123 type extra 4 => switch to +55-12-12345-1234

**When the option is not set, it will default to false.**  
**Except:**

- for multiple masks it will default to true
- when the first alternation is shorter then the next it will also default to true.
  - ex: (9|999), (99)|(aaaa)

### positionCaretOnTab

When enabled the caret position is set after the latest valid position on TAB Default: true

### tabThrough

Allows for tabbing through the different parts of the masked field.<br>Default: false

### definitions

Pass custom definitions directly in the options.

```
 Inputmask({
   mask: "V{13}9{4}",
   definitions: {
    "V": {
     validator: "[A-HJ-NPR-Za-hj-npr-z\\d]",
     casing: "upper"
    }
   },
   clearIncomplete: true,
   autoUnmask: true
  }).mask(selector);
```

### isComplete

With this call-in (hook) you can override the default implementation of the isComplete function.<br>Args => buffer, opts Return => true|false

```javascript
$(selector).inputmask({
  regex: "[0-9]*",
  isComplete: function (buffer, opts) {
    return new RegExp(opts.regex).test(buffer.join(""));
  }
});
```

### postValidation

Hook to postValidate the result from isValid. Usefull for validating the entry as a whole. Args => buffer, pos, c, currentResult, opts, maskset, strict, fromCheckval, fromAlternate<br>Return => true|false|command object

### preValidation

Hook to preValidate the input. Useful for validating regardless of the definition. Args => buffer, pos, char, isSelection, opts, maskset, caretPos, strict => return true/false/command object
When returning true, the normal validation kicks in, otherwise, it is skipped.

When returning a command object the actions are executed and further validation is stopped.  
If you want to continue further validation, you need to add the rewritePosition action.

### staticDefinitionSymbol

The staticDefinitionSymbol option is used to indicate that the static entries in the mask can match a certain definition. Especially useful with alternators so that the static element in the mask can match another alternation.

In the example below, we mark the spaces as a possible match for the "i" definition. By doing so the mask can alternate to the second mask even when we typed already "12 3".

```javascript
Inputmask("(99 99 999999)|(i{+})", {
  definitions: {
    i: {
      validator: ".",
      definitionSymbol: "*"
    }
  },
  staticDefinitionSymbol: "*"
}).mask(selector);
```

### nullable

Return nothing when the user hasn't entered anything.
Default: true

### noValuePatching

Disable value property patching
Default: false

### positionCaretOnClick

Positioning of the caret on click.

Options:

- none
- lvp (based on the last valid position (default)
- radixFocus (position caret to radixpoint on initial click)
- select (select the whole input)
- ignore (ignore the click and continue the mask)

Default: "lvp"

### casing

Apply casing at the mask-level.
Options: null, "upper", "lower" or "title" or "follow"
or callback args => elem, test, pos, validPositions return charValue

```
casing: function(elem, test, pos, validPositions) {
 do some processing || upper/lower input property in the validPositions
 return elem; //upper/lower element
}
```

Casing "follow" is more used to allow case insensitive input in regex definitions. When casing is set to "follow", the input will follow the casing of the mask definition. So when you have a mask like "AAA-999" and you type "abc-123" it will be transformed to "ABC-123". But when you have a mask like "aaa-999" and you type "ABC-123" it will be transformed to "abc-123".

Default: null

### inputmode

Default: "text"  
The inputmode hints at the type of data that might be entered by the user while editing the element or its contents.

<https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode>

### importDataAttributes

Specify to use the data-inputmask attributes or to ignore them.

If you don't use data attributes you can disable the import by specifying importDataAttributes: false.

Default: true

### shiftPositions

Alter the behavior of the char shifting on entry or deletion.

In some cases shifting the mask entries or deletion should be more restrictive.  
Ex. date masks. Shifting month to day makes no sense

Default: true

true = shift on the "def" match
false = shift on the "nativeDef" match

### usePrototypeDefinitions

Use the default defined definitions from the prototype.

Default: true

### validateOnly

Validate the input against a `regex` mask without running the position-based
masking engine, for free-form fields (such as a `<textarea>`) that act as a
simple input filter on long content (see #2567). Characters that do not match
the mask are filtered out; caret handling, `isValid`, `isComplete`,
`unmaskedvalue` and the usual events keep working.

Only masks consisting of a single character class with an unlimited `*`
quantifier are supported, for example `regex: "[^<|>]*"`. The same test applies
at every position for such masks, which is what makes the shortcut possible.
For any other mask the option is ignored (a warning is logged) and the
standard validation is used instead. This includes `+` and bounded quantifiers
(`{0,8}`), alternations (`(a|b)*`) and multi-character patterns, because their
definition differs per position.

```javascript
Inputmask({ regex: "[^<|>]*", validateOnly: true }).mask(textarea);
```

Default: false

### validationEventTimeOut

Time to show html5 validation error on form submit.

Default: 3000

### substitutes

Define character substitutes.

```
substitutes: {
  ",": "."
}
```

Default: {}

### outputMask

Define the mask to use for the output.

```javascript
$(selector).inputmask({ mask: "99-999-99", outputMask: "(99) 99999" });
```

Input => 1212345 mask => 12-123-45 outputMask => (12) 12345

## General

### set a value and apply the mask

this can be done with the traditional jquery.val function (all browsers) or JavaScript value property for browsers which implement lookupGetter or getOwnPropertyDescriptor

```javascript
$(document).ready(function () {
  $("#number").val(12345);

  var number = document.getElementById("number");
  number.value = 12345;
});
```

with the autoUnmaskoption you can change the return of $.fn.val (or value property) to unmaskedvalue or the maskedvalue

```javascript
$(document).ready(function () {
  $("#<%= tbDate.ClientID%>").inputmask({
    mask: "99/99/9999",
    autoUnmask: true
  }); //  value: 23/03/1973
  alert($("#<%= tbDate.ClientID%>").val()); // shows 23031973     (autoUnmask: true)

  var tbDate = document.getElementById("<%= tbDate.ClientID%>");
  alert(tbDate.value); // shows 23031973     (autoUnmask: true)
});
```

### escape special mask chars

If you want a mask element to appear as a static element you can escape them by \\

```javascript
$(document).ready(function () {
  $("#months").inputmask("m \\months");
});
```

Extra example see <https://github.com/RobinHerbots/Inputmask/issues/2251>

### auto-casing inputmask

You can define within a definition to automatically apply some casing on the entry in input by giving the casing.<br>Casing can be null, "upper", "lower" or "title".

```javascript
Inputmask.extendDefinitions({
  A: {
    validator: "[A-Za-z]",
    casing: "upper" //auto uppercasing
  },
  "+": {
    validator: "[A-Za-z\u0410-\u044F\u0401\u04510-9]",
    casing: "upper"
  }
});
```

Include jquery.inputmask.extensions.js for using the A and # definitions. With the modern ES Module build, merge them in via the `definitions()` factory instead:

```javascript
import Inputmask from "inputmask";
import { definitions } from "inputmask/extensions/definitions";

Inputmask({ mask: "999-AAA", definitions: definitions() }).mask(selector);
```

```javascript
$(document).ready(function () {
  $("#test").inputmask("999-AAA"); //   => 123abc ===> 123-ABC
});
```

## Supported markup options

### RTL attribute

```html
<input id="test" dir="rtl" />
```

### readonly attribute

```html
<input id="test" readonly="readonly" />
```

### disabled attribute

```html
<input id="test" disabled="disabled" />
```

### maxlength attribute

```html
<input id="test" maxlength="4" />
```

### data-inputmask attribute

You can also apply an inputmask by using the data-inputmask attribute. In the attribute, you specify the options wanted for the inputmask. This gets parsed with $.parseJSON (for the moment), so be sure to use a well-formed JSON-string without the {}.

```html
<input data-inputmask="'alias': 'datetime'" />
<input data-inputmask="'mask': '9', 'repeat': 10, 'greedy' : false" />
```

```javascript
$(document).ready(function () {
  $(":input").inputmask();
});
```

### data-inputmask-<option\> attribute

All options can also be passed through data-attributes.

```html
<input
  data-inputmask-mask="9"
  data-inputmask-repeat="10"
  data-inputmask-greedy="false"
/>
```

```javascript
$(document).ready(function () {
  $(":input").inputmask();
});
```

## jQuery.clone

When cloning a inputmask, the inputmask reactivates on the first event (mouseenter, focus, ...) that happens to the input. If you want to set a value on the cloned inputmask and you want to directly reactivate the masking you have to use $(input).inputmask("setvalue", value)

Be sure to pass true in the jQuery.clone fn to clone with data and events and use jQuery as dependencyLib
(<https://api.jquery.com/clone/>)

[input-type-ref]: https://html.spec.whatwg.org/multipage/forms.html#do-not-apply
