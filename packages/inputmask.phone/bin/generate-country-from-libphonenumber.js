/*
 * Generate one opt-in country dataset from libphonenumber-js metadata.
 *
 *   node bin/generate-country-from-libphonenumber.js --country=US
 */
import { writeFile } from "node:fs/promises";
import { createRequire } from "node:module";

import { Metadata } from "libphonenumber-js/core";
import metadata from "libphonenumber-js/metadata.max.json";

import { fetchGeocoding } from "./fetch-geocoding.js";

const numberTypeNames = [
    "FIXED_LINE",
    "MOBILE",
    "TOLL_FREE",
    "PREMIUM_RATE",
    "PERSONAL_NUMBER",
    "VOICEMAIL",
    "UAN",
    "PAGER",
    "VOIP",
    "SHARED_COST"
  ],
  countryArg = process.argv.find((arg) => arg.startsWith("--country=")),
  country = countryArg && countryArg.slice("--country=".length).toUpperCase(),
  countryData = metadata.countries[country],
  [countrycode, , , possibleLengths] = countryData || [],
  typeMetadata = countryData && countryData[11],
  metadataApi = new Metadata(metadata),
  metadataVersion = createRequire(import.meta.url)(
    "libphonenumber-js/package.json"
  ).version;

if (!country || !countryData) {
  throw new Error(
    "Pass a supported region using --country=XX (for example, --country=US)"
  );
}
if (!Array.isArray(possibleLengths) || possibleLengths.length === 0) {
  throw new Error(`${country} has no supported possible-number lengths`);
}
if (!Array.isArray(typeMetadata)) {
  throw new Error(`${country} has no supported number-type metadata`);
}

metadataApi.selectNumberingPlan(country);
const numberingPlan = metadataApi.numberingPlan,
  rawFormats = numberingPlan.formats(),
  displayName =
    new Intl.DisplayNames(["en"], { type: "region" }).of(country) || country,
  destination = new URL(
    `../lib/phone-codes/phone-${country.toLowerCase()}.generated.js`,
    import.meta.url
  ),
  maxMaskPrefixLength = 3,
  maxTypePrefixLength = 5;

if (rawFormats.length === 0) {
  throw new Error(`${country} has no number-format metadata`);
}

const geocodingPrefixes = await fetchGeocoding(countrycode);
if (geocodingPrefixes.length === 0) {
  console.log(`No English geocoding data for +${countrycode}`);
}

