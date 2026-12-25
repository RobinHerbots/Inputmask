// Shared QUnit harness. The entry files (index.js, index.jquery.js,
// index.esm.js) decide which built bundle is under test and pass it in here;
// this module stays bundle-agnostic.
import qunit from "qunit";

import installFocusShim from "./focusShim.js";
import "./prototypeExtensions.js";
import simulator from "./simulator.js"; // inject globally for the simulator to detect inputeventonly
import testsAlternations from "./tests_alternations";
import testsAndroid from "./tests_android";
import testsAttributes from "./tests_attributes";
import testsBase from "./tests_base";
import testsDate from "./tests_date";
import testsDisplaychar from "./tests_displaychar";
import testsDynamic from "./tests_dynamic";
import testsEscape from "./tests_escape";
import testsFocus from "./tests_focus";
import testsFormatvalidate from "./tests_formatvalidate";
import testsInitialvalue from "./tests_initialvalue";
import testsInputeventonly from "./tests_inputeventonly";
import testsInsertmode from "./tests_insertmode";
import testsIp from "./tests_ip";
import testsJitmasking from "./tests_jitmasking";
import testsJqueryInputmask from "./tests_jquery_inputmask";
import testsKeepStatic from "./tests_keepStatic";
import testsMulti from "./tests_multi";
import testsNumeric from "./tests_numeric";
import testsNumericinput from "./tests_numericinput";
import testsOption from "./tests_option";
import testsOptional from "./tests_optional";
import testsPaste from "./tests_paste";
import testsPhone from "./tests_phone";
import testsRegex from "./tests_regex";
import testsSetvalue from "./tests_setvalue";

export default function registerTests(
  Inputmask,
  { jquery = false, label = "bundle" } = {}
) {
  const dependencyLib = Inputmask.dependencyLib;

  if (jquery) {
    // the jQuery UMD bundle takes its dependencyLib from the global jQuery
    window.jQuery = dependencyLib;
  }

  // android testing
  Inputmask.extendDefaults({
    inputEventOnly: false
  });

  window.Inputmask = Inputmask;

  // inject simulator code in the dependency library the tests use
  simulator(dependencyLib, Inputmask);

  // normalise focus/blur for pages without document focus (real mobile devices)
  installFocusShim();

  console.log(`[inputmask] testing ${label}`);

  // load tests
  if (qunit) {
    testsAlternations(qunit, Inputmask);
    testsAndroid(qunit, Inputmask);
    testsAttributes(qunit, Inputmask);
    testsBase(qunit, Inputmask);
    testsDate(qunit, Inputmask);
    testsDisplaychar(qunit, Inputmask);
    testsDynamic(qunit, Inputmask);
    testsEscape(qunit, Inputmask);
    testsFocus(qunit, Inputmask);
    testsFormatvalidate(qunit, Inputmask);
    testsInitialvalue(qunit, Inputmask);
    testsInputeventonly(qunit, Inputmask);
    testsInsertmode(qunit, Inputmask);
    testsIp(qunit, Inputmask);
    testsJitmasking(qunit, Inputmask);
    testsKeepStatic(qunit, Inputmask);
    testsMulti(qunit, Inputmask);
    testsNumeric(qunit, Inputmask);
    testsNumericinput(qunit, Inputmask);
    testsOption(qunit, Inputmask);
    testsOptional(qunit, Inputmask);
    testsPaste(qunit, Inputmask);
    testsPhone(qunit, Inputmask);
    testsRegex(qunit, Inputmask);
    testsSetvalue(qunit, Inputmask);

    // $.fn.inputmask only exists in the jQuery UMD lane
    if (jquery) {
      testsJqueryInputmask(qunit, window.jQuery, Inputmask);
    }
  }
}
