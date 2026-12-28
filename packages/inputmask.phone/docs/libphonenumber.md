# libphonenumber metadata exploration

## Options considered

### 1. Runtime integration (not chosen)

Use `libphonenumber-js` in the browser to parse/format values and build masks
from `AsYouType` output. This gives the best coverage but adds a runtime
dependency, duplicates Inputmask's own input handling, and makes bundle size
depend on the metadata level (`min`, `max`, `mobile`).

### 2. Build-time generation from metadata (prototype, implemented)

`bin/generate-from-libphonenumber.js` reads `libphonenumber-js` country codes
and example numbers, then emits plain data in
`lib/phone-codes/phone.generated.js`. The generated module has
no runtime dependency and is now the `phone` dataset in `phone-codes`
(the legacy `phone.js` was removed). `phoneGenerated` is exported as well.

The current generator produces one mask per country by taking the international
example number and replacing every national digit with `#`, keeping the calling
code and the formatting separators. It generates 245 masks, including Kosovo
(`+383 43 201 234` → `+383 ## ### ###`).

```js
import { registerPhoneCodes } from "inputmask.phone";
import phone from "inputmask.phone/phone-codes/phone.generated";

registerPhoneCodes(Inputmask, "phone", phone);
```

Regenerate with:

```sh
node packages/inputmask.phone/bin/generate-from-libphonenumber.js
```

Limitations: one example does not cover all national number lengths or
formats, mobile and fixed-line patterns are not separated, and calling codes
shared by several countries (+1 NANP, +7 RU/KZ) cannot be distinguished by the
calling code alone.

### 3. Full `numberFormats` inversion (not implemented)

Metadata `numberFormats` are regular expressions such as
`(?:[2-7]\d{2}|8\d{3})\d{5}` with optional national prefixes. Turning those
into Inputmask masks is not a mechanical conversion: ranges and alternations
become many masks, optional groups need combinatorial expansion, and the "best"
mask depends on the entered digits. A practical variant would feed prefixes to
`AsYouType` at build time and collect distinct formatting templates, but that
still needs a size/coverage policy and careful escaping of literal `9`, `(` and
`)`, which are mask syntax in Inputmask.

## Per-country metadata generator

Generate one opt-in dataset at a time without replacing the legacy files:

```sh
npm run generate:country --workspace inputmask.phone -- --country=US
```

This writes `lib/phone-codes/phone-us.generated.js`; `--country=BE`
writes the established `phone-be.generated.js` path. Import generated files
explicitly and register them with `registerPhoneCodes`; they are not added to
the default phone-code index. The country code is required. Shared
calling-code regions still need separate datasets and explicit region selection.

At generation time, the script downloads Google libphonenumber's English
geocoding file for the calling code and attaches a matching `city` directly to
each generated `phoneCodes` entry. If upstream has no geocoding file for that
calling code, generation continues without city labels. A network or HTTP error
other than 404 fails generation. Since geocoding data is fetched from upstream
`master`, regenerate outputs can change independently of the npm lockfile.

The generator uses type and international-format metadata when the country’s
patterns fit its supported subset. Type prefixes are expanded per number length
so a type’s prefixes are only paired with lengths that type actually allows.
Lengths that match a number type but have no `formats` rule (such as Dutch
5- and 6-digit `140` UAN numbers) use libphonenumber’s ungrouped international
format (`+CC` followed by the ungrouped digits). It fails instead of emitting a
partial or invented dataset when patterns are unsupported.
It does not replace the global dataset or unverified legacy
country files. `generate:be` is retained as a compatibility wrapper around the
unified generator; outputs contain only canonical metadata masks.

Generated country datasets currently include Belgium, Canada, France, Hungary,
Italy, Mexico, the Netherlands, Russia, and the United States. Run the format/unmask audit for
each country before migrating it. Belgium, Canada, Mexico, and Netherlands named
country datasets now use verified generated outputs; Hungary and Russia also use
their verified generated replacements. Other legacy datasets remain until their
generated replacements pass. Countries with unsupported
number-type patterns fail generation explicitly.

### Italy

`phone-it.generated.js` is exported as `phoneItGenerated` and passes the
format/unmask audit (`539` masks), matching libphonenumber's international
formats. The legacy `phoneIt` dataset stays active because `phoneItGenerated`
does not pass `--type` and also misformats values through the combined alias:

- Italian fixed-line formats group the same area codes at several lengths, so
  the 539 masks contain hundreds of pairs that share a prefix but disagree on
  whether the next position is a space or a digit (for example `+39 06 ####`
  versus `+39 06 ### ####`). Inputmask core cannot branch-select these reliably
  while typing or setting a value on one combined mask.
- At 539 masks the list exceeds the 500-mask unfolded threshold in
  `registerPhoneCodes`, so it uses the folded trie mask and `keepStatic: true`.
  Legacy `phone-it.js` (234 masks, one flat `#` run per prefix) has no such
  positional conflicts and passes both audit modes (234/234).

