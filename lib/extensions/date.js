/*
  Input Mask plugin extensions
  http://github.com/RobinHerbots/inputmask
  Copyright (c) Robin Herbots
  Licensed under the MIT license
*/
import { cloneTestEntry } from "../core/clone.js";
import { escapeRegex } from "../core/escapeRegex";
import { aliases } from "../core/inputmask";
import { keys } from "../core/keycode.js";
import { getMaskTemplate, getTest, seekNext } from "../core/rule-engine.js";
import $ from "../dependencyLibs/inputmask.dependencyLib";

import { defaultI18n, mergeI18n } from "./date.i18n";

// resolve the translations for the given options, falling back to the defaults
function i18nOf(opts) {
  return (opts && opts.i18n) || defaultI18n;
}

class DateObject {
  constructor(mask, format, opts, inputmask) {
    this.mask = mask;
    this.format = format;
    this.opts = opts;
    this.inputmask = inputmask;
    this._date = new Date(1, 0, 1);
    this.initDateObject(mask, this.opts, this.inputmask);
  }

  get date() {
    if (this._date === undefined) {
      this._date = new Date(1, 0, 1);
      this.initDateObject(undefined, this.opts, this.inputmask);
    }
    return this._date;
  }

  initDateObject(mask, opts, inputmask) {
    let match,
      lastNdx = -1;
    getTokenizer(opts).lastIndex = 0;
    while ((match = getTokenizer(opts).exec(this.format))) {
      if (match.index >= lastNdx) {
        const dynMatches = /\d+$/.exec(match[0]),
          fcode = dynMatches ? match[0][0] + "x" : match[0];
        let value;
        if (mask !== undefined) {
          // console.log("mask", mask);
          if (dynMatches) {
            const lastIndex = getTokenizer(opts).lastIndex,
              tokenMatch = getTokenMatch.call(
                inputmask,
                match.index,
                opts,
                inputmask && inputmask.maskset
              );
            getTokenizer(opts).lastIndex = lastIndex;
            value = mask.slice(0, mask.indexOf(tokenMatch.nextMatch[0]));
          } else {
            const targetSymbol = match[0][0];
            let ndx = match.index;
            while (
              inputmask &&
              (opts.placeholder[
                `${match.index}'${getTest.call(inputmask, ndx).match.placeholder}`
              ] || getTest.call(inputmask, ndx).match.placeholder) ===
                targetSymbol
            ) {
              ndx++;
            }
            lastNdx = ndx;
            const targetMatchLength = ndx - match.index;
            value = mask.slice(
              0,
              targetMatchLength ||
                (formatcode(fcode) && formatcode(fcode)[4]) ||
                fcode.length
            );
          }
          mask = mask.slice(value.length);
        }

        if (Object.prototype.hasOwnProperty.call(formatCode, fcode)) {
          this.setValue(
            this,
            value,
            fcode,
            formatcode(fcode)[2],
            formatcode(fcode)[1]
          );
        }
      }
    }
  }

  setValue(dateObj, value, fcode, targetProp, dateOperation) {
    if (value !== undefined) {
      switch (targetProp) {
        case "ampm":
          dateObj[targetProp] = value;
          dateObj["raw" + targetProp] = value.replace(/\s/g, "_");
          dateObj["partial" + targetProp] = !/^[ap](m)?$/i.test(value);
          break;
        case "month":
          if (fcode === "MMM" || fcode === "MMMM") {
            // Get i18n from opts (merged with defaults)
            const i18n = i18nOf(this.opts);
            fcode === "MMM"
              ? (dateObj[targetProp] = pad(
                  i18n.monthNames
                    .slice(0, 12)
                    .findIndex(
                      (item) => value.toLowerCase() === item.toLowerCase()
                    ) + 1,
                  2
                ))
              : (dateObj[targetProp] = pad(
                  i18n.monthNames
                    .slice(12, 24)
                    .findIndex(
                      (item) => value.toLowerCase() === item.toLowerCase()
                    ) + 1,
                  2
                ));
            dateObj[targetProp] =
              dateObj[targetProp] === "00"
                ? ""
                : dateObj[targetProp].toString();
            dateObj["raw" + targetProp] = dateObj[targetProp];
            dateObj["partial" + targetProp] =
              dateObj[targetProp] === "" || dateObj[targetProp] === undefined;
            break;
          }
        // eslint-disable-next-line no-fallthrough
        default:
          dateObj[targetProp] = value.replace(/[^0-9]/g, "0");
          dateObj["raw" + targetProp] = value.replace(/\s/g, "_");
          dateObj["partial" + targetProp] = /[^0-9]/.test(value);
      }
    }
    if (dateOperation !== undefined) {
      let datavalue = dateObj[targetProp];
      if (
        (targetProp === "day" && parseInt(datavalue) === 29) ||
        (targetProp === "month" && parseInt(datavalue) === 2)
      ) {
        if (
          parseInt(dateObj.day) === 29 &&
          parseInt(dateObj.month) === 2 &&
          (dateObj.year === "" || dateObj.year === undefined)
        ) {
          // set temporary leap year in dateObj
          dateObj._date.setFullYear(2012, 1, 29);
        }
      }
      if (targetProp === "day") {
        useDateObject = true;
        if (parseInt(datavalue) === 0) datavalue = 1;
      }
      if (targetProp === "month") useDateObject = true;
      if (targetProp === "year") {
        useDateObject = true;
        if (datavalue.length < formatcode(fcode)[4])
          datavalue = pad(datavalue, formatcode(fcode)[4], true);
      }
      if ((datavalue !== "" && !isNaN(datavalue)) || targetProp === "ampm")
        // only pass the value ~ the native date setters take extra positional
        // arguments (eg. setFullYear(year, month)) which would corrupt the date
        dateOperation.call(dateObj._date, datavalue);
    }
  }

