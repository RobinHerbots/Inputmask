import { cloneTestEntry } from "./clone.js";
import { DEFAULT_PLACEHOLDER } from "./definitions";
import { keys } from "./keycode.js";
import {
  determineLastRequiredPosition,
  determineNewCaretPosition,
  getBuffer,
  resetMaskSet,
  caret,
  getBufferTemplate
} from "./positioning";
import {
  casing,
  isMask,
  seekNext,
  seekPrevious,
  determineTestTemplate,
  getDecisionTaker,
  getPlaceholder,
  getTest,
  getTests,
  getTestTemplate,
  getMaskTemplate,
  getLastValidPosition
} from "./rule-engine.js";

export {
  alternate,
  isComplete,
  isSelection,
  isValid,
  revalidateMask,
  handleRemove,
  refreshFromBuffer,
  processKeypress,
  handleRemoveKey,
  writeBuffer
};

// tobe put on prototype?
function alternate(
  maskPos,
  c,
  strict,
  fromIsValid,
  rAltPos,
  selection,
  preferStaticInput = false
) {
  // pos == true => generalize
  const inputmask = this,
    opts = this.opts,
    maskset = inputmask.maskset;

  if (!inputmask.hasAlternator) return false;

  // shallow snapshot: cached test lists are immutable, alternating replaces
  // maskset.tests[pos] instead of mutating the list
  const validPsClone = maskset.validPositions.slice(),
    tstClone = { ...maskset.tests };
  let lastAlt,
    alternation,
    isValidRslt = false,
    returnRslt = false,
    altPos,
    prevAltPos,
    i,
    validPos,
    decisionPos,
    lAltPos =
      rAltPos !== undefined ? rAltPos : getLastValidPosition.call(inputmask),
    nextPos,
    input,
    begin,
    end;

  if (selection) {
    begin = selection.begin;
    end = selection.end;
    if (selection.begin > selection.end) {
      begin = selection.end;
      end = selection.begin;
    }
  }

  if (lAltPos === -1 && rAltPos === undefined) {
    // do not recurse when already passed the beginning
    lastAlt = 0;
    prevAltPos = getTest.call(inputmask, lastAlt);
    alternation = prevAltPos.alternation;
  } else {
    // find last modified alternation
    for (; lAltPos >= 0; lAltPos--) {
      altPos =
        lAltPos === 0
          ? getTest.call(inputmask, 0)
          : maskset.validPositions[lAltPos];
      if (altPos && altPos.alternation !== undefined) {
        if (
          lAltPos <= (maskPos || 0) &&
          prevAltPos &&
          prevAltPos.locator[altPos.alternation] !==
            altPos.locator[altPos.alternation]
        ) {
          break;
        }
        lastAlt = lAltPos;
        alternation = altPos.alternation;
        prevAltPos = altPos;
      }
    }
  }

  if (alternation !== undefined) {
    decisionPos = parseInt(lastAlt);
    maskset.excludes[decisionPos] = maskset.excludes[decisionPos] || [];
    // generalize
    if (maskPos !== true && preferStaticInput !== true) {
      maskset.excludes[decisionPos].push(
        getDecisionTaker(prevAltPos) + ":" + prevAltPos.alternation
      );
    }

    const validInputs = [];
    let resultPos = -1;
    for (
      i = decisionPos;
      decisionPos < getLastValidPosition.call(inputmask, undefined, true) + 1;
      i++
    ) {
      if (resultPos === -1 && maskPos <= i && c !== undefined) {
        validInputs.push(c);
        resultPos = validInputs.length - 1;
      }
      validPos = maskset.validPositions[decisionPos];
      if (
        validPos &&
        validPos.generatedInput !== true &&
        (decisionPos !== 0 ||
          validPos.input !== opts.skipOptionalPartCharacter) &&
        (selection === undefined || i < begin || i >= end)
      ) {
        validInputs.push(validPos.input);
      }
      // delete maskset.validPositions[i++];
      maskset.validPositions.splice(decisionPos, 1);
    }
    if (resultPos === -1 && c !== undefined) {
      validInputs.push(c);
      resultPos = validInputs.length - 1;
    }

    while (
      maskset.excludes[decisionPos] !== undefined &&
      maskset.excludes[decisionPos].length < 10
    ) {
      // maskset.tests[decisionPos] = undefined; //clear decisionPos
      maskset.tests = {}; // clear all
      resetMaskSet.call(inputmask, true); // clear getbuffer
      isValidRslt = true;
      nextPos = decisionPos - 1;
      const targetTemplate = getMaskTemplate.call(inputmask, true, 0);
      for (i = 0; i < validInputs.length; i++) {
        input = validInputs[i];
        // Replay matching static literals before seeking the next definition.
        let matchingStaticPos = -1;
        if (opts.numericInput !== true) {
          const nextDynamicPos = seekNext.call(
            inputmask,
            nextPos,
            false,
            false
          );
          for (
            let staticPos = nextPos + 1;
            staticPos < nextDynamicPos;
            staticPos++
          ) {
            const test = getTest.call(inputmask, staticPos);
            if (test.match.static && test.match.def === input) {
              matchingStaticPos = staticPos;
              break;
            }
          }
        }
        if (matchingStaticPos !== -1) {
          nextPos = matchingStaticPos;
        } else if (
          targetTemplate[nextPos + 1] === input &&
          opts.numericInput !== true
        ) {
          nextPos++;
        } else if (nextPos === -1 && i === 0 && opts.digitsOptional === false) {
          nextPos = determineNewCaretPosition.call(
            inputmask,
            {
              begin: nextPos,
              end: nextPos
            },
            false,
            opts.positionCaretOnClick
          ).begin;

          // console.log("nextPos " + nextPos);
        } else if (
          i === 0 ||
          returnRslt.caretPos !== undefined ||
          opts.insertMode === false
        ) {
          nextPos = seekNext.call(inputmask, nextPos);
        } else {
          nextPos = getLastValidPosition.call(inputmask, nextPos, true) + 1;
        }

        // nextPos = translatePosition.call(inputmask, nextPos);
        if (
          !(isValidRslt = isValid.call(
            inputmask,
            nextPos,
            input,
            false,
            fromIsValid,
            validInputs.length - i
          ))
        ) {
          // if (isComplete.call(inputmask, getBuffer.call(inputmask))) {
          // isValidRslt = returnRslt; // keep previous result if any
          // }
          break;
        }
        // With numericInput, isValid can seat the input past the position we
        // offered - the first position is static when there is a suffix, and
        // there is the radix dance - so continue from the position it reports
        // rather than from the guess, or the next input is inserted in front
        // of this one instead of after it. Without it the offered position
        // stands, because the reported one is not always where the input was
        // seated: a datetime correction reports the position after the field
        // it corrected.
        if (opts.numericInput && isValidRslt.pos !== undefined) {
          nextPos = isValidRslt.pos;
        }
        if (i === resultPos) {
          returnRslt = isValidRslt;
        }
        if (maskPos === true && isValidRslt) {
          // return validposition on generalise
          returnRslt = { caretPos: i };
        }
      }

      if (!isValidRslt) {
        resetMaskSet.call(inputmask);
        prevAltPos = getTest.call(inputmask, decisionPos); // get the current decisionPos to exclude ~ needs to be before restoring the initial validation
        // reset & revert (copy: execution continues and mutates the live array below)
        maskset.validPositions = validPsClone.slice();
        maskset.tests = { ...tstClone }; // refresh tests after possible alternating
        returnRslt = false;
        if (maskset.excludes[decisionPos]) {
          if (prevAltPos.alternation != null) {
            const decisionTaker = getDecisionTaker(prevAltPos);
            if (
              maskset.excludes[decisionPos].indexOf(
                decisionTaker + ":" + prevAltPos.alternation
              ) !== -1
            ) {
              returnRslt = alternate.call(
                inputmask,
                maskPos,
                c,
                strict,
                fromIsValid,
                decisionPos - 1,
                selection,
                preferStaticInput
              );
              break;
            }
            maskset.excludes[decisionPos].push(
              decisionTaker + ":" + prevAltPos.alternation
            );
            for (
              i = decisionPos;
              i < getLastValidPosition.call(inputmask, undefined, true) + 1;
              i++
            )
              maskset.validPositions.splice(decisionPos);
          } else delete maskset.excludes[decisionPos];
        } else {
          // latest alternation
          returnRslt = alternate.call(
            inputmask,
            maskPos,
            c,
            strict,
            fromIsValid,
            decisionPos - 1,
            selection,
            preferStaticInput
          );
          break;
        }
      } else {
        break;
      }
    }
  }

  // reset alternation excludes
  if (!returnRslt || opts.keepStatic !== false) {
    delete maskset.excludes[decisionPos];
  }
  if (!returnRslt) {
    maskset.validPositions = validPsClone;
    maskset.tests = { ...tstClone }; // refresh tests after possible alternating
  }
  return returnRslt;
}