## Belgium generated dataset

`phone-be.generated` replaces the legacy Belgium dataset in the named country
index. It uses the Belgian country calling code and international formatting
rules from `libphonenumber-js/metadata.max.json`. It has no runtime
libphonenumber dependency:

```js
import { registerPhoneCodes } from "inputmask.phone";
import phoneBeGenerated from "inputmask.phone/phone-codes/phone-be.generated";

registerPhoneCodes(Inputmask, "phoneBeGenerated", phoneBeGenerated);
```

Regenerate with `npm run generate:be --workspace inputmask.phone`. The output
records the installed `libphonenumber-js` version; use the repository lockfile
and Node version for reproducible updates. The generator only supports the
Belgian metadata constructs it recognizes and fails on unsupported changes. It
also reports three-digit prefixes in the general number pattern that have no
format or are excluded by the number-type pattern.

The generated dataset formats eight-digit national significant numbers using the format
rules, while filtering out leading prefixes that match no number-type pattern
(for example, 95 in the Ghent area). Nine-digit numbers use explicit metadata
types, currently mobile prefixes 45–49, while eight-digit 42/43 fixed-line masks
remain distinct. Masks are not a validation or reachability check: a wildcard
suffix may include unassigned numbers. Short codes and extensions are not
generated.

The generator fetches Google libphonenumber's current English geocoding data
for Belgium at generation time. If upstream has no file (404), city labels are
omitted; network and other HTTP errors fail generation. It attaches city labels
directly to matching fixed-line `phoneCodes` entries and splits broader masks
where needed. Each entry also has a `type`
from the Belgian metadata (`FIXED_LINE`, `MOBILE`, `TOLL_FREE`, `PREMIUM_RATE`,
`SHARED_COST`, or `UAN`). Mobile entries use `type: "MOBILE"` and have no city
label; unlisted prefixes have no city. City labels identify the numbering area,
not the subscriber's current location. The upstream geocoding data is licensed
under Apache-2.0.
Interactive typing expects the Belgian national significant number without the
trunk prefix `0` (for example `42123456`, not `042123456`) and displays it
internationally. Set or paste values with a leading national `0` or international
`+32` instead. Typing a complete international number can be misinterpreted by
the existing phone alias. Edits that switch between fixed-line and mobile
lengths can also be rejected; enter those values anew.

The generator emits only the canonical `phoneCodes` from metadata and uses
those masks for both typing and metadata lookup. It does not create generalized
input masks or synthetic digit definitions; overlapping alternatives are handled
by Inputmask core.
Further country work needs separate tests: the US and Canada share `+1`,
Germany has a wider range of lengths, and Italy can have a significant leading
zero that the existing national-input normalization would strip.

The metadata comes from Google's Apache-2.0-licensed libphonenumber data via
MIT-licensed `libphonenumber-js`; their licenses are included in this directory
as `LICENSE.libphonenumber.Apache.txt` and `LICENSE.libphonenumber-js.MIT.txt`.
Google's metadata copyright is held by the Libphonenumber Authors. See the
[upstream metadata](https://github.com/google/libphonenumber/blob/master/resources/PhoneNumberMetadata.xml)
and [libphonenumber-js](https://github.com/catamphetamine/libphonenumber-js).

### Flags

Phone metadata does not include flags. Applications can map the `cc` region code
independently to an SVG set such as [flag-icons](https://github.com/lipis/flag-icons)
(MIT; retain its license notice). Use a fallback for unsupported region codes;
a shared calling code alone cannot determine a unique flag. Flags are not
bundled by this package.

## Porting notes

The old package patched `Inputmask.prototype.analyseMask`; that function is
private in Inputmask 5.x. This port folds large mask lists into a trie before
`generateMaskSet` sees them. The trie splits masks into lexer tokens (so
escaped sequences such as `\(` remain intact) and enables `keepStatic` for
folded lists after sorting by specificity. This keeps the 12,817-entry Canada
dataset usable and makes autofill select the most specific matching mask.

The alias does not override `showMaskOnHover`/`clearMaskOnLostFocus`, so the
"placeholder always visible" report (#8) is covered by the Inputmask 5 defaults
and an empty unfocused input stays blank.

## Mask audit

`bin/verify-masks.js` checks every imported and generated mask without adding
any runtime dependency:

```sh
npm run verify:masks --workspace inputmask.phone
npm run verify:masks --workspace inputmask.phone -- --type
```

The default mode verifies that each mask parses and that a value built from its
`#` positions round-trips through `format`/`unmask`. `--type` additionally
types the dialable digits through the registered alias in jsdom. Large datasets
can be split with `--dataset=phoneCa --start=0 --end=500`.

A `--type` failure means the mask can parse but is shadowed by another mask in
the same folded/overlapping set; it is not a lexer error. The audit reports the
exact mask, input, expected value and actual value.
