# numeric extensions

## Setup

With the modern ES Module build, import the numeric module and use its factories to build the mask options. No alias registration is needed:

```javascript
import Inputmask from "inputmask";
import {
  numeric,
  currency,
  decimal,
  integer,
  percentage,
  indianns
} from "inputmask/extensions/numeric";

Inputmask(numeric()).mask(selector);
Inputmask(currency({ prefix: "$ " })).mask(selector);
Inputmask(decimal({ radixPoint: ",", digits: 2 })).mask(selector);
Inputmask(integer()).mask(selector);
Inputmask(percentage({ suffix: " %" })).mask(selector);
Inputmask(indianns()).mask(selector);
```

The classic string aliases (`Inputmask("numeric")`, ...) require the global registration build instead.

## Aliases

- ### numeric

- ### currency

- ### decimal

- ### integer

- ### percentage

- ### indianns

The defaults are those defined in the base numeric alias.
The currency alias and others are derived from the numeric alias and can have other defaults.
Have a look in the numeric.js for more details about which defaults are used. (At the end of the file)

## Options

### digits

Number of fractionalDigits
Default: "\*"

The value can be a number, \*, or a quantifier syntax like 2,4
When the quantifier syntax is used, the digitsOptional option is ignored

Setting the numericInput option will make the digits a fixed length.  
Ex: passing digits: 2,4 will make the digits set to 2.

### digitsOptional

Specify wheter the digits are optional.
Default: true

### enforceDigitsOnBlur

Enforces the decimal part when leaving the input field.
Default: false

### radixPoint

default: "."

### positionCaretOnClick

Default: "radixFocus"

### groupSeparator

Default: ""

### allowMinus

Allow to enter -.  
Default: true

### enforceNegative

Force entered values to be negative. When `true`, a non-zero value becomes negative (`50` becomes `-50`), an existing negative value stays negative, and typing `-` does not toggle it back to positive. `0` remains `0`.

When `enforceNegative` is enabled, positive `min`/`max` values are ignored.

Default: false

### negationSymbol

Define your negationSymbol.  
Default: {  
 front: "-", //"("  
 back: "" //")"  
}

### prefix

Define a prefix.  
Default: ""

### suffix

Define a suffix.  
Default: ""

### min

Minimum value  
Default: undefined

### max

Maximum value  
Default: undefined

### setMinMaxOnOverflow

Set the boundary the value crossed when it goes out of range: `max` when the value goes over it, `min` when it goes under. The boundary is put in the field right away, both for an overflowing keystroke and for a sign removal (Backspace, Delete or cut on the `-` of a negative value) - a deletion can only cross `max`.

With `false` an overflowing keystroke is refused, while a sign removal goes through and the value is clamped when the field loses focus.

Renamed from `SetMaxOnOverflow`, which set `min` as well since 5.x.

Default: false

### step

Define the step the ctrl-up & ctrl-down must take.  
Default: 1

### inputType

Specify that values which are set are in textform (radix point is same as in the options) or in numberform (radixpoint = .)

Default: "text"

text: radixpoint should be the same as in the options  
number: radixpoint should be a . as the default for a number in js

### unmaskAsNumber

Make unmasking returning a number instead of a string.  
Default: false

Be warned that using the unmaskAsNumber option together with jQuery.serialize will fail as serialize expects a string. (See issue [#1288])

[#1288]: https://github.com/RobinHerbots/jquery.inputmask/issues/1288

### roundingFN

Set the fn for rounding the values when set.  
Default: Math.round

Other examples:

- Math.floor
- fn(x) { /_do your own rounding logic_/ return x; }

### inputmode

Default: "decimal"

### shortcuts

Default: {k: "1000", m: "1000000"}

Define shortcuts.
This will allow typing 1k => 1000, 2m => 2000000

To disable just pass shortcuts: null as option

### stripLeadingZeroes

Default: true

Strip leading zeroes.

### substituteRadixPoint

Default: true

Substitude the radixpoint to allow , for . and vice versa.

### Setting initial values

When initializing the mask with a value, you need to take some rules into account.
Depending of the option inputType the value will be interpreted as text or as a number.

When inputType is text, the symbol of the radixPoint must be correct. When using number the . (dot) is used as radixpoint.

Setting a number will always work when using vanilla javascript setters.

Example with komma (,) as radixpoint

```
/html
<input name="npt" value="123456,789"/>

//js
Inputmask("decimal", {
    radixPoint: ',',
    inputtype: "text"
}).mask("input");

$("input").val("123456,789");
$("input").val(123456.789); //this doesn't work because jQuery converts the number to a string
before passing it along to the Inputmask.

document.getElementsByName("npt")[0].value = "123456,789";
document.getElementsByName("npt")[0].value = 123456.789; //type number

```