// tobe put on prototype?
function handleRemove(input, c, pos, strict, fromIsValid) {
  const inputmask = this,
    maskset = this.maskset,
    opts = this.opts;

  if (opts.numericInput || inputmask.isRTL) {
    if (c === keys.Backspace) {
      c = keys.Delete;
    } else if (c === keys.Delete) {
      c = keys.Backspace;
    }

    if (inputmask.isRTL) {
      const pend = pos.end;
      pos.end = pos.begin;
      pos.begin = pend;
    }
  }

  if (
    opts.numericInput &&
    c === keys.Backspace &&
    pos.begin === 0 &&
    pos.end === 0 &&
    isMask.call(inputmask, 0, true, true)
  ) {
    pos.end = 1;
  }

  const lvp = getLastValidPosition.call(inputmask, undefined, true);
  if (pos.end >= getBuffer.call(inputmask).length && lvp >= pos.end) {
    // handle numeric negate symbol offset, due to  dynamic jit masking
    pos.end = lvp + 1;
  }

  if (c === keys.Backspace) {
    if (pos.end - pos.begin < 1) {
      pos.begin = seekPrevious.call(inputmask, pos.begin);
    }
  } else if (c === keys.Delete) {
    if (pos.begin === pos.end) {
      pos.end = isMask.call(inputmask, pos.end, true, true)
        ? pos.end + 1
        : seekNext.call(inputmask, pos.end) + 1;
    }
  }
  let offset;
  if ((offset = revalidateMask.call(inputmask, pos)) !== false) {
    if (
      (strict !== true && opts.keepStatic !== false) ||
      (opts.regex !== null &&
        getTest.call(inputmask, pos.begin).match.def.indexOf("|") !== -1)
    ) {
      // TODO NEEDS BETTER CHECK WHEN TO ALTERNATE  ~ opts regex isn"t good enough
      alternate.call(inputmask, true);
    }

    if (getLastValidPosition.call(inputmask) === -1) {
      // full clear: reset the tests cache so dynamic mask definitions
      // (numeric radix/negation) don't leave a stale residue in the template #2890
      resetMaskSet.call(inputmask, false);
    }

    if (strict !== true) {
      pos.begin = c === keys.Delete ? pos.begin + offset : pos.begin;
      maskset.p = determineNewCaretPosition.call(
        inputmask,
        {
          begin: pos.begin,
          end: pos.begin
        },
        false,
        opts.insertMode === false && c === keys.Backspace ? "none" : undefined
      ).begin;
    }
  }
}