  reset() {
    this._date = new Date(1, 0, 1);
  }

  reInit() {
    this._date = undefined;
    // eslint-disable-next-line no-unused-expressions
    this.date;
  }
}

let useDateObject = false;

// supported codes for formatting
// https://tc39.es/ecma262/multipage/numbers-and-dates.html#sec-date-time-string-format
// https://docs.microsoft.com/en-us/dotnet/standard/base-types/custom-date-and-time-format-strings?view=netframework-4.7
// https://www.unicode.org/reports/tr35/tr35-dates.html#Date_Field_Symbol_Table

const formatCodeAlias = {
  D: "d",
  DD: "dd",
  DDD: "ddd",
  DDDD: "dddd",
  mmm: "MMM",
  mmmm: "MMMM",
  YY: "yy",
  YYYY: "yyyy",
  sss: "L"
};

const formatAlias = {
  isoDate: "yyyy-MM-dd", // 2007-06-09
  isoTime: "HH:mm:ss", // 17:46:21
  isoDateTime: "yyyy-MM-dd\\THH:mm:ss", // 2007-06-09T17:46:21
  isoUtcDateTime: "UTC:yyyy-MM-dd\\THH:mm:ss\\Z" // 2007-06-09T22:46:21Z
};

const formatCode = {
  // regex, valueSetter, type, displayformatter, #entries (optional)
  d: [
    "[1-9]|[12][0-9]|3[01]",
    Date.prototype.setDate,
    "day",
    Date.prototype.getDate
  ], // Day of the month as digits; no leading zero for single-digit days.
  dd: [
    "[0][1-9]|[12][0-9]|3[01]",
    Date.prototype.setDate,
    "day",
    function () {
      return pad(Date.prototype.getDate.call(this), 2);
    }
  ], // Day of the month as digits; leading zero for single-digit days.
  ddd: [""], // Day of the week as a three-letter abbreviation.
  dddd: [""], // Day of the week as its full name.
  M: [
    "[1-9]|1[012]",
    function (val) {
      let mval = val ? parseInt(val) : 0;
      if (mval > 0) mval--;
      return Date.prototype.setMonth.call(this, mval);
    },
    "month",
    function () {
      return Date.prototype.getMonth.call(this) + 1;
    }
  ], // Month as digits; no leading zero for single-digit months.
  MM: [
    "[0][1-9]|1[012]",
    function (val) {
      let mval = val ? parseInt(val) : 0;
      if (mval > 0) mval--;
      return Date.prototype.setMonth.call(this, mval);
    },
    "month",
    function () {
      return pad(Date.prototype.getMonth.call(this) + 1, 2);
    }
  ], // Month as digits; leading zero for single-digit months.
  MMM: [
    // the regex and the display formatter depend on the i18n of the instance
    function (opts) {
      return i18nOf(opts).monthNames.slice(0, 12).join("|");
    },
    function (val) {
      // the month name is resolved to its 1 based number before the setter is
      // called ~ see DateObject.setValue
      const mval = parseInt(val, 10) - 1;
      return !isNaN(mval) && mval >= 0
        ? Date.prototype.setMonth.call(this, mval)
        : false;
    },
    "month",
    function (opts) {
      return i18nOf(opts).monthNames.slice(0, 12)[
        Date.prototype.getMonth.call(this)
      ];
    }
  ], // Month as a three-letter abbreviation.
  MMMM: [
    function (opts) {
      return i18nOf(opts).monthNames.slice(12, 24).join("|");
    },
    function (val) {
      const mval = parseInt(val, 10) - 1;
      return !isNaN(mval) && mval >= 0
        ? Date.prototype.setMonth.call(this, mval)
        : false;
    },
    "month",
    function (opts) {
      return i18nOf(opts).monthNames.slice(12, 24)[
        Date.prototype.getMonth.call(this)
      ];
    }
  ], // Month as its full name.
  yy: [
    "[0-9]{2}",
    function (val) {
      const centuryPart = new Date().getFullYear().toString().slice(0, 2);
      Date.prototype.setFullYear.call(this, `${centuryPart}${val}`);
    },
    "year",
    function () {
      return pad(Date.prototype.getFullYear.call(this), 2);
    },
    2
  ], // Year as last two digits; leading zero for years less than 10.
  yyyy: [
    "[0-9]{4}",
    Date.prototype.setFullYear,
    "year",
    function () {
      return pad(Date.prototype.getFullYear.call(this), 4);
    },
    4
  ],
  h: [
    "[1-9]|1[0-2]",
    Date.prototype.setHours,
    "hours",
    Date.prototype.getHours
  ], // Hours; no leading zero for single-digit hours (12-hour clock).
  hh: [
    "[0][1-9]|1[0-2]",
    Date.prototype.setHours,
    "hours",
    function () {
      return pad(Date.prototype.getHours.call(this), 2);
    }
  ], // Hours; leading zero for single-digit hours (12-hour clock).
  hx: [
    function (x) {
      return `[0-9]{${x}}`;
    },
    Date.prototype.setHours,
    "hours",
    function (x) {
      return Date.prototype.getHours;
    }
  ], // Hours; no limit; set maximum digits
  H: [
    "1?[0-9]|2[0-3]",
    Date.prototype.setHours,
    "hours",
    Date.prototype.getHours
  ], // Hours; no leading zero for single-digit hours (24-hour clock).
  HH: [
    "[0][0-9]|1[0-9]|2[0-3]",
    Date.prototype.setHours,
    "hours",
    function () {
      return pad(Date.prototype.getHours.call(this), 2);
    }
  ], // Hours; leading zero for single-digit hours (24-hour clock).
  Hx: [
    function (x) {
      return `[0-9]{${x}}`;
    },
    Date.prototype.setHours,
    "hours",
    function (x) {
      return function () {
        return pad(Date.prototype.getHours.call(this), x);
      };
    }
  ], // Hours; no limit; set maximum digits
  m: [
    "[1-5]?[0-9]",
    Date.prototype.setMinutes,
    "minutes",
    Date.prototype.getMinutes
  ], // Minutes; no leading zero for single-digit minutes. Uppercase M unlike CF timeFormat's m to avoid conflict with months.
  mm: [
    "[0][0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]",
    Date.prototype.setMinutes,
    "minutes",
    function () {
      return pad(Date.prototype.getMinutes.call(this), 2);
    }
  ], // Minutes; leading zero for single-digit minutes. Uppercase MM unlike CF timeFormat's mm to avoid conflict with months.
  s: [
    "[1-5]?[0-9]",
    Date.prototype.setSeconds,
    "seconds",
    Date.prototype.getSeconds
  ], // Seconds; no leading zero for single-digit seconds.
  ss: [
    "[0][0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9]",
    Date.prototype.setSeconds,
    "seconds",
    function () {
      return pad(Date.prototype.getSeconds.call(this), 2);
    }
  ], // Seconds; leading zero for single-digit seconds.
  l: [
    "[0-9]{3}",
    Date.prototype.setMilliseconds,
    "milliseconds",
    function () {
      return pad(Date.prototype.getMilliseconds.call(this), 3);
    },
    3
  ], // Milliseconds. 3 digits.
  L: [
    "[0-9]{2}",
    Date.prototype.setMilliseconds,
    "milliseconds",
    function () {
      return pad(Date.prototype.getMilliseconds.call(this), 2);
    },
    2
  ], // Milliseconds. 2 digits.
  t: ["[ap]", setAMPM, "ampm", getAMPM, 1], // Lowercase, single-character time marker string: a or p.
  tt: ["[ap]m", setAMPM, "ampm", getAMPM, 2], // two-character time marker string: am or pm.
  T: ["[AP]", setAMPM, "ampm", getAMPM, 1], // single-character time marker string: A or P.
  TT: ["[AP]M", setAMPM, "ampm", getAMPM, 2], // two-character time marker string: AM or PM.
  Z: [".*", undefined, "Z", getTimeZoneAbbreviated], // US timezone abbreviation, e.g. EST or MDT. With non-US timezones or in the Opera browser, the GMT/UTC offset is returned, e.g. GMT-0500
  o: [""], // GMT/UTC timezone offset, e.g. -0500 or +0230.
  S: [
    function (opts) {
      return i18nOf(opts).ordinalSuffix.join("|");
    }
  ] // The date's ordinal suffix (st, nd, rd, or th).
};

