# datetime extensions

Date and Time masks.

## Setup

With the modern ES Module build, import the date module and use its factory to build the mask options. No alias registration is needed:

```javascript
import Inputmask from "inputmask";
import { datetime } from "inputmask/extensions/date";

Inputmask(datetime({ inputFormat: "dd/MM/yyyy" })).mask(selector);
Inputmask(datetime({ inputFormat: "dd.MM.yyyy HH:mm:ss" })).mask(selector);
```

The classic string alias (`Inputmask("datetime")`, ...) requires the global registration build instead.

## Aliases

- ### datetime

## Options

### inputFormat

Format used to input the date

ex:

- dd/MM/yyyy  
- MM/dd/yyyy  
- dd.MM.yyyy HH:mm:ss  

### Supported symbols

- d  
Day of the month as digits; no leading zero for single-digit days.
- dd  
Day of the month as digits; leading zero for single-digit days.
- ddd  
Day of the week as a three-letter abbreviation.
- dddd  
Day of the week as its full name.
- M  
Month as digits; no leading zero for single-digit months.
- MM  
Month as digits; leading zero for single-digit months.
- MMM  
Month as a three-letter abbreviation.
- MMMM  
Month as its full name.
- yy  
Year as last two digits; leading zero for years less than 10.
- yyyy  
Year as 4 digits.
- h  
Hours; no leading zero for single-digit hours (12-hour clock).
- hh  
Hours; leading zero for single-digit hours (12-hour clock).
- hx  
Hours; no limit; x = number of digits ~ use as h2, h3, ...
-H  
Hours; no leading zero for single-digit hours (24-hour clock).
- HH  
Hours; leading zero for single-digit hours (24-hour clock).
- Hx  
Hours; no limit; x = number of digits ~ use as H2, H3, ...
- m  
Minutes; no leading zero for single-digit minutes.
- mm  
Minutes; leading zero for single-digit minutes.
- s  
Seconds; no leading zero for single-digit seconds.
- ss  
Seconds; leading zero for single-digit seconds.
- l  
Milliseconds. 3 digits.
- L  
Milliseconds. 2 digits.
- t  
Lowercase, single-character time marker string: a or p.
- tt  
Two-character time marker string: am or pm.
- T  
Single-character time marker string: A or P.
- TT  
Two-character time marker string: AM or PM.
- Z  
US timezone abbreviation, e.g. EST or MDT. With non-US timezones or in the Opera browser, the GMT/UTC offset is returned, e.g. GMT-0500
- o  
GMT/UTC timezone offset, e.g. -0500 or +0230.
- S  
The date's ordinal suffix (st, nd, rd, or th). Works well with d.

### Optional parts

To mark a part of the inputFormat as optional, use the [] as you would for other masks.

Ex.
inputFormat: "dd/MM/yyyy [HH]"

### displayFormat

Visual format when the input loses focus. While editing, the value uses `inputFormat`; on blur the native input value is rewritten in `displayFormat`, including partially entered dates, and on focus the `inputFormat` mask is restored. `unmaskedvalue()` and `outputFormat` are unchanged. A different `displayFormat` forces `showMaskOnFocus`, and values assigned while blurred must still use `inputFormat`/`outputFormat`, not `displayFormat`.

### outputFormat

Unmasking format  
Whole values written to the input (via the native `.value` setter, `setValue` or a datepicker setting the field value) are also accepted in this format and converted to the `inputFormat` before masking. Values already conforming to the `inputFormat` are left untouched.

### min

Minimum value.  
This needs to be in the same format as the inputformat.  

### max

Maximum value.
This needs to be in the same format as the inputformat.

The limits apply to the whole date. For example, with `inputFormat: "dd/MM/yyyy"`, `min: "21/08/2024"` and `max: "21/10/2024"`, you can enter `10/09/2024` even though the day is less than 21.

### prefillYear

Enable/disable prefilling of the year.  
Default: true

Although you can just over type the proposed value without deleting, many seems to see a problem with the year prediction.  
This options is to disable this feature.

When both `min` and `max` are set, the first two digits of a `yyyy` year are matched against the years in that range, either as the century or as the last two digits. The year is completed only when exactly one year in the range fits, e.g. with min `01.01.2000` and max `01.01.2027` typing `21` gives `2021`. If the first digit cannot be a century digit but identifies one decade in the range, that decade is prefilled immediately: `0` gives `200y` and `1` gives `201y`.