// tobe put on prototype?
function isComplete(buffer) {
  // return true / false / undefined (repeat *)
  const inputmask = this,
    opts = this.opts,
    maskset = this.maskset;

  if (typeof opts.isComplete === "function")
    return opts.isComplete(buffer, opts);
  if (opts.repeat === "*") return undefined;

  if (maskset.wholeRegex) {
    // a regex mask is complete when its full-string regex matches the value
    // with placeholder-only positions omitted
    // A regex mask carries the prototype placeholder on its dynamic tests, but a
    // static one has none ~ getPlaceholder hands back its own definition there,
    // which is not what an untouched position shows.
    const phChar = (i) =>
      typeof opts.placeholder === "string"
        ? opts.placeholder.charAt(i % opts.placeholder.length)
        : typeof opts.placeholder === "object"
          ? getPlaceholder.call(
              inputmask,
              i,
              getTestTemplate.call(inputmask, i).match
            )
          : DEFAULT_PLACEHOLDER;
    let filledValue = "";
    for (let i = 0; i < buffer.length; i++) {
      if (maskset.validPositions[i] !== undefined || buffer[i] !== phChar(i)) {
        filledValue += buffer[i];
      }
    }
    return maskset.wholeRegex.test(filledValue);
  }
  let complete = false;
  const lrp = determineLastRequiredPosition.call(inputmask, true),
    aml = lrp.l; // seekPrevious.call(inputmask, lrp.l);

  if (
    lrp.def === undefined ||
    lrp.def.newBlockMarker ||
    lrp.def.optionality ||
    lrp.def.optionalQuantifier
  ) {
    complete = true;
    for (let i = 0; i <= aml; i++) {
      const test = getTestTemplate.call(inputmask, i).match;
      if (
        (test.static !== true &&
          maskset.validPositions[i] === undefined &&
          (test.optionality === false ||
            test.optionality === undefined ||
            (test.optionality && test.newBlockMarker === false) ||
            // an optional position in the same optional block as the last valid
            // position is required ~ the optional block is entered
            (test.optionality && test.optionality - lrp.lvOptionality < 1)) &&
          (test.optionalQuantifier === false ||
            test.optionalQuantifier === undefined)) ||
        (test.static === true &&
          test.def !== "" &&
          buffer[i] !== getPlaceholder.call(inputmask, i, test))
      ) {
        complete = false;
        break;
      }
    }
  }

  return complete;
}

function isSelection(posObj) {
  const inputmask = this,
    opts = this.opts,
    insertModeOffset = opts.insertMode ? 0 : 1;
  return inputmask.isRTL
    ? posObj.begin - posObj.end > insertModeOffset
    : posObj.end - posObj.begin > insertModeOffset;
}