function formatcode(match) {
  const fcMatch = formatCodeAlias[match] || match,
    dynMatches = /\d+$/.exec(fcMatch);
  if (dynMatches && dynMatches[0] !== undefined) {
    const fcode = formatCode[fcMatch[0] + "x"].slice("");
    fcode[0] = fcode[0](dynMatches[0]);
    fcode[3] = fcode[3](dynMatches[0]);

    return fcode;
  } else if (formatCode[fcMatch]) {
    return formatCode[fcMatch];
  }

  return undefined;
}

// the regex part of a format code can be a function of the options (i18n)
function formatcodeRegex(fcode, opts) {
  return typeof fcode[0] === "function" ? fcode[0](opts) : fcode[0];
}

function getTokenizer(opts) {
  if (!opts.tokenizer) {
    const tokens = [],
      dyntokens = [],
      formatCodeKeys = Object.keys(formatCode).concat(
        Object.keys(formatCodeAlias)
      );

    for (const ndx of formatCodeKeys) {
      if (/\.*x$/.test(ndx)) {
        const dynToken = ndx[0] + "\\d+";
        if (dyntokens.indexOf(dynToken) === -1) {
          dyntokens.push(dynToken);
        }
      } else if (tokens.indexOf(ndx[0]) === -1) {
        tokens.push(ndx[0]);
      }
    }
    opts.tokenizer =
      "(" +
      (dyntokens.length > 0 ? dyntokens.join("|") + "|" : "") +
      tokens.join("+|") +
      "+)+?|.";
    opts.tokenizer = new RegExp(opts.tokenizer, "g");
  }

  return opts.tokenizer;
}

// Only a 4-digit year token can be completed by prefillYear.
function getYearToken(tokenMatch, opts) {
  return opts.prefillYear &&
    tokenMatch &&
    tokenMatch.targetMatch &&
    tokenMatch.targetMatch[0].length === 4 &&
    formatcode(tokenMatch.targetMatch[0]) &&
    formatcode(tokenMatch.targetMatch[0])[2] === "year"
    ? tokenMatch.targetMatchIndex
    : undefined;
}

function yearsInRange(opts) {
  const years = [];
  for (
    let year = opts.min.date.getFullYear();
    year <= opts.max.date.getFullYear();
    year++
  )
    years.push(pad(year, 4));
  return years;
}