function expandDigitPrefix(
  pattern,
  maxLength,
  allowEmpty = false,
  targetLength
) {
  let position = 0;
  const capLength = targetLength || maxLength,
    digitStringCache = new Map([[0, [""]]]),
    boundsCache = new Map(),
    groupEndCache = new Map();

  function digitStrings(length) {
    if (!digitStringCache.has(length)) {
      digitStringCache.set(
        length,
        Array.from({ length: 10 }, (_, digit) =>
          digitStrings(length - 1).map((suffix) => digit + suffix)
        ).flat()
      );
    }
    return digitStringCache.get(length);
  }

  function groupEnd(openIndex) {
    if (!groupEndCache.has(openIndex)) {
      let depth = 0,
        inClass = false,
        end = -1;
      for (let i = openIndex; i < pattern.length; i++) {
        const ch = pattern[i];
        if (ch === "\\") {
          i++;
        } else if (ch === "[") {
          inClass = true;
        } else if (ch === "]") {
          inClass = false;
        } else if (!inClass && ch === "(") {
          depth++;
        } else if (!inClass && ch === ")" && --depth === 0) {
          end = i + 1;
          break;
        }
      }
      if (end === -1) {
        throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
      }
      groupEndCache.set(openIndex, end);
    }
    return groupEndCache.get(openIndex);
  }

  function atomBounds(index) {
    const ch = pattern[index];
    let min = 1,
      max = 1,
      next = index + 1;
    if (ch === "(") {
      if (pattern.slice(index + 1, index + 3) !== "?:") {
        throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
      }
      const closeEnd = groupEnd(index),
        inner = branchListBounds(index + 3, closeEnd - 1);
      min = inner.min;
      max = inner.max;
      next = closeEnd;
    } else if (ch === "\\" && pattern[index + 1] === "d") {
      next = index + 2;
      if (pattern[next] === "{") {
        const quantifier = /^\{(\d+)(?:,(\d+))?\}/.exec(pattern.slice(next));
        if (!quantifier) {
          throw new Error(`Unsupported digit quantifier: ${pattern}`);
        }
        min = Number(quantifier[1]);
        max = Number(quantifier[2] || quantifier[1]);
        next += quantifier[0].length;
      } else if (pattern[next] === "+" || pattern[next] === "*") {
        min = pattern[next] === "+" ? 1 : 0;
        max = capLength;
        next++;
      }
    } else if (ch === "[") {
      const closeBracket = pattern.indexOf("]", index);
      if (closeBracket === -1) {
        throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
      }
      next = closeBracket + 1;
    } else if (!/\d/.test(ch)) {
      throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
    }
    max = Math.min(max, capLength);
    if (pattern[next] === "?") {
      min = 0;
      next++;
    }
    return { min, max, next };
  }

  function branchEnd(from) {
    let i = from;
    while (i < pattern.length && pattern[i] !== ")" && pattern[i] !== "|") {
      i = atomBounds(i).next;
    }
    return i;
  }

  function branchListBounds(start, stop) {
    const mins = [],
      maxes = [];
    let i = start,
      curMin = 0,
      curMax = 0;
    while (i < stop) {
      if (pattern[i] === "|") {
        mins.push(curMin);
        maxes.push(curMax);
        curMin = 0;
        curMax = 0;
        i++;
        continue;
      }
      const token = atomBounds(i);
      curMin += token.min;
      curMax = Math.min(capLength, curMax + token.max);
      i = token.next;
    }
    mins.push(curMin);
    maxes.push(curMax);
    return {
      min: Math.min(...mins),
      max: Math.min(capLength, Math.max(...maxes))
    };
  }

  function branchRestBounds(index) {
    const stop = branchEnd(index),
      key = `${index}:${stop}`;
    if (!boundsCache.has(key)) {
      boundsCache.set(key, branchListBounds(index, stop));
    }
    return boundsCache.get(key);
  }

  function alternatives(isRoot = false) {
    let choices = [],
      sequence = [{ str: "", len: 0 }];

    while (position < pattern.length && pattern[position] !== ")") {
      const tokenStart = position,
        character = pattern[position++];
      if (character === "|") {
        choices = choices.concat(sequence);
        sequence = [{ str: "", len: 0 }];
        continue;
      }

      let makeValues,
        tokenEnd,
        optional = false;
      if (character === "(" && pattern.slice(position, position + 2) === "?:") {
        const closeEnd = groupEnd(tokenStart);
        position = tokenStart + 3;
        const inner = alternatives(false);
        if (position !== closeEnd - 1) {
          throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
        }
        position = closeEnd;
        if (pattern[position] === "?") {
          optional = true;
          position++;
        }
        tokenEnd = position;
        makeValues = (cap) =>
          inner.map((item) => ({ str: item.str.slice(0, cap), len: item.len }));
      } else if (character === "\\" && pattern[position] === "d") {
        position++;
        let min = 1,
          max = 1;
        if (pattern[position] === "{") {
          const quantifier = /^\{(\d+)(?:,(\d+))?\}/.exec(
            pattern.slice(position)
          );
          if (!quantifier) {
            throw new Error(`Unsupported digit quantifier: ${pattern}`);
          }
          min = Number(quantifier[1]);
          max = Number(quantifier[2] || quantifier[1]);
          position += quantifier[0].length;
        } else if (pattern[position] === "+" || pattern[position] === "*") {
          min = pattern[position++] === "+" ? 1 : 0;
          max = capLength;
        }
        if (pattern[position] === "?") {
          optional = true;
          position++;
        }
        tokenEnd = position;
        max = Math.min(max, capLength);
        const boundedMax = Math.min(max, maxLength),
          boundedMin = Math.min(min, boundedMax);
        makeValues = (cap, currentLen, restMin, restMax) => {
          const pruneLength = isRoot && targetLength !== undefined,
            lo =
              targetLength === undefined
                ? boundedMin
                : pruneLength
                  ? Math.max(min, targetLength - currentLen - restMax)
                  : min,
            hi =
              targetLength === undefined
                ? boundedMax
                : pruneLength
                  ? Math.min(max, targetLength - currentLen - restMin)
                  : max,
            result = [];
          for (let size = lo; size <= hi; size++) {
            for (const str of digitStrings(Math.min(size, cap))) {
              result.push({ str, len: size });
            }
          }
          return result;
        };
      } else if (character === "[") {
        const digits = [];
        while (position < pattern.length && pattern[position] !== "]") {
          const first = pattern[position++];
          if (!/\d/.test(first)) {
            throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
          }
          if (pattern[position] === "-") {
            position++;
            const last = pattern[position++];
            if (!/\d/.test(last) || last < first) {
              throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
            }
            for (let digit = Number(first); digit <= Number(last); digit++) {
              digits.push(String(digit));
            }
          } else {
            digits.push(first);
          }
        }
        if (pattern[position++] !== "]") {
          throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
        }
        if (pattern[position] === "?") {
          optional = true;
          position++;
        }
        tokenEnd = position;
        makeValues = (cap) =>
          digits.map((str) => ({ str: cap > 0 ? str : "", len: 1 }));
      } else if (/\d/.test(character)) {
        if (pattern[position] === "?") {
          optional = true;
          position++;
        }
        tokenEnd = position;
        makeValues = (cap) => [{ str: cap > 0 ? character : "", len: 1 }];
      } else {
        throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
      }

      const pruneLength = isRoot && targetLength !== undefined,
        rest = pruneLength ? branchRestBounds(tokenEnd) : { min: 0, max: 0 },
        next = [];
      for (const prefix of sequence) {
        const cap = Math.max(0, maxLength - prefix.str.length),
          needed = targetLength === undefined ? 0 : targetLength - prefix.len,
          candidates = makeValues(cap, prefix.len, rest.min, rest.max);
        if (optional) candidates.push({ str: "", len: 0 });
        const seen = new Set();
        for (const value of candidates) {
          if (
            pruneLength &&
            (value.len + rest.min > needed || value.len + rest.max < needed)
          ) {
            continue;
          }
          const key = `${value.str}:${value.len}`;
          if (seen.has(key)) continue;
          seen.add(key);
          next.push({
            str: prefix.str + value.str,
            len: prefix.len + value.len
          });
        }
      }
      sequence = dedupe(next);
    }
    return dedupe(choices.concat(sequence));
  }

  function dedupe(items) {
    const seen = new Map();
    for (const item of items) {
      const key = `${item.str}:${item.len}`;
      if (!seen.has(key)) seen.set(key, item);
    }
    return [...seen.values()];
  }

  const prefixes = alternatives(true).filter(
    (item) => targetLength === undefined || item.len === targetLength
  );
  if (
    position !== pattern.length ||
    (!allowEmpty && prefixes.some((item) => !item.str)) ||
    (prefixes.length === 0 && targetLength === undefined)
  ) {
    throw new Error(`Unsupported digit-prefix pattern: ${pattern}`);
  }
  return [...new Set(prefixes.map((item) => item.str))];
}