// tobe put on prototype?
function isValid(
  pos,
  c,
  strict,
  fromIsValid,
  fromAlternate,
  validateOnly,
  fromCheckval
) {
  // strict true ~ no correction or autofill
  const inputmask = this,
    opts = this.opts,
    maskset = inputmask.maskset;

  strict = strict === true; // always set a value to strict to prevent possible strange behavior in the extensions

  let maskPos = pos;
  if (pos.begin !== undefined) {
    // position was a position object - used to handle a delete by typing over a selection
    maskPos = inputmask.isRTL ? pos.end : pos.begin;
  }

  function processCommandObject(commandObj) {
    if (commandObj !== undefined) {
      if (commandObj.remove !== undefined) {
        // remove position(s)
        if (!Array.isArray(commandObj.remove))
          commandObj.remove = [commandObj.remove];
        commandObj.remove
          .sort(function (a, b) {
            return inputmask.isRTL ? a.pos - b.pos : b.pos - a.pos;
          })
          .forEach(function (lmnt) {
            revalidateMask.call(inputmask, { begin: lmnt, end: lmnt + 1 });
          });
        commandObj.remove = undefined;
      }
      if (commandObj.insert !== undefined) {
        // insert position(s)
        if (!Array.isArray(commandObj.insert))
          commandObj.insert = [commandObj.insert];
        commandObj.insert
          .sort(function (a, b) {
            return inputmask.isRTL ? b.pos - a.pos : a.pos - b.pos;
          })
          .forEach(function (lmnt) {
            if (lmnt.c !== "") {
              isValid.call(
                inputmask,
                lmnt.pos,
                lmnt.c,
                lmnt.strict !== undefined ? lmnt.strict : true,
                lmnt.fromIsValid !== undefined ? lmnt.fromIsValid : fromIsValid
              );
            }
          });
        commandObj.insert = undefined;
      }

      if (commandObj.refreshFromBuffer && commandObj.buffer) {
        const refresh = commandObj.refreshFromBuffer;
        refreshFromBuffer.call(
          inputmask,
          refresh === true ? refresh : refresh.start,
          refresh.end,
          commandObj.buffer
        );
        commandObj.refreshFromBuffer = undefined;
      }

      if (commandObj.rewritePosition !== undefined) {
        maskPos = commandObj.rewritePosition;
        // commandObj.rewritePosition = undefined;
        commandObj = true; // see prevalidation in isValid
      }
    }
    return commandObj;
  }

  function _isValid(position, c, strict) {
    let rslt = false;
    getTests.call(inputmask, position).every(function (tst, ndx) {
      const test = tst.match;
      // make sure the buffer is set and correct; a validateOnly mask is one
      // character class at every position, so its tests never read the buffer
      // and the forced refresh is a pure O(n) rebuild per test entry
      if (opts.validateOnly !== true || maskset.positionIndependent !== true) {
        getBuffer.call(inputmask, true);
      }
      if (
        test.jit &&
        maskset.validPositions[seekPrevious.call(inputmask, position)] ===
          undefined
      ) {
        // ignore if jit is not desirable
        rslt = false;
      } else {
        // return is false or a json object => { pos: ??, c: ??} or true
        if (test.displayChar !== undefined && c === test.displayChar) {
          // display char (re-read from a masked value): restore the native input when available
          const cached = inputmask._displayValueCache
            ? inputmask._displayValueCache[position]
            : undefined;
          rslt = {
            c:
              cached !== undefined && cached.input !== undefined
                ? cached.input
                : c,
            pos: position
          };
        } else {
          rslt =
            test.fn != null
              ? test.fn.test(
                  c,
                  maskset,
                  position,
                  strict,
                  opts,
                  isSelection.call(inputmask, pos)
                )
              : (c === test.def || c === opts.skipOptionalPartCharacter) &&
                  test.def !== "" // non mask
                ? {
                    c:
                      getPlaceholder.call(inputmask, position, test, true) ||
                      test.def,
                    pos: position
                  }
                : false;
        }
      }
      if (rslt !== false) {
        let elem = rslt.c !== undefined ? rslt.c : c,
          validatedPos = position;
        elem =
          elem === opts.skipOptionalPartCharacter && test.static === true
            ? getPlaceholder.call(inputmask, position, test, true) || test.def
            : elem;

        rslt = processCommandObject(rslt);

        if (rslt !== true && rslt.pos !== undefined && rslt.pos !== position) {
          // their is a position offset
          validatedPos = rslt.pos;
        }

        if (rslt !== true && rslt.pos === undefined && rslt.c === undefined) {
          return false; // breakout if nothing to insert
        }

        if (
          revalidateMask.call(
            inputmask,
            pos,
            {
              ...tst,
              input: casing.call(inputmask, elem, test, validatedPos)
            },
            fromIsValid,
            validatedPos
          ) === false
        ) {
          rslt = false;
        }
        return false; // break from loop
      }

      return true;
    });
    return rslt;
  }

  // validates on a position behind maskPos and fills up what is in between
  function _isValidFurther(nPos) {
    const rslt = _isValid(nPos, c, strict);
    if (rslt === false) return false;
    const newPos = rslt.pos !== undefined ? rslt.pos : nPos,
      trackback =
        // a command object doesn't have to insert something
        maskset.validPositions[newPos] !== undefined &&
        trackbackPositions.call(inputmask, maskPos, newPos);
    maskPos = nPos;
    return trackback || rslt;
  }

  let result = true,
    branchSpecificStaticMismatch = false,
    preferredStaticAlternation,
    preferredStaticBranches;
  const positionsClone = maskset.validPositions.slice(); // snapshot currentPositions (shallow: entries are never mutated in place during a validation pass)

  if (
    opts.keepStatic === false &&
    maskset.excludes[maskPos] !== undefined &&
    fromAlternate !== true &&
    typeof fromAlternate !== "number" &&
    fromIsValid !== true
  ) {
    for (let i = maskPos; i < (inputmask.isRTL ? pos.begin : pos.end); i++) {
      if (maskset.excludes[i] !== undefined) {
        maskset.excludes[i] = undefined;
        delete maskset.tests[i];
      }
    }
  }

  if (
    typeof opts.preValidation === "function" &&
    fromIsValid !== true &&
    validateOnly !== true
  ) {
    result = opts.preValidation.call(
      inputmask,
      getBuffer.call(inputmask),
      maskPos,
      c,
      isSelection.call(inputmask, pos),
      opts,
      maskset,
      pos,
      strict || typeof fromAlternate === "number"
    );
    result = processCommandObject(result);
  }
  if (result === true) {
    // preValidation result
    const searchFurther =
        (!strict || fromIsValid === true) && validateOnly !== true,
      // typing over a selection starts at the same position as in an empty
      // field, unless preValidation rewrote the position
      first =
        searchFurther && maskPos === pos.begin
          ? seekEditable.call(inputmask, maskPos, pos.end)
          : maskPos;
    result = first > maskPos && _isValidFurther(first);
    if (result === false) result = _isValid(maskPos, c, strict);
    if (searchFurther && result === false) {
      const currentPosValid = maskset.validPositions[maskPos];
      if (
        currentPosValid &&
        currentPosValid.match.static === true &&
        (currentPosValid.match.def === c ||
          c === opts.skipOptionalPartCharacter)
      ) {
        result = {
          caret: seekNext.call(inputmask, maskPos)
        };
      } else {
        // A character matching another branch's later literal must select that
        // branch instead of being consumed by the current branch.
        if (inputmask.hasAlternator) {
          const staticAlternatives = new Map();
          getTests.call(inputmask, maskPos).forEach(function (test) {
            if (test.match.static && test.alternation !== undefined) {
              const alternatives = staticAlternatives.get(test.alternation) || {
                branches: new Set(),
                definitions: new Set()
              };
              String(test.locator[test.alternation])
                .split(",")
                .forEach((branch) => alternatives.branches.add(branch));
              alternatives.definitions.add(test.match.def);
              staticAlternatives.set(test.alternation, alternatives);
            }
          });
          const nextPosition = seekNext.call(
            inputmask,
            maskPos,
            false,
            maskPos !== 0
          );
          branchSpecificStaticMismatch = Array.from(
            staticAlternatives.entries()
          ).some(([alternation, { branches, definitions }]) => {
            if (branches.size < 2 || definitions.size < 2) return false;
            const matchingBranches = new Set();
            branches.forEach((branch) => {
              for (
                let futurePos = maskPos + 1;
                futurePos <= nextPosition;
                futurePos++
              ) {
                const branchTests = getTests
                  .call(inputmask, futurePos)
                  .filter((test) =>
                    String(test.locator[alternation])
                      .split(",")
                      .includes(branch)
                  );
                if (branchTests.some((test) => !test.match.static)) break;
                if (
                  branchTests.some(
                    (test) => test.match.static && test.match.def === c
                  )
                ) {
                  matchingBranches.add(branch);
                  break;
                }
              }
            });
            if (matchingBranches.size > 0) {
              preferredStaticAlternation = alternation;
              preferredStaticBranches = matchingBranches;
              return true;
            }
            return false;
          });
        }
        if (
          opts.insertMode ||
          maskset.validPositions[seekNext.call(inputmask, maskPos)] ===
            undefined ||
          pos.end > maskPos
        ) {
          // does the input match on a further position?
          let skip = false;
          if (
            maskset.jitOffset[maskPos] &&
            maskset.validPositions[seekNext.call(inputmask, maskPos)] ===
              undefined
          ) {
            result = isValid.call(
              inputmask,
              maskPos + maskset.jitOffset[maskPos],
              c,
              true,
              true
            );
            if (result !== false) {
              if (fromAlternate !== true && typeof fromAlternate !== "number")
                result.caret = maskPos;
              skip = true;
            }
          }
          if (pos.end > maskPos) {
            maskset.validPositions[maskPos] = undefined;
          }
          if (
            !skip &&
            !branchSpecificStaticMismatch &&
            !isMask.call(inputmask, maskPos, opts.keepStatic && maskPos === 0)
          ) {
            for (
              let nPos = maskPos + 1,
                snPos = seekNext.call(inputmask, maskPos, false, maskPos !== 0);
              nPos <= snPos;
              nPos++
            ) {
              // if (!isMask(nPos, true)) {
              // 	continue;
              // }
              if (nPos === first) continue; // already rejected
              result = _isValidFurther(nPos);
              if (result !== false) break;
            }
          }
        }
      }
    }

    if (
      inputmask.hasAlternator &&
      fromAlternate !== true &&
      typeof fromAlternate !== "number" &&
      !strict
    ) {
      fromAlternate = true; // stop possible loop
      if (result === false) {
        // try alternating when the validation fails
        if (
          branchSpecificStaticMismatch ||
          opts.keepStatic === true ||
          (isFinite(parseInt(opts.keepStatic)) && maskPos >= opts.keepStatic)
        ) {
          if (
            branchSpecificStaticMismatch &&
            preferredStaticAlternation !== undefined
          ) {
            let decisionPos = getLastValidPosition.call(inputmask);
            for (; decisionPos >= 0; decisionPos--) {
              const decisionTest =
                decisionPos === 0
                  ? getTest.call(inputmask, 0)
                  : maskset.validPositions[decisionPos];
              if (decisionTest?.alternation === preferredStaticAlternation) {
                break;
              }
            }
            if (decisionPos >= 0) {
              const availableBranches = new Set();
              getTests.call(inputmask, maskPos).forEach((test) => {
                if (
                  test.match.static &&
                  test.alternation === preferredStaticAlternation
                ) {
                  String(test.locator[preferredStaticAlternation])
                    .split(",")
                    .forEach((branch) => availableBranches.add(branch));
                }
              });
              const excludes = new Set(maskset.excludes[decisionPos] || []);
              availableBranches.forEach((branch) => {
                if (!preferredStaticBranches.has(branch)) {
                  excludes.add(`${branch}:${preferredStaticAlternation}`);
                }
              });
              maskset.excludes[decisionPos] = [...excludes];
            }
          }
          result = alternate.call(
            inputmask,
            maskPos,
            c,
            strict,
            fromIsValid,
            undefined,
            pos,
            branchSpecificStaticMismatch
          );
        }
      } else if (result === true) {
        // try alternating when the validation succeeds
        // selection clears an alternated keepstatic mask ~ #2189
        if (
          isSelection.call(inputmask, pos) &&
          maskset.tests[maskPos] &&
          maskset.tests[maskPos].length > 1 &&
          opts.keepStatic
        ) {
          // console.log("alternate 1");
          result = alternate.call(inputmask, true) || result;
        }
        // alternate by adding extra input in between
        else if (
          opts.numericInput !== true &&
          maskset.tests[maskPos] &&
          maskset.tests[maskPos].length > 1 &&
          getLastValidPosition.call(inputmask, undefined, true) > maskPos
        ) {
          // console.log("alternate 2");
          result = alternate.call(inputmask, true) || result;
        }
      }
    }

    if (result === true) {
      result = {
        pos: maskPos
      };
    }

    if (
      typeof opts.postValidation === "function" &&
      fromIsValid !== true &&
      validateOnly !== true
    ) {
      const postResult = opts.postValidation.call(
        inputmask,
        getBuffer.call(inputmask, true),
        pos,
        c,
        result,
        opts,
        maskset,
        strict,
        fromCheckval,
        fromAlternate
      );
      if (postResult !== undefined) {
        result = postResult === true ? result : postResult;
      }
    }
  }

  if (result && result.pos === undefined) {
    result.pos = maskPos;
  }

  if (result === false || validateOnly === true) {
    resetMaskSet.call(inputmask, true);
    // revert validation changes (copy: processCommandObject below may still mutate the live array)
    maskset.validPositions = positionsClone.slice();
  } else {
    trackbackPositions.call(inputmask, undefined, maskPos, true);
  }

  let endResult = processCommandObject(result);
  // console.log("returned result " + JSON.stringify(endResult));
  if (inputmask.maxLength !== undefined) {
    const buffer = getBuffer.call(inputmask);
    if (buffer.length > inputmask.maxLength && !fromIsValid) {
      resetMaskSet.call(inputmask, true);
      maskset.validPositions = positionsClone; // revert validation changes
      endResult = false;
    }
  }
  return endResult;
}