// With both min and max, the two typed digits are matched against the years in
// the range, either as the century (20 -> 20xx) or as the last two digits
// (21 -> 2021). Without bounds, only the current-year prefix is used, which is
// the original prefillYear behavior. The year is completed only when exactly
// one year fits.
function getPrefillYear(dateParts, opts, allowSuffix) {
  const enteredPart = (dateParts.rawyear || "").replace(/[^0-9]/g, "");
  if (enteredPart.length !== 2) return undefined;

  const currentYear = new Date().getFullYear(),
    minDate = allowSuffix ? opts.min.date : new Date(currentYear, 0, 1),
    maxDate = allowSuffix ? opts.max.date : new Date(currentYear, 11, 31),
    years = allowSuffix ? yearsInRange(opts) : [pad(currentYear, 4)],
    hasDate = isFinite(dateParts.rawday) && isFinite(dateParts.rawmonth),
    dayOnly = (date) =>
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime(),
    minDay = dayOnly(minDate),
    maxDay = dayOnly(maxDate),
    candidates = years.filter(function (yearStr) {
      if (
        !yearStr.startsWith(enteredPart) &&
        (!allowSuffix || !yearStr.endsWith(enteredPart))
      )
        return false;
      if (!hasDate) return true;
      const year = parseInt(yearStr),
        date = new Date(year, dateParts.month - 1, dateParts.day);
      date.setFullYear(year); // years below 100 are mapped to 19xx by the constructor
      return (
        date.getDate() === parseInt(dateParts.day) &&
        date.getTime() >= minDay &&
        date.getTime() <= maxDay
      );
    });
  return candidates.length === 1 ? candidates[0] : undefined;
}

// a first year digit the range check rejects can still identify a unique decade (0 -> 200y)
function getShortYearPrefix(c, opts) {
  const years = yearsInRange(opts);
  if (years.some((yearStr) => yearStr[0] === c)) return undefined;
  const prefixes = [
    ...new Set(
      years
        .filter((yearStr) => yearStr[2] === c)
        .map((yearStr) => yearStr.slice(0, 3))
    )
  ];
  return prefixes.length === 1 ? prefixes[0] : undefined;
}

function prefillYear(dateParts, currentResult, opts, yearStart, allowSuffix) {
  const year = getPrefillYear(dateParts, opts, allowSuffix);
  if (year === undefined) return undefined;

  const enteredPart = (dateParts.rawyear || "").replace(/[^0-9]/g, ""),
    isPrefix = year.startsWith(enteredPart),
    insertStart = isPrefix ? yearStart + 2 : yearStart,
    insertYear = isPrefix ? year.slice(2) : year,
    entryYear = parseInt(year),
    entryTargetYear = new Date(entryYear, dateParts.month - 1, dateParts.day);

  if (
    dateParts.day != entryTargetYear.getDate() ||
    (opts.max && opts.max.date.getTime() < entryTargetYear.getTime())
  )
    return undefined;

  dateParts.date.setFullYear(entryYear);
  dateParts.year = year;

  // remove runs before insert in processCommandObject, so the full year wins
  if (!isPrefix)
    currentResult.remove = [currentResult.pos - 1, currentResult.pos];
  currentResult.insert = [
    { pos: insertStart, c: insertYear[0] },
    { pos: insertStart + 1, c: insertYear[1] }
  ];
  if (!isPrefix) {
    currentResult.insert.push(
      { pos: insertStart + 2, c: insertYear[2] },
      { pos: insertStart + 3, c: insertYear[3] }
    );
    // typed as the short year: move behind the completed year
    currentResult.pos = yearStart + 3;
  }

  return currentResult;
}

function isValidDate(dateParts, currentResult, opts) {
  const inputmask = this;
  if (!useDateObject) return true;
  if (
    dateParts.rawday === undefined ||
    (!isFinite(dateParts.rawday) &&
      new Date(
        dateParts.date.getFullYear(),
        isFinite(dateParts.rawmonth)
          ? dateParts.month
          : dateParts.date.getMonth() + 1,
        0
      ).getDate() >= dateParts.day) ||
    (dateParts.day == "29" &&
      (!isFinite(dateParts.rawyear) ||
        dateParts.rawyear === undefined ||
        dateParts.rawyear === "")) ||
    new Date(
      dateParts.date.getFullYear(),
      isFinite(dateParts.rawmonth)
        ? dateParts.month
        : dateParts.date.getMonth() + 1,
      0
    ).getDate() >= dateParts.day
  ) {
    return currentResult;
  } else {
    // take corrective action if possible
    if (dateParts.day == "29") {
      const tokenMatch = getTokenMatch.call(
        inputmask,
        currentResult.pos,
        opts,
        inputmask.maskset
      );
      if (
        tokenMatch.targetMatch &&
        ["yyyy", "YYYY"].includes(tokenMatch.targetMatch[0]) &&
        currentResult.pos - tokenMatch.targetMatchIndex === 2
      ) {
        currentResult.remove = currentResult.pos + 1;
        return currentResult;
      }
    } else if (
      dateParts.date.getMonth() == 2 &&
      dateParts.day == "30" &&
      currentResult.c !== undefined
    ) {
      dateParts.day = "03";
      dateParts.date.setDate(3);
      dateParts.date.setMonth(1);
      currentResult.insert = [
        { pos: currentResult.pos, c: "0" },
        { pos: currentResult.pos + 1, c: currentResult.c }
      ];
      currentResult.caret = seekNext.call(this, currentResult.pos + 1);
      return currentResult;
    }
    return false;
  }
}

