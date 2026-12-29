# inputmask.phone

Phone aliases for Inputmask 5.x. This is the in-tree port of
[RobinHerbots/inputmask.phone](https://github.com/RobinHerbots/inputmask.phone).

```js
import Inputmask from "inputmask";
import { registerPhoneCodes } from "inputmask.phone";
import phonebe from "inputmask.phone/phone-codes/phone-be.generated";

registerPhoneCodes(Inputmask, "phonebe", phonebe);
Inputmask("phonebe").mask(document.querySelector("input"));
```

Importing the package registers the `abstractphone` alias. Country datasets
are opt-in through `registerPhoneCodes`. The original alias names are kept:
`phone`, `phonebe`, `phoneca`, `phonehu`, `phoneit`, `phonemx`, `phonenl`,
`phoneru`. The global `phone` dataset is `phone.generated.js`; `phonebe`,
`phoneca`, `phonehu`, `phonemx`, `phonenl`, and `phoneru` also use their generated
datasets. Generated region
datasets are also exported from `phone-codes` as
`phone{CC}Generated`. Opt-in metadata-generated country datasets can be produced
with `npm run generate:country --workspace inputmask.phone -- --country=US`; see
[the generation documentation](docs/libphonenumber.md#per-country-metadata-generator)
for limitations and examples.

## Verifying masks

Run the build-time mask audit with:

```sh
npm run verify:masks --workspace inputmask.phone
npm run verify:masks --workspace inputmask.phone -- --type
```

The first command checks every mask for parse/format/unmask round-trips. `--type`
also simulates typing through the registered alias. See
[docs/libphonenumber.md](docs/libphonenumber.md) for the metadata-based
prototype generator and audit details.