// tobe put on prototype?
function positionCanMatchDefinition(pos, testDefinition, opts) {
  const inputmask = this,
    maskset = this.maskset;

  let valid = false;
  const tests = getTests.call(inputmask, pos);
  for (let tndx = 0; tndx < tests.length; tndx++) {
    if (
      tests[tndx].match &&
      ((tests[tndx].match.nativeDef ===
        testDefinition.match[opts.shiftPositions ? "def" : "nativeDef"] &&
        (!opts.shiftPositions || !testDefinition.match.static)) ||
        tests[tndx].match.nativeDef === testDefinition.match.nativeDef ||
        (opts.regex &&
          !tests[tndx].match.static &&
          tests[tndx].match.fn.test(
            testDefinition.input,
            maskset,
            pos,
            false,
            opts
          )))
    ) {
      valid = true;
      break;
    } else if (
      tests[tndx].match &&
      tests[tndx].match.def === testDefinition.match.nativeDef
    ) {
      valid = undefined;
      break;
    }
  }
  if (valid === false) {
    if (maskset.jitOffset[pos] !== undefined) {
      valid = positionCanMatchDefinition.call(
        inputmask,
        pos + maskset.jitOffset[pos],
        testDefinition,
        opts
      );
    }
  }
  return valid;
}

// fill in best positions according the current input
function trackbackPositions(originalPos, newPos, fillOnly) {
  const inputmask = this,
    maskset = this.maskset;

  // console.log("trackbackPositions " + originalPos + " " + newPos);
  if (originalPos === undefined) {
    // find previous valid
    for (originalPos = newPos - 1; originalPos > 0; originalPos--) {
      if (maskset.validPositions[originalPos]) break;
    }
  }
  for (let ps = originalPos; ps < newPos; ps++) {
    if (
      maskset.validPositions[ps] === undefined &&
      !isMask.call(inputmask, ps, false)
    ) {
      const vp =
        ps === 0 ? getTest.call(inputmask, ps) : maskset.validPositions[ps - 1];
      if (vp) {
        const tests = getTests.call(inputmask, ps).slice();
        if (tests[tests.length - 1].match.def === "") tests.pop();
        let bestMatch = determineTestTemplate.call(inputmask, ps, tests),
          np;
        if (
          bestMatch &&
          (bestMatch.match.jit !== true ||
            (bestMatch.match.newBlockMarker === "master" &&
              (np = maskset.validPositions[ps + 1]) &&
              np.match.optionalQuantifier === true))
        ) {
          bestMatch = {
            ...bestMatch,
            input:
              getPlaceholder.call(inputmask, ps, bestMatch.match, true) ||
              bestMatch.match.def
          };
          bestMatch.generatedInput = true;
          revalidateMask.call(inputmask, ps, bestMatch, true);

          if (fillOnly !== true) {
            // revalidate the new position to update the locator value
            const cvpInput = maskset.validPositions[newPos].input;
            maskset.validPositions[newPos] = undefined;
            return isValid.call(inputmask, newPos, cvpInput, true, true);
          }
        }
      }
    }
  }
}