function isDateInRange(dateParts, result, opts, maskset, fromCheckval) {
  if (!result) return result;
  if (result && opts.min) {
    if (
      /* useDateObject && (dateParts["year"] === undefined || dateParts["yearSet"]) && */ !isNaN(
        opts.min.date.getTime()
      )
    ) {
      let match;
      dateParts.reset();
      getTokenizer(opts).lastIndex = 0;
      while ((match = getTokenizer(opts).exec(opts.inputFormat))) {
        let fcode;
        if ((fcode = formatcode(match[0]))) {
          if (fcode[3]) {
            const setFn = fcode[1],
              current = dateParts[fcode[2]],
              minVal = opts.min[fcode[2]],
              maxVal = opts.max ? opts.max[fcode[2]] : minVal + 1;
            let curVal = [],
              forceCurrentValue = false;
            for (let i = 0; i < minVal.length; i++) {
              if (
                maskset.validPositions[i + match.index] === undefined &&
                !forceCurrentValue
              ) {
                if (i + match.index == 0 && current[i] < minVal[i]) {
                  curVal[i] = current[i];
                  forceCurrentValue = true;
                } else if (
                  match[0] === "MM" &&
                  opts.max &&
                  opts.min.year === opts.max.year &&
                  Number(dateParts.day) < Number(opts.min.day)
                ) {
                  // A smaller day can still fit in a later month. Try the
                  // latest month matching the prefix (e.g. 09 for 0_ up to 10).
                  curVal[i] =
                    i === 1 && curVal[0] < maxVal[0] ? "9" : maxVal[i];
                } else {
                  curVal[i] = minVal[i];
                }
                // ADD +1 to whole
                if (
                  fcode[2] === "year" &&
                  current.length - 1 == i &&
                  minVal != maxVal
                )
                  curVal = (parseInt(curVal.join("")) + 1).toString().split("");
                if (
                  fcode[2] === "ampm" &&
                  minVal != maxVal &&
                  opts.min.date.getTime() > dateParts.date.getTime()
                )
                  curVal[i] = maxVal[i];
              } else {
                curVal[i] = current[i];
                forceCurrentValue = forceCurrentValue || current[i] > minVal[i];
              }
            }

            setFn.call(dateParts._date, curVal.join(""));
          }
        }
      }

      result = opts.min.date.getTime() <= dateParts.date.getTime();
      dateParts.reInit();
    }
  }

  if (result && opts.max) {
    if (!isNaN(opts.max.date.getTime())) {
      result = opts.max.date.getTime() >= dateParts.date.getTime();
    }
  }
  return result;
}

// parse the given format and return a mask pattern
// when a dateObjValue is passed a datestring in the requested format is returned
function parse(format, dateObjValue, opts) {
  // parse format to regex string
  let mask = "",
    match,
    fcode,
    ndx = 0,
    escaped = false;
  const placeHolder = {};
  getTokenizer(opts).lastIndex = 0;
  while ((match = getTokenizer(opts).exec(format))) {
    if (match[0] === opts.escapeChar) {
      escaped = true;
    } else {
      if (dateObjValue === undefined) {
        if (!escaped && (fcode = formatcode(match[0]))) {
          mask += "(" + formatcodeRegex(fcode, opts) + ")";
          // map placeholder to placeholder object and set placeholder mappings
          if (opts.placeholder && opts.placeholder !== "") {
            placeHolder[ndx] =
              opts.placeholder[match.index % opts.placeholder.length];
            // internal use of datetime alias
            placeHolder[
              `${match.index}'${opts.placeholder[match.index % opts.placeholder.length]}`
            ] = match[0].charAt(0);
          } else {
            placeHolder[ndx] = match[0].charAt(0);
          }
        } else {
          switch (match[0]) {
            case "[":
              mask += "(";
              break;
            case "]":
              mask += ")?";
              break;
            default:
              mask += escapeRegex(match[0]);
              placeHolder[ndx] = match[0].charAt(0);
          }
        }
      } else {
        if (!escaped && (fcode = formatcode(match[0]))) {
          if (fcode[3] && dateObjValue["partial" + fcode[2]] !== true) {
            const getFn = fcode[3];
            mask += getFn.call(dateObjValue.date, opts);
          } else if (fcode[2] && dateObjValue["raw" + fcode[2]] !== undefined) {
            mask += dateObjValue["raw" + fcode[2]];
          } else {
            mask += match[0];
          }
        } else {
          mask += match[0];
        }
      }
      ndx++;
      escaped = false;
    }
  }
  if (dateObjValue === undefined) {
    // console.log(JSON.stringify(placeHolder));
    opts.placeholder = placeHolder;
  }
  return mask;
}

// padding function
function pad(val, len, right) {
  val = String(val);
  len = len || 2;
  while (val.length < len) val = right ? val + "0" : "0" + val;
  return val;
}

function analyseMask(mask, format, opts) {
  const inputmask = this;

  if (typeof mask === "string") {
    return new DateObject(mask, format, opts, inputmask);
  } else if (
    mask &&
    typeof mask === "object" &&
    Object.prototype.hasOwnProperty.call(mask, "date")
  ) {
    return mask;
  } else if (mask instanceof Date) {
    return new DateObject(importDate(mask, opts), format, opts, inputmask);
  }
  return undefined;
}

function importDate(dateObj, opts) {
  return parse(opts.inputFormat, { date: dateObj }, opts);
}

// Epoch timestamps in milliseconds. A smaller positive number is ambiguous:
// 20120101 is as likely an yyyymmdd value as a timestamp, so those keep the
// regular digit handling. A negative number cannot be a date written as digits.
// 1e11 is the first 12-digit millisecond value (1973-03-03).
const minEpochTimestamp = 1e11;

function isEpochTimestamp(value) {
  return (
    typeof value === "number" &&
    isFinite(value) &&
    (value < 0 || value >= minEpochTimestamp) &&
    // finite numbers outside the Date range produce an Invalid Date, which
    // would format the raw inputFormat tokens into the value
    !isNaN(new Date(value).getTime())
  );
}