function typePrefixes(pattern, length) {
  return expandDigitPrefix(
    pattern,
    Math.min(maxTypePrefixLength, length),
    true,
    length
  );
}

function captureGroups(pattern) {
  const matches = [
    ...pattern.matchAll(/\((?:\\d|\[0-9\])(?:\{(\d+)(?:,(\d+))?\})?\)/g)
  ];
  if (matches.map((match) => match[0]).join("") !== pattern) {
    throw new Error(`Unsupported ${country} number-format pattern: ${pattern}`);
  }
  return matches.map((match) => ({
    min: Number(match[1] || 1),
    max: Number(match[2] || match[1] || 1)
  }));
}

function widthsForLength(groups, length) {
  const widths = [];
  function assign(index, remaining, current) {
    if (index === groups.length) {
      if (remaining === 0) widths.push(current);
      if (widths.length > 1) {
        throw new Error(
          `${country} has ambiguous capture widths for a ${length}-digit number`
        );
      }
      return;
    }
    const rest = groups.slice(index + 1),
      minRest = rest.reduce((sum, group) => sum + group.min, 0),
      maxRest = rest.reduce((sum, group) => sum + group.max, 0);
    for (let size = groups[index].min; size <= groups[index].max; size++) {
      if (remaining - size < minRest || remaining - size > maxRest) continue;
      assign(index + 1, remaining - size, [...current, size]);
    }
  }
  assign(0, length, []);
  return widths[0];
}