// tobe put on prototype?
function revalidateMask(pos, validTest, fromIsValid, validatedPos) {
  // console.log("revalidateMask " + fromIsValid);
  const inputmask = this,
    maskset = this.maskset,
    opts = this.opts;

  function IsEnclosedStatic(pos, valids, selection) {
    const posMatch = valids[pos];
    if (
      posMatch !== undefined &&
      posMatch.match.static === true &&
      posMatch.match.optionality !== true &&
      (valids[0] === undefined || valids[0].alternation === undefined)
    ) {
      const prevMatch =
          selection.begin <= pos - 1
            ? valids[pos - 1] &&
              valids[pos - 1].match.static === true &&
              valids[pos - 1]
            : valids[pos - 1],
        nextMatch =
          selection.end > pos + 1
            ? valids[pos + 1] &&
              valids[pos + 1].match.static === true &&
              valids[pos + 1]
            : valids[pos + 1];
      return prevMatch && nextMatch;
    }
    return false;
  }

  let offset = 0,
    begin = pos.begin !== undefined ? pos.begin : pos,
    end = pos.end !== undefined ? pos.end : pos,
    valid = true;
  if (pos.begin > pos.end) {
    begin = pos.end;
    end = pos.begin;
  }

  validatedPos = validatedPos !== undefined ? validatedPos : begin;
  if (
    fromIsValid === undefined &&
    (begin !== end ||
      (opts.insertMode && maskset.validPositions[validatedPos] !== undefined) ||
      validTest === undefined ||
      validTest.match.optionalQuantifier ||
      validTest.match.optionality)
  ) {
    // reposition & revalidate others
    const positionsClone = maskset.validPositions.slice(),
      lvp = getLastValidPosition.call(inputmask, undefined, true);
    let i;
    maskset.p = begin; // needed for alternated position after overtype selection

    const clearpos = isSelection.call(inputmask, pos) ? begin : validatedPos;
    if (lvp >= clearpos) {
      if (validTest === undefined) {
        for (i = lvp; i >= clearpos; i--) delete maskset.tests[i + 1];
      }
      maskset.validPositions.splice(clearpos, lvp - clearpos + 1);
    }

    let j = validatedPos,
      posMatch = j,
      t,
      canMatch,
      test;

    if (validTest) {
      maskset.validPositions[validatedPos] = cloneTestEntry(validTest);
      posMatch++;
      j++;
    }

    let replayStart = validTest ? end : end - 1;
    if (validTest && begin !== end) {
      const jitAnchor = Object.keys(maskset.jitOffset || {})
        .map((key) => parseInt(key, 10))
        .filter((key) => !isNaN(key))
        .sort((a, b) => a - b)[0];
      if (
        jitAnchor !== undefined &&
        maskset.jitOffset[jitAnchor] !== undefined
      ) {
        const newReplayStart = end + maskset.jitOffset[jitAnchor];
        for (let i = end; i < newReplayStart; i++) {
          const vp = positionsClone[i];
          if (vp !== undefined) {
            if (
              (vp.match.def === "+" || vp.match.def === "-") &&
              vp.input !== undefined
            ) {
              replayStart = i + 1;
            }
            break;
          }
        }
      }
    }

    for (i = replayStart; i <= lvp; i++) {
      if (
        (t = positionsClone[i]) !== undefined &&
        (opts.shiftPositions !== true || t.generatedInput !== true) &&
        (i >= end ||
          (i >= begin &&
            IsEnclosedStatic(i, positionsClone, {
              begin,
              end
            })))
      ) {
        while (
          ((test = getTest.call(inputmask, posMatch)), test.match.def !== "")
        ) {
          // loop needed to match further positions
          if (
            (canMatch = positionCanMatchDefinition.call(
              inputmask,
              posMatch,
              t,
              opts
            )) !== false ||
            t.match.def === "+"
          ) {
            // validated match //we still need some hackery for the + validator (numeric alias)
            if (t.match.def === "+") getBuffer.call(inputmask, true);
            const result = isValid.call(
              inputmask,
              posMatch,
              t.input,
              true, // t.match.def !== "+",
              true // t.match.def !== "+"
            );
            valid = result !== false;
            j = (result.pos || posMatch) + 1;
            if (!valid && canMatch) break;
          } else {
            valid = false;
          }
          if (valid) {
            if (validTest === undefined && t.match.static && i === pos.begin)
              offset++;
            break;
          }
          if (
            (!valid && getBuffer.call(inputmask), posMatch > maskset.maskLength)
          ) {
            break;
          }
          posMatch++;
        }
        if (getTest.call(inputmask, posMatch).match.def === "") {
          valid = false;
        }
        // restore position
        posMatch = j;
      }
      if (!valid) break;
    }
    if (!valid) {
      maskset.validPositions = positionsClone;
      resetMaskSet.call(inputmask, true);
      return false;
    }
  } else if (
    validTest &&
    getTest.call(inputmask, validatedPos).match.cd === validTest.match.cd
  ) {
    maskset.validPositions[validatedPos] = cloneTestEntry(validTest);
  }

  resetMaskSet.call(inputmask, true);
  return offset;
}