function getTokenMatch(pos, opts, maskset) {
  const inputmask = this;
  let calcPos = 0,
    targetMatch,
    match,
    matchLength = 0;

  getTokenizer(opts).lastIndex = 0;
  while ((match = getTokenizer(opts).exec(opts.inputFormat))) {
    // console.log(`match.index ${match.index}`);
    const dynMatches = /\d+$/.exec(match[0]);
    if (dynMatches) {
      matchLength = parseInt(dynMatches[0]);
    } else {
      const targetSymbol = match[0][0];
      let ndx = calcPos;
      while (
        inputmask &&
        (opts.placeholder[
          `${match.index}'${getTest.call(inputmask, ndx).match.placeholder}`
        ] || getTest.call(inputmask, ndx).match.placeholder) === targetSymbol
      ) {
        ndx++;
      }
      matchLength = ndx - calcPos;
      if (matchLength === 0) matchLength = match[0].length;
    }

    calcPos += matchLength;
    // console.log(`calcPos ${calcPos}`);

    if (calcPos >= pos + 1) {
      let masksetHint = "";
      if (maskset && maskset.tests[pos]) {
        const filteredPlaceholders = Object.keys(opts.placeholder).filter(
          (value) => {
            for (let i = match.index - 1; i < calcPos; i++) {
              if (value === `${i}'${maskset.tests[pos][0].match.placeholder}`) {
                return true;
              }
            }
            return false;
          }
        );

        masksetHint =
          filteredPlaceholders.length > 0
            ? opts.placeholder[filteredPlaceholders[0]]
            : maskset.tests[pos][0].match.placeholder;
      }
      // console.log(masksetHint);
      if (match[0].indexOf(masksetHint) !== -1) {
        // console.log(`match ${masksetHint} ${calcPos} >= ${pos + 1}`);
        targetMatch = match;
        match = getTokenizer(opts).exec(opts.inputFormat);
        break;
      } else {
        // console.log(`no match ${masksetHint} ${calcPos} >= ${pos + 1}`);
      }
    }
  }
  return {
    targetMatchIndex: calcPos - matchLength,
    nextMatch: match,
    targetMatch
  };
}

export { datetime, registerDatetime };