const formats = rawFormats.map((format) => {
    const groups = captureGroups(format.pattern()),
      template =
        format.internationalFormat() === "NA"
          ? format.format()
          : format.internationalFormat(),
      references = [...template.matchAll(/\$(\d+)/g)].map((match) =>
        Number(match[1])
      ),
      literals = template.replace(/\$\d+/g, "");

    if (
      references.length !== groups.length ||
      references.some((reference, index) => reference !== index + 1) ||
      /[\p{L}\p{N}$]/u.test(literals) ||
      !/^[\s()./+-]*$/.test(literals)
    ) {
      throw new Error(
        `Unsupported ${country} number-format template: ${template}`
      );
    }

    const leadingPatterns = format.leadingDigitsPatterns(),
      prefixes = leadingPatterns.length
        ? leadingPatterns.flatMap((pattern) =>
            expandDigitPrefix(pattern, maxTypePrefixLength)
          )
        : [""];

    return { groups, template, prefixes };
  }),
  phoneCodes = [],
  numberTypes = [];

const mobilePattern = typeMetadata[1] && typeMetadata[1][0],
  sharedFixedMobile = mobilePattern === "" && typeMetadata[0];

for (let index = 0; index < typeMetadata.length; index++) {
  const type = typeMetadata[index];
  if (!type || !type[0]) continue;
  const typeName =
    index === 0 && sharedFixedMobile
      ? "FIXED_LINE_OR_MOBILE"
      : numberTypeNames[index];
  if (!typeName)
    throw new Error(`${country} has an unknown number-type slot ${index}`);
  const lengths = type[1] || possibleLengths;
  for (const length of lengths) {
    const prefixes = typePrefixes(type[0], length);
    numberTypes.push(
      ...prefixes.map((prefix) => ({ prefix, length, type: typeName }))
    );
  }
}

if (numberTypes.length === 0) {
  throw new Error(`${country} has no supported number-type patterns`);
}

function typesForPrefix(prefix, length) {
  const types = [
    ...new Set(
      numberTypes
        .filter(
          (entry) =>
            entry.length === length &&
            (prefix.startsWith(entry.prefix) || entry.prefix.startsWith(prefix))
        )
        .map((entry) => entry.type)
    )
  ];
  if (types.includes("FIXED_LINE") && types.includes("MOBILE")) {
    return [
      ...types.filter((type) => type !== "FIXED_LINE" && type !== "MOBILE"),
      "FIXED_LINE_OR_MOBILE"
    ].sort();
  }
  return types.sort();
}

function cityForPrefix(prefix, types) {
  if (
    !types.some((type) => ["FIXED_LINE", "FIXED_LINE_OR_MOBILE"].includes(type))
  ) {
    return undefined;
  }
  return geocodingPrefixes
    .filter((entry) => prefix.startsWith(entry.prefix))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0]?.city;
}

// Like libphonenumber, numbers with no matching format rule use no grouping.
const ungroupedFormat = { groups: [], template: "$1", prefixes: [""] };