// tobe put on prototype?
function refreshFromBuffer(start, end, buffer) {
  const inputmask = this,
    maskset = this.maskset,
    opts = this.opts,
    $ = this.dependencyLib;
  // checkVal.call(inputmask, el, false, true, isRTL ? buffer.reverse() : buffer);
  let i, p;
  const skipOptionalPartCharacter = opts.skipOptionalPartCharacter,
    bffr = inputmask.isRTL ? buffer.slice().reverse() : buffer;
  opts.skipOptionalPartCharacter = "";
  if (start === true) {
    resetMaskSet.call(inputmask, false);
    start = 0;
    end = buffer.length;
    p = determineNewCaretPosition.call(
      inputmask,
      { begin: 0, end: 0 },
      false
    ).begin;
  } else {
    for (i = start; i < end; i++) {
      delete maskset.validPositions[i];
    }
    p = start;
  }

  const keypress = new $.Event("keypress");
  for (i = start; i < end; i++) {
    keypress.key = bffr[i].toString();
    inputmask.ignorable = false; // make sure ignorable is ignored ;-)
    const valResult = processKeypress.call(
      inputmask,
      keypress,
      true,
      false,
      false,
      p
    );
    if (valResult !== false && valResult !== undefined) {
      p = valResult.forwardPosition;
    }
  }

  opts.skipOptionalPartCharacter = skipOptionalPartCharacter;
}