const datetimeAlias = {
  mask: function (opts) {
    // do not allow numeric input in datetime alias
    opts.numericInput = false;

    // Merge user-provided i18n with defaults
    opts.i18n = mergeI18n(opts.i18n);

    opts.inputFormat = formatAlias[opts.inputFormat] || opts.inputFormat; // resolve possible formatAlias
    if (opts.repeat) {
      opts.repeat = parseInt(opts.repeat.toString());
      if (opts.repeat > 0) {
        let inputFormat = "";
        for (let i = 0; i < opts.repeat; i++) {
          inputFormat = inputFormat + opts.inputFormat;
        }
        opts.inputFormat = inputFormat;
        opts.repeat = 0;
      }
    }
    opts.displayFormat =
      formatAlias[opts.displayFormat] || opts.displayFormat || opts.inputFormat; // resolve possible formatAlias
    if (opts.displayFormat !== opts.inputFormat) {
      // Keep focus restoring the inputFormat mask without a generic focus hook.
      opts.showMaskOnFocus = true;
    }
    opts.outputFormat =
      formatAlias[opts.outputFormat] || opts.outputFormat || opts.inputFormat; // resolve possible formatAlias
    // opts.placeholder = opts.placeholder !== "" ? opts.placeholder : opts.inputFormat.replace(/[[\]]/, "");
    opts.regex = parse(opts.inputFormat, undefined, opts);
    // console.log("inputFormat", opts.regex);
    opts.min = analyseMask(opts.min, opts.inputFormat, opts);
    opts.max = analyseMask(opts.max, opts.inputFormat, opts);
    return null; // migrate to regex mask
  },
  placeholder: "", // set default as none (~ auto); when a custom placeholder is passed it will be used
  inputFormat: "isoDateTime", // format used to input the date
  displayFormat: null, // visual format when the input looses focus
  outputFormat: null, // unmasking format
  min: null, // needs to be in the same format as the inputfornat
  max: null, // needs to be in the same format as the inputfornat,
  skipOptionalPartCharacter: "",
  preValidation: function (
    buffer,
    pos,
    c,
    isSelection,
    opts,
    maskset,
    caretPos,
    strict
  ) {
    const inputmask = this;
    if (strict) return true;
    if (isNaN(c) && buffer[pos] !== c) {
      const tokenMatch = getTokenMatch.call(inputmask, pos, opts, maskset);
      if (
        tokenMatch.nextMatch &&
        tokenMatch.nextMatch[0] === c &&
        tokenMatch.targetMatch[0].length > 1
      ) {
        const validator = formatcodeRegex(
          formatcode(tokenMatch.targetMatch[0]),
          opts
        );
        if (new RegExp(validator).test("0" + buffer[pos - 1])) {
          buffer[pos] = buffer[pos - 1];
          buffer[pos - 1] = "0";
          return {
            fuzzy: true,
            buffer,
            refreshFromBuffer: { start: pos - 1, end: pos + 1 },
            pos: pos + 1
          };
        }
      }
    }
    return true;
  },
  postValidation: function (
    buffer,
    pos,
    c,
    currentResult,
    opts,
    maskset,
    strict,
    fromCheckval
  ) {
    const inputmask = this,
      { _buffer } = inputmask.maskset,
      posBegin = typeof pos === "object" ? pos.begin : pos,
      posEnd = typeof pos === "object" ? pos.end : pos,
      selectionReplace = posEnd - posBegin;
    pos = { begin: posBegin, end: posEnd };

    if (strict) return true;
    let tokenMatch, validator;
    if (currentResult === false) {
      // try some shifting
      tokenMatch = getTokenMatch.call(inputmask, pos.begin + 1, opts, maskset);
      if (
        tokenMatch.targetMatch &&
        tokenMatch.targetMatchIndex === pos.begin &&
        tokenMatch.targetMatch[0].length > 1 &&
        formatcode(tokenMatch.targetMatch[0]) !== undefined
      ) {
        validator = formatcodeRegex(
          formatcode(tokenMatch.targetMatch[0]),
          opts
        );
      } else {
        tokenMatch = getTokenMatch.call(
          inputmask,
          pos.begin + 2,
          opts,
          maskset
        );
        if (
          tokenMatch.targetMatch &&
          tokenMatch.targetMatchIndex === pos.begin + 1 &&
          tokenMatch.targetMatch[0].length > 1 &&
          formatcode(tokenMatch.targetMatch[0]) !== undefined
        ) {
          validator = formatcodeRegex(
            formatcode(tokenMatch.targetMatch[0]),
            opts
          );
        }
      }
      if (validator !== undefined) {
        // correct position ~ pos in front of shifted targetMatch
        pos.begin = tokenMatch.targetMatchIndex;
        if (
          maskset.validPositions[pos.begin + 1] !== undefined &&
          new RegExp(validator).test(c + "0")
        ) {
          if (selectionReplace > 0) {
            // restore the template for the replaced selection and drop stale positions
            buffer.splice(
              pos.begin,
              selectionReplace,
              ..._buffer.slice(pos.begin, pos.begin + selectionReplace)
            );
            for (let i = pos.begin; i < pos.begin + selectionReplace; i++)
              delete maskset.validPositions[i];
          }
          buffer[pos.begin] = c;
          buffer[pos.begin + 1] = "0";
          currentResult = {
            // insert: [{pos: pos, c: "0"}, {pos: pos + 1, c: c}],
            pos: pos.begin + 2, // this will triggeer a refreshfrombuffer
            caret: pos.begin + 1
          };
        } else if (new RegExp(validator).test("0" + c)) {
          // remove selection and refill with _buffer template
          if (selectionReplace > 0) {
            buffer.splice(
              pos.begin,
              selectionReplace,
              ..._buffer.slice(pos.begin, pos.begin + selectionReplace)
            );
            for (let i = pos.begin; i < pos.begin + selectionReplace; i++)
              delete maskset.validPositions[i];
          }
          buffer[pos.begin] = "0";
          buffer[pos.begin + 1] = c;
          currentResult = {
            // insert: [{pos: pos, c: "0"}, {pos: pos + 1, c: c}],
            pos: pos.begin + 2 // this will triggeer a refreshfrombuffer
          };
        }
      }

      if (currentResult === false) return currentResult;
    }

    if (currentResult.fuzzy) {
      buffer = currentResult.buffer;
      pos = { begin: currentResult.pos, end: currentResult.pos };
    }

    // full validate target
    tokenMatch = getTokenMatch.call(inputmask, pos.begin, opts, maskset);
    if (
      tokenMatch.targetMatch &&
      tokenMatch.targetMatch[0] &&
      formatcode(tokenMatch.targetMatch[0]) !== undefined
    ) {
      const fcode = formatcode(tokenMatch.targetMatch[0]);
      validator = formatcodeRegex(fcode, opts);
      const part = buffer.slice(
        tokenMatch.targetMatchIndex,
        tokenMatch.targetMatchIndex + tokenMatch.targetMatch[0].length
      );
      if (
        new RegExp(validator).test(part.join("")) === false &&
        tokenMatch.targetMatch[0].length === 2 &&
        maskset.validPositions[tokenMatch.targetMatchIndex] &&
        maskset.validPositions[tokenMatch.targetMatchIndex + 1]
      ) {
        if (pos.begin === tokenMatch.targetMatchIndex) {
          // first char of a 2-char group typed over a stale second char that
          // makes the combination invalid: clear the second position so it can
          // be typed freely instead of auto-correcting to "0" (issue #550)
          const tpl = getMaskTemplate.call(
            inputmask,
            false,
            1,
            undefined,
            true
          );
          delete maskset.validPositions[tokenMatch.targetMatchIndex + 1];
          buffer[tokenMatch.targetMatchIndex + 1] =
            tpl[tokenMatch.targetMatchIndex + 1];
        } else {
          const staleIdx = tokenMatch.targetMatchIndex + 1;
          const stalePos =
            cloneTestEntry(maskset.validPositions[staleIdx]) || {};
          stalePos.input = "0";
          maskset.validPositions[staleIdx] = stalePos;
        }
      }
      if (fcode[2] == "year") {
        // Clear the rest of the year while it is being retyped, so a half typed year does not
        // keep validating against the previous digits. Bounded to the year token: running to
        // buffer.length wiped every segment behind it, and splicing shifted those positions
        // down instead of clearing them.
        const _buffer = getMaskTemplate.call(
            inputmask,
            false,
            1,
            undefined,
            true
          ),
          yearEnd =
            tokenMatch.targetMatchIndex + tokenMatch.targetMatch[0].length;
        for (let i = pos.begin + 1; i < yearEnd; i++) {
          buffer[i] = _buffer[i];
          delete maskset.validPositions[i];
        }
      }
    }

    let result = currentResult;
    const dateParts = analyseMask.call(
      inputmask,
      buffer.join(""),
      opts.inputFormat,
      opts
    );
    if (result && !isNaN(dateParts.date.getTime())) {
      // check for a valid date ~ an invalid date returns NaN which isn't equal
      const yearStart = getYearToken(tokenMatch, opts),
        bounded =
          yearStart !== undefined &&
          opts.min &&
          opts.max &&
          !isNaN(opts.min.date.getTime()) &&
          !isNaN(opts.max.date.getTime());

      let prefilled;
      // the bounded replay of the completed year runs with fromCheckval
      if (
        yearStart !== undefined &&
        currentResult.pos === yearStart + 1 &&
        (!bounded || !fromCheckval)
      ) {
        prefilled = prefillYear(dateParts, result, opts, yearStart, bounded);
        if (prefilled) result = prefilled;
      }
      result = isValidDate.call(inputmask, dateParts, result, opts);
      const inRange = isDateInRange(
        dateParts,
        result,
        opts,
        maskset,
        fromCheckval
      );
      const shortYearPrefix =
        inRange === false &&
        result &&
        bounded &&
        !fromCheckval &&
        currentResult.pos === yearStart
          ? getShortYearPrefix(c, opts)
          : undefined;
      result = shortYearPrefix === undefined ? inRange : result;
      if (shortYearPrefix !== undefined) {
        result.insert = shortYearPrefix.split("").map((digit, i) => ({
          pos: yearStart + i,
          c: digit,
          fromIsValid: true
        }));
        result.pos = yearStart + 2;
        return result;
      }
      if (prefilled && result) return result;
    }

    if (pos !== undefined && result && currentResult.pos !== pos.begin) {
      return {
        buffer: parse(opts.inputFormat, dateParts, opts).split(""),
        refreshFromBuffer: { start: pos.begin, end: currentResult.pos },
        pos:
          currentResult.caret !== undefined
            ? currentResult.caret
            : currentResult.pos // correct caret position
      };
    }

    return result;
  },

  onBeforeWrite: function (e, buffer, caretPos, opts) {
    if (
      opts.displayFormat !== opts.inputFormat &&
      e &&
      e.type === "blur" &&
      buffer.length > 0
    ) {
      const inputmask = this,
        maskedValue = buffer.join(""),
        dateParts = analyseMask.call(
          inputmask,
          maskedValue,
          opts.inputFormat,
          opts
        ),
        displayValue = parse(opts.displayFormat, dateParts, opts);
      buffer.splice(0, buffer.length, ...displayValue);
      if (inputmask.undoValue === maskedValue)
        inputmask.undoValue = displayValue;
    }
  },
  onKeyDown: function (e, buffer, caretPos, opts) {
    const input = this;
    if (e.ctrlKey && e.key === keys.ArrowRight) {
      input.inputmask._valueSet(importDate(new Date(), opts));
      $(input).trigger("setvalue");
    }
  },
  onUnMask: function (maskedValue, unmaskedValue, opts) {
    const inputmask = this;
    return unmaskedValue
      ? parse(
          opts.outputFormat,
          analyseMask.call(inputmask, maskedValue, opts.inputFormat, opts),
          opts
        )
      : unmaskedValue;
  },
  casing: "follow",
  onBeforeMask: function (initialValue, opts) {
    if (Object.prototype.toString.call(initialValue) === "[object Date]") {
      initialValue = importDate(initialValue, opts);
    } else if (isEpochTimestamp(initialValue)) {
      // epoch timestamp in milliseconds, formatted in local time like a Date
      initialValue = importDate(new Date(initialValue), opts);
    } else if (
      typeof initialValue === "string" &&
      opts.outputFormat !== opts.inputFormat
    ) {
      // accept whole values written in the outputFormat (e.g. by a datepicker
      // setting input.value natively) next to values already in the inputFormat;
      // the value is converted only when it unmistakeably matches a format
      const matches = (dateParts, format) =>
          dateParts !== undefined &&
          !isNaN(dateParts.date.getTime()) &&
          parse(format, dateParts, opts) === initialValue,
        inFormat = analyseMask.call(this, initialValue, opts.inputFormat, opts);

      if (!matches(inFormat, opts.inputFormat)) {
        const outFormat = analyseMask(initialValue, opts.outputFormat, opts);
        if (matches(outFormat, opts.outputFormat))
          initialValue = importDate(outFormat.date, opts);
      }
    }

    return initialValue;
  },
  insertMode: false,
  insertModeToggle: false, // insertMode is fixed for date/datetime - don't let the INSERT key flip it
  insertModeVisual: false,
  shiftPositions: false,
  keepStatic: false,
  inputmode: "numeric",
  prefillYear: true // Allows to disable prefill for datetime year.
};

// Export helper functions for UMD bundle
export function setAMPM(value) {
  const hours = this.getHours();
  if (value.toLowerCase().includes("p")) {
    // 12 PM is already noon; adding 12 would roll the date to the next day at 00:xx
    if (hours < 12) this.setHours(hours + 12);
  } else if (value.toLowerCase().includes("a") && hours >= 12) {
    this.setHours(hours - 12);
  }
}

export function getAMPM() {
  const date = this;
  let hours = date.getHours();
  hours = hours || 12;
  return hours >= 12 ? "PM" : "AM";
}

export function getTimeZoneAbbreviated() {
  // not perfect, but ok for now
  const date = this;
  let { 1: tz } = date.toString().match(/\((.+)\)/);
  if (tz.includes(" ")) {
    tz = tz.replace("-", " ").toUpperCase();
    tz = tz
      .split(" ")
      .map(([first]) => first)
      .join("");
  }
  return tz;
}

function datetime(options) {
  return $.extend(true, {}, datetimeAlias, options);
}

function registerDatetime() {
  $.extend(true, aliases, {
    datetime: datetime()
  });
}