function formatForPrefix(prefix, length) {
  for (const format of formats) {
    const widths = widthsForLength(format.groups, length);
    if (
      widths &&
      format.prefixes.some(
        (leading) =>
          !leading || prefix.startsWith(leading) || leading.startsWith(prefix)
      )
    ) {
      return { format, widths };
    }
  }
  return { format: ungroupedFormat, widths: [length] };
}

function maskFor(prefix, format, widths) {
  const digits =
    prefix +
    "#".repeat(widths.reduce((sum, width) => sum + width, 0) - prefix.length);
  let offset = 0;
  const groups = widths.map((size) => {
    const group = digits.slice(offset, offset + size);
    offset += size;
    return group;
  });
  return `+${countrycode} ${format.template.replace(/\$(\d+)/g, (_, group) => groups[Number(group) - 1])}`;
}

function addTypedPhoneCodes(prefix, length, selected) {
  function add(maskPrefix, type) {
    const rule = formatForPrefix(maskPrefix, length) || selected,
      entry = {
        mask: maskFor(maskPrefix, rule.format, rule.widths),
        cc: country,
        cd: displayName,
        type
      },
      city = cityForPrefix(maskPrefix, [type]);
    if (city) entry.city = city;
    phoneCodes.push(entry);
  }

  if (selected.types.length === 1) {
    add(prefix, selected.types[0]);
    return;
  }

  const matches = numberTypes.filter(
    (entry) =>
      entry.length === length &&
      selected.types.includes(entry.type) &&
      (prefix.startsWith(entry.prefix) || entry.prefix.startsWith(prefix))
  );
  if (matches.some((entry) => !entry.prefix.startsWith(prefix))) {
    throw new Error(`Overlapping ${country} number types for prefix ${prefix}`);
  }
  for (const type of selected.types) {
    const prefixes = [
        ...new Set(
          matches
            .filter((entry) => entry.type === type)
            .map((entry) => entry.prefix)
        )
      ].sort((a, b) => a.length - b.length || a.localeCompare(b)),
      minimalPrefixes = prefixes.filter(
        (candidate) =>
          !prefixes.some(
            (other) =>
              other.length < candidate.length && candidate.startsWith(other)
          )
      );
    if (minimalPrefixes.length === 0) {
      throw new Error(`No specific ${country} ${type} prefixes for ${prefix}`);
    }
    minimalPrefixes.forEach((maskPrefix) => add(maskPrefix, type));
  }
}

for (const length of possibleLengths) {
  const matches = Array.from(
    { length: 10 ** maxMaskPrefixLength },
    (_, index) => {
      const prefix = String(index).padStart(maxMaskPrefixLength, "0"),
        types = typesForPrefix(prefix, length);
      if (types.length === 0) return undefined;
      const selected = formatForPrefix(prefix, length);
      return { ...selected, types, city: cityForPrefix(prefix, types) };
    }
  );

  if (matches.every((entry) => !entry)) {
    throw new Error(`${country} has no typed ${length}-digit prefixes`);
  }

  function collect(prefix, start, count) {
    const selected = matches[start],
      key = (entry) =>
        entry &&
        `${formats.indexOf(entry.format)}:${entry.widths.join(",")}:${entry.types.join(",")}:${entry.city || ""}`;
    if (
      matches
        .slice(start, start + count)
        .every((entry) => key(entry) === key(selected))
    ) {
      if (selected) addTypedPhoneCodes(prefix, length, selected);
      return;
    }
    const size = count / 10;
    for (let digit = 0; digit < 10; digit++) {
      collect(prefix + digit, start + digit * size, size);
    }
  }
  collect("", 0, matches.length);
}

const contents = `/*
 Generated from libphonenumber-js ${metadataVersion} ${country} metadata and current Google geocoding data - do not edit by hand.
 Run: npm run generate:country --workspace inputmask.phone -- --country=${country}
 */
export const countrycode = ${JSON.stringify(countrycode)};
export const phoneCodes = ${JSON.stringify(phoneCodes, null, 2)};

export default { countrycode, phoneCodes };
`;

await writeFile(destination, contents);
console.log(
  `Wrote ${phoneCodes.length} ${country} masks to ${destination.pathname}`
);