// core keystroke evaluation ~ shared by the DOM keypress handler, checkVal and
// the headless session api. this = inputmask instance
function processKeypress(e, checkval, writeOut, strict, ndx) {
  const inputmask = this,
    opts = inputmask.opts,
    maskset = inputmask.maskset,
    input = inputmask.el;

  let c = e.key;
  if (c && c.length === 1 && !e.ctrlKey && !e.metaKey) {
    inputmask.ignorable = false;
  }

  if (
    checkval !== true &&
    !(e.ctrlKey && e.altKey && !inputmask.ignorable) &&
    (e.ctrlKey || e.metaKey || inputmask.ignorable)
  ) {
    return undefined;
  }

  if (!c) return undefined;

  // special treat the decimal separator
  // if ((k === 44 || k === 46) && e.location === 3 && opts.radixPoint !== "") k = opts.radixPoint.charCodeAt(0);
  const pos = checkval
    ? {
        begin: ndx,
        end: ndx
      }
    : caret.call(inputmask, input);
  let forwardPosition;

  // allow for character substitution
  if (!checkval) c = opts.substitutes[c] || c;
  maskset.writeOutBuffer = true;
  const valResult = isValid.call(
    inputmask,
    pos,
    c,
    strict,
    undefined,
    undefined,
    undefined,
    checkval
  );
  if (valResult !== false) {
    resetMaskSet.call(inputmask, true);
    forwardPosition =
      valResult.caret !== undefined
        ? valResult.caret
        : seekNext.call(
            inputmask,
            valResult.pos.begin ? valResult.pos.begin : valResult.pos
          );
    maskset.p = forwardPosition; // needed for checkval
  }

  forwardPosition =
    opts.numericInput && valResult.caret === undefined
      ? seekPrevious.call(inputmask, forwardPosition)
      : forwardPosition;
  if (writeOut !== false) {
    if (input) {
      setTimeout(function () {
        opts.onKeyValidation.call(input, c, valResult);
      }, 0);
    } else if (typeof opts.onKeyValidation === "function") {
      opts.onKeyValidation.call(inputmask, c, valResult);
    }
    if (maskset.writeOutBuffer && valResult !== false) {
      const buffer = getBuffer.call(inputmask);
      writeBuffer.call(
        inputmask,
        input,
        buffer,
        forwardPosition,
        e,
        checkval !== true
      );
    }
  }

  if (e && e.preventDefault) e.preventDefault();

  if (checkval) {
    if (valResult !== false) valResult.forwardPosition = forwardPosition;
    return valResult;
  }
  return valResult !== false ? valResult : false;
}

// Skip fixed characters so the 3 in +380(99) doesn't take a typed 3.
// In (+1|+380) the digit can select the prefix.
function seekEditable(begin, end) {
  if (this.isRTL || this.hasAlternator || this.opts.jitMasking !== false)
    return begin;

  for (let pos = begin; pos < end; pos++) {
    const tests = getTests.call(this, pos),
      match = tests[0].match;
    // the end of the mask, or a jit position, which needs the one before it
    if (match.def === "" || match.jit) break;
    // Multiple tests can mean an optional static, e.g. the 1 in [1]-99.
    if (tests.length > 1 || match.static !== true) return pos;
  }
  return begin;
}

// core backspace/delete handling ~ shared by the DOM keydown handler and the
// headless session api. this = inputmask instance
function handleRemoveKey(input, c, pos, e) {
  const inputmask = this;

  if (e && e.preventDefault) e.preventDefault(); // stop default action but allow propagation
  handleRemove.call(inputmask, input, c, pos);
  if (!inputmask.isRTL) {
    pos.begin = Math.max(
      seekEditable.call(inputmask, 0, Infinity),
      seekEditable.call(inputmask, pos.begin, pos.end)
    );
    pos.end = Math.max(pos.begin, pos.end);
  }
  const currentVal =
    input && input.inputmask
      ? input.inputmask._valueGet()
      : inputmask._valueGet();
  writeBuffer.call(
    inputmask,
    input,
    getBuffer.call(inputmask, true),
    pos,
    e,
    currentVal !== getBuffer.call(inputmask).join("")
  );
}

function writeBuffer(input, buffer, caretPos, event, triggerEvents) {
  let onBeforeWriteResult;
  const inputmask =
      (input && input.inputmask) || (input && input.maskset ? input : this),
    opts = inputmask.opts,
    $ = inputmask.dependencyLib;

  if (event && typeof opts.onBeforeWrite === "function") {
    //    buffer = buffer.slice(); //prevent uncontrolled manipulation of the internal buffer
    onBeforeWriteResult = opts.onBeforeWrite.call(
      inputmask,
      event,
      buffer,
      caretPos,
      opts
    );
    if (onBeforeWriteResult) {
      if (onBeforeWriteResult.refreshFromBuffer) {
        const refresh = onBeforeWriteResult.refreshFromBuffer;
        refreshFromBuffer.call(
          inputmask,
          refresh === true ? refresh : refresh.start,
          refresh.end,
          onBeforeWriteResult.buffer || buffer
        );
        buffer = getBuffer.call(inputmask, true);
      }
      if (caretPos !== undefined)
        caretPos =
          onBeforeWriteResult.caret !== undefined
            ? onBeforeWriteResult.caret
            : caretPos;
    }
  }
  inputmask._valueSet(buffer.join(""));
  if (
    caretPos !== undefined &&
    (event === undefined || event.type !== "blur")
  ) {
    // console.log(caretPos);
    caret.call(
      inputmask,
      input,
      caretPos,
      undefined,
      undefined,
      event !== undefined &&
        event.type === "keydown" &&
        (event.key === keys.Delete || event.key === keys.Backspace)
    );
  }
  if (input !== undefined && input.inputmask) {
    input.inputmask.writeBufferHook === undefined ||
      input.inputmask.writeBufferHook(caretPos);
  } else if (inputmask.writeBufferHook) {
    inputmask.writeBufferHook(caretPos);
  }
  if (triggerEvents === true && input !== undefined && input.nodeName) {
    const $input = $(input),
      nptVal = input.inputmask
        ? input.inputmask._valueGet()
        : inputmask._valueGet();
    if (input.inputmask) input.inputmask.skipInputEvent = true;
    $input.trigger("input");
    if (inputmask.undoValue !== nptVal) {
      inputmask.undoValue = nptVal;
      $input.trigger("change");
    }
    setTimeout(function () {
      // timeout needed for IE
      if (nptVal === getBufferTemplate.call(inputmask).join("")) {
        $input.trigger("cleared");
      } else if (isComplete.call(inputmask, buffer) === true) {
        $input.trigger("complete");
      }
    }, 0);
  }
  const result = {
    buffer,
    caret: caretPos,
    value: buffer.join(""),
    onBeforeWrite: onBeforeWriteResult
  };
  return event && event.type === "_checkval" ? onBeforeWriteResult : result;
}
