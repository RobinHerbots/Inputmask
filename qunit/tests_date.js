import { keys } from "../lib/core/keycode";

export default function (qunit, Inputmask) {
  const $ = Inputmask.dependencyLib;

  function pad(val, len) {
    val = String(val);
    len = len || 2;
    while (val.length < len) val = "0" + val;
    return val;
  }

  qunit.module("Date.Extensions - dd/MM/yyyy");
  qunit.test("valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");

    assert.equal(testmask.value, "23/03/1973", "Result " + testmask.value);
  });
  qunit.test("invalid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("abcdefghijklmnop");

    assert.equal(testmask.value, "", "Result " + testmask.value);
  });
  qunit.test("overtype valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, 0, "23/03/1973".length);
    $("#testmask").Type("04102017");

    assert.equal(testmask.value, "04/10/2017", "Result " + testmask.value);
  });
  qunit.test("overtype invalid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, 0, "23/03/1973".length);
    $("#testmask").Type("abcdefghijklmnop");

    assert.equal(testmask.value, "23/03/1973", "Result " + testmask.value);
  });
  qunit.test("insert current date", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").SendKey(keys.ArrowRight, keys.Control);
    let today = new Date();
    today =
      pad(today.getDate(), 2) +
      "/" +
      pad(parseInt(today.getMonth()) + 1, 2) +
      "/" +
      today.getFullYear();
    assert.equal(testmask.value, today, "Result " + testmask.value);
  });
  qunit.test("backspace year", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);

    assert.equal(testmask.value, "23/03/yyyy", "Result " + testmask.value);
  });
  qunit.test("delete year", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, "23/03/".length);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);

    assert.equal(testmask.value, "23/03/yyyy", "Result " + testmask.value);
  });
  qunit.test(
    "cut of a selected date segment keeps the mask - #1314",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        min: "01/01/1900"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("2331973");
      $.caret(testmask, 3, 5);

      let copied;
      const cutEvent = new Event("cut", { bubbles: true, cancelable: true });
      Object.defineProperty(cutEvent, "clipboardData", {
        value: {
          setData: function (type, data) {
            if (type === "text/plain") copied = data;
          }
        }
      });
      testmask.dispatchEvent(cutEvent);

      assert.true(cutEvent.defaultPrevented, "the native cut is prevented");
      assert.equal(copied, "03", "the selected month is copied");
      assert.equal(testmask.value, "23/MM/1973", "Result " + testmask.value);
    }
  );
  qunit.test("set date 592017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("592017");
    assert.equal(testmask.value, "05/09/2017", "Result " + testmask.value);
  });
  qunit.test(
    "set date 01/01/1800 min date 01/01/1900 - max: 31/12/2017",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        min: "01/01/1900",
        max: "31/12/2017"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").val("01011800");
      assert.equal(testmask.value, "01/01/1yyy", "Result " + testmask.value);
    }
  );
  qunit.test(
    "set date 01/01/1800 min date 01/01/1900 max date 31/12/1900",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        min: "01/01/1900",
        max: "31/12/1900"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").val("01011800");
      assert.equal(testmask.value, "01/01/1yyy", "Result " + testmask.value);
    }
  );
  qunit.test("set date 01/01/2018 max date 31/12/2017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900",
      max: "31/12/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01012018");
    assert.equal(testmask.value, "01/01/201y", "Result " + testmask.value);
  });
  qunit.test("set date 01/01/1900 min date 01/01/1900", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900",
      max: "31/12/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011900");
    assert.equal(testmask.value, "01/01/1900", "Result " + testmask.value);
  });
  qunit.test("set date 31/12/2017 max date 31/12/2017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900",
      max: "31/12/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("31122017");
    assert.equal(testmask.value, "31/12/2017", "Result " + testmask.value);
  });

  qunit.test("min 14/02/1938 max 14/02/2038 enter 01011939", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "14/02/1938",
      max: "14/02/2038"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011939");
    assert.equal(testmask.value, "01/01/1939", "Result " + testmask.value);
  });

  qunit.test("day before min in a later month - #2816", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "21/08/2024",
      max: "21/10/2024",
      placeholder: "__/__/____",
      clearIncomplete: true
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("10092024");
    assert.equal(testmask.value, "10/09/2024");
    $("#testmask").val("01102024");
    assert.equal(testmask.value, "01/10/2024");
    $("#testmask").val("10082024");
    assert.notEqual(testmask.value, "10/08/2024");
    $("#testmask").val("22102024");
    assert.notEqual(testmask.value, "22/10/2024");
  });

  qunit.test("min date as today (string format) - #818", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask"),
      today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr =
      pad(today.getDate(), 2) +
      "/" +
      pad(today.getMonth() + 1, 2) +
      "/" +
      today.getFullYear();
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: todayStr
    }).mask(testmask);

    testmask.focus();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr =
        pad(yesterday.getDate(), 2) +
        pad(yesterday.getMonth() + 1, 2) +
        yesterday.getFullYear(),
      // When date is before min, year shows 3 digits + 1 placeholder (e.g., "202y")
      yesterdayExpected =
        pad(yesterday.getDate(), 2) +
        "/" +
        pad(yesterday.getMonth() + 1, 2) +
        "/" +
        yesterday.getFullYear().toString().slice(0, 3) +
        "y";
    $("#testmask").val(yesterdayStr);
    assert.equal(
      testmask.value,
      yesterdayExpected,
      "yesterday's date should be rejected (shows partial with placeholder)"
    );

    const todayInputStr =
        pad(today.getDate(), 2) +
        pad(today.getMonth() + 1, 2) +
        today.getFullYear(),
      todayFormatted =
        pad(today.getDate(), 2) +
        "/" +
        pad(today.getMonth() + 1, 2) +
        "/" +
        today.getFullYear();
    $("#testmask").val(todayInputStr);
    assert.equal(
      testmask.value,
      todayFormatted,
      "today's date should be accepted"
    );

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr =
        pad(tomorrow.getDate(), 2) +
        pad(tomorrow.getMonth() + 1, 2) +
        tomorrow.getFullYear(),
      tomorrowFormatted =
        pad(tomorrow.getDate(), 2) +
        "/" +
        pad(tomorrow.getMonth() + 1, 2) +
        "/" +
        tomorrow.getFullYear();
    $("#testmask").val(tomorrowStr);
    assert.equal(
      testmask.value,
      tomorrowFormatted,
      "tomorrow's date should be accepted"
    );
  });

  qunit.test("min date as today (Date object) - #818", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask"),
      today = new Date();
    today.setHours(0, 0, 0, 0);
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: today // plain Date object
    }).mask(testmask);

    testmask.focus();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr =
        pad(yesterday.getDate(), 2) +
        pad(yesterday.getMonth() + 1, 2) +
        yesterday.getFullYear(),
      yesterdayExpected =
        pad(yesterday.getDate(), 2) +
        "/" +
        pad(yesterday.getMonth() + 1, 2) +
        "/" +
        yesterday.getFullYear().toString().slice(0, 3) +
        "y";
    $("#testmask").val(yesterdayStr);
    assert.equal(
      testmask.value,
      yesterdayExpected,
      "yesterday's date should be rejected (shows partial with placeholder)"
    );

    const todayInputStr =
        pad(today.getDate(), 2) +
        pad(today.getMonth() + 1, 2) +
        today.getFullYear(),
      todayFormatted =
        pad(today.getDate(), 2) +
        "/" +
        pad(today.getMonth() + 1, 2) +
        "/" +
        today.getFullYear();
    $("#testmask").val(todayInputStr);
    assert.equal(
      testmask.value,
      todayFormatted,
      "today's date should be accepted"
    );

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr =
        pad(tomorrow.getDate(), 2) +
        pad(tomorrow.getMonth() + 1, 2) +
        tomorrow.getFullYear(),
      tomorrowFormatted =
        pad(tomorrow.getDate(), 2) +
        "/" +
        pad(tomorrow.getMonth() + 1, 2) +
        "/" +
        tomorrow.getFullYear();
    $("#testmask").val(tomorrowStr);
    assert.equal(
      testmask.value,
      tomorrowFormatted,
      "tomorrow's date should be accepted"
    );
  });

  qunit.test("overtype fuzzy valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, 0, "23/03/1973".length);
    $("#testmask").Type("882018");

    assert.equal(testmask.value, "08/08/2018", "Result " + testmask.value);
  });

  qunit.test("Autocorrect, select all type 2", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("4");
    $.caret(testmask, 0, "dd/MM/yyyy".length);
    $("#testmask").Type("2");

    assert.equal(testmask.value, "2d/MM/yyyy", "Result " + testmask.value);
  });

  qunit.test("Prefill year - DeepaSunil86 - #2266", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("23320");

    assert.equal(
      testmask.value,
      "23/03/" + new Date().getFullYear(),
      "Result " + testmask.value
    );
  });

  qunit.test(
    "Prefill year - with min - DeepaSunil86 - #2266",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        min: "01/01/2019"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("2332019");

      assert.equal(testmask.value, "23/03/2019", "Result " + testmask.value);
    }
  );

  qunit.module("Date.Extensions - MM/dd/yyyy");
  qunit.test("valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3231973");

    assert.equal(testmask.value, "03/23/1973", "Result " + testmask.value);
  });
  qunit.test("invalid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("abcdefghijklmnop");

    assert.equal(testmask.value, "", "Result " + testmask.value);
  });
  qunit.test("overtype valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3231973");
    $.caret(testmask, 0, "03/23/1973".length);
    $("#testmask").Type("10042017");

    assert.equal(testmask.value, "10/04/2017", "Result " + testmask.value);
  });
  qunit.test("overtype invalid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3231973");
    $.caret(testmask, 0, "03/23/1973".length);
    $("#testmask").Type("abcdefghijklmnop");

    assert.equal(testmask.value, "03/23/1973", "Result " + testmask.value);
  });
  qunit.test("insert current date", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").SendKey(keys.ArrowRight, keys.Control);
    let today = new Date();
    today =
      pad(parseInt(today.getMonth()) + 1, 2) +
      "/" +
      pad(today.getDate(), 2) +
      "/" +
      today.getFullYear();
    assert.equal(testmask.value, today, "Result " + testmask.value);
  });
  qunit.test("backspace year", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3231973");
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);

    assert.equal(testmask.value, "03/23/yyyy", "Result " + testmask.value);
  });
  qunit.test("delete year", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3231973");
    $.caret(testmask, "03/23/".length);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);

    assert.equal(testmask.value, "03/23/yyyy", "Result " + testmask.value);
  });
  qunit.test("set date 952017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("952017");
    assert.equal(testmask.value, "09/05/2017", "Result " + testmask.value);
  });
  qunit.test("set date 01/01/1800 min date 01/01/1900", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900",
      max: "12/31/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011800");
    assert.equal(testmask.value, "01/01/1yyy", "Result " + testmask.value);
  });
  qunit.test("set date 01/01/2018 max date 12/31/2017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900",
      max: "12/31/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01012018");
    assert.equal(testmask.value, "01/01/201y", "Result " + testmask.value);
  });
  qunit.test("set date 01/01/1900 min date 01/01/1900", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900",
      max: "12/31/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011900");
    assert.equal(testmask.value, "01/01/1900", "Result " + testmask.value);
  });
  qunit.test("set date 12/31/2017 max date 12/31/2017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900",
      max: "12/31/2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("12312017");
    assert.equal(testmask.value, "12/31/2017", "Result " + testmask.value);
  });

  qunit.test("min 02/14/1938 max 02/14/2038 enter 01011939", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "02/14/1938",
      max: "02/14/2038"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011939");
    assert.equal(testmask.value, "01/01/1939", "Result " + testmask.value);
  });

  qunit.test("overtype fuzzy valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3231973");
    $.caret(testmask, 0, "03/23/1973".length);
    $("#testmask").Type("882018");

    assert.equal(testmask.value, "08/08/2018", "Result " + testmask.value);
  });

  qunit.test("Prefill year - DeepaSunil86 - #2266", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "01/01/1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("32320");

    assert.equal(
      testmask.value,
      "03/23/" + new Date().getFullYear(),
      "Result " + testmask.value
    );
  });

  qunit.test(
    "Prefill year - with min - DeepaSunil86 - #2266",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "MM/dd/yyyy",
        min: "01/01/2019"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("3232019");

      assert.equal(testmask.value, "03/23/2019", "Result " + testmask.value);
    }
  );

  qunit.test(
    "Datetime inputFormat MM/dd/yyyy allows entry of 02/3 without padding the day - Josh68 - #1922",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "MM/dd/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("232020");

      assert.equal(testmask.value, "02/03/2020", "Result " + testmask.value);
    }
  );

  qunit.module("Date.Extensions - dd.MM.yyyy");
  qunit.test("valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");

    assert.equal(testmask.value, "23.03.1973", "Result " + testmask.value);
  });
  qunit.test("invalid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("abcdefghijklmnop");

    assert.equal(testmask.value, "", "Result " + testmask.value);
  });
  qunit.test("overtype valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, 0, "23.03.1973".length);
    $("#testmask").Type("04102017");

    assert.equal(testmask.value, "04.10.2017", "Result " + testmask.value);
  });
  qunit.test("overtype invalid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, 0, "23.03.1973".length);
    $("#testmask").Type("abcdefghijklmnop");

    assert.equal(testmask.value, "23.03.1973", "Result " + testmask.value);
  });
  qunit.test("insert current date", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").SendKey(keys.ArrowRight, keys.Control);
    let today = new Date();
    today =
      pad(today.getDate(), 2) +
      "." +
      pad(parseInt(today.getMonth()) + 1, 2) +
      "." +
      today.getFullYear();
    assert.equal(testmask.value, today, "Result " + testmask.value);
  });
  qunit.test("backspace year", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);

    assert.equal(testmask.value, "23.03.yyyy", "Result " + testmask.value);
  });
  qunit.test("delete year", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, "23.03.".length);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);
    $("#testmask").SendKey(keys.Delete);

    assert.equal(testmask.value, "23.03.yyyy", "Result " + testmask.value);
  });
  qunit.test("set date 592017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("592017");
    assert.equal(testmask.value, "05.09.2017", "Result " + testmask.value);
  });
  qunit.test("set date 01.01.1800 min date 01.01.1900", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900",
      max: "31.12.2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011800");
    assert.equal(testmask.value, "01.01.1yyy", "Result " + testmask.value);
  });
  qunit.test("set date 01.01.2018 max date 31.12.2017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900",
      max: "31.12.2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01012018");
    assert.equal(testmask.value, "01.01.201y", "Result " + testmask.value);
  });
  qunit.test("set date 01/01/1900 min date 01/01/1900", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900",
      max: "31.12.2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011900");
    assert.equal(testmask.value, "01.01.1900", "Result " + testmask.value);
  });
  qunit.test("set date 31.12.2017 max date 31.12.2017", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900",
      max: "31.12.2017"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("31122017");
    assert.equal(testmask.value, "31.12.2017", "Result " + testmask.value);
  });

  qunit.test("min 14.02.1938 max 14.02.2038 enter 01011939", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "14.02.1938",
      max: "14.02.2038"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("01011939");
    assert.equal(testmask.value, "01.01.1939", "Result " + testmask.value);
  });

  qunit.test("overtype fuzzy valid entry", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MM.yyyy",
      min: "01.01.1900"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2331973");
    $.caret(testmask, 0, "23.03.1973".length);
    $("#testmask").Type("882018");

    assert.equal(testmask.value, "08.08.2018", "Result " + testmask.value);
  });

  qunit.module("Date.Extensions - yyyy-MM-dd");
  qunit.test(
    "date format yyyy-MM-dd doesn't work with min and max #2360",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "yyyy-MM-dd",
        min: "1950-01-01",
        max: "1999-12-31",
        clearIncomplete: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("19500101");

      assert.equal(testmask.value, "1950-01-01", "Result " + testmask.value);
    }
  );
  qunit.test(
    "date format yyyy-MM-dd doesn't work with min and max #2360",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "yyyy-MM-dd",
        min: "1950-01-01",
        max: "1999-12-31",
        clearIncomplete: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("20001231");

      assert.equal(testmask.value, "1yyy-MM-dd", "Result " + testmask.value);
    }
  );

  qunit.test(
    "date format yyyy-MM-dd doesn't work with min and max #2360",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "yyyy-MM-dd",
        min: "1950-01-01",
        max: "1999-12-31",
        clearIncomplete: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("19991231");

      assert.equal(testmask.value, "1999-12-31", "Result " + testmask.value);
    }
  );

  qunit.module("Date.Extensions - HH:mm:ss");
  qunit.test("HH:mm:SS - enter 111111", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("111111");
    assert.equal(testmask.value, "11:11:11", "Result " + testmask.value);
  });

  qunit.test("HH:mm:SS - enter 222222", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("222222");
    assert.equal(testmask.value, "22:22:22", "Result " + testmask.value);
  });
  qunit.test("HH:mm:SS - enter 333333", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("333333");
    assert.equal(testmask.value, "03:33:33", "Result " + testmask.value);
  });

  qunit.test("HH:mm:SS - enter 235959", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("235959");
    assert.equal(testmask.value, "23:59:59", "Result " + testmask.value);
  });

  qunit.test("HH:mm:SS - enter 245959", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("245959");
    assert.equal(testmask.value, "2H:mm:ss", "Result " + testmask.value);
  });

  qunit.test("HH:mm:SS - enter 235959 - backspace all", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("235959");

    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);

    assert.equal(testmask.value, "", "Result " + testmask.value);
  });

  qunit.test("HH:mm - setval 14:02", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm"
    }).mask(testmask);

    $("#testmask").val("14:02");
    assert.equal(testmask.value, "14:02", "Result " + testmask.value);
  });
  qunit.module("Date.Extensions - misc");
  qunit.test("HH:mm minmax 10:00 - 11:10 enter 1059", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm",
      min: "10:00",
      max: "11:10"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("1059");
    assert.equal(testmask.value, "10:59", "Result " + testmask.value);
  });

  qunit.test("HH:mm minmax 10:00 - 11:10 enter 1230", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm",
      min: "10:00",
      max: "11:10"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").val("1230");
    assert.equal(testmask.value, "10:mm", "Result " + testmask.value);
  });

  qunit.test("hh:mm TT type 99a - goto first pos - type 10", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "hh:mm TT"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("99a");
    $.caret(testmask, 0);
    $("#testmask").Type("1");
    assert.equal(testmask.value, "1h:09 AM", "Result " + testmask.value);
    $("#testmask").Type("0");
    assert.equal(testmask.value, "10:09 AM", "Result " + testmask.value);
  });

  qunit.test("HH:mm:ss - Autocorrect, select all type 2", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "HH:mm:ss"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("24");
    $.caret(testmask, 0, "HH:mm:ss".length);
    $("#testmask").Type("2");

    assert.equal(testmask.value, "2H:mm:ss", "Result " + testmask.value);
  });

  qunit.test(
    "HH:mm:ss - Autocorrect, backspace all type 2 - #2194",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "HH:mm:ss"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("24");
      $.caret(testmask, "HH:".length);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").Type("2");

      assert.equal(testmask.value, "2H:mm:ss", "Result " + testmask.value);
    }
  );

  qunit.test("24 hour format with 24:00 inclusive - #2272", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "H2:mm",
      max: "24:00",
      placeholder: "HH:mm"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("23:59");

    assert.equal(testmask.value, "23:59", "Result " + testmask.value);
  });

  qunit.test("yearfill bug - hoesein - #1966", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd-MM-yyyy",
      placeholder: "_",
      clearIncomplete: true,
      min: "09-09-0999",
      max: "04-02-2020"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("01122019");

    assert.equal(testmask.value, "01-12-2019", "Result " + testmask.value);
  });

  qunit.test("leapyear bug - #2286", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      placeholder: "MM/dd/yyyy HH:mm",
      inputFormat: "MM/dd/yyyy HH:mm",
      min: "01/01/1753 00:00",
      max: "03/03/2020 23:59"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("02/29/2012 10:25");

    assert.equal(
      testmask.value,
      "02/29/2012 10:25",
      "Result " + testmask.value
    );
  });

  qunit.test("leapyear bug jitMasking true - #2453", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      jitMasking: true
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("02/29/2020");

    assert.equal(testmask.value, "02/29/2020", "Result " + testmask.value);
  });

  qunit.test("dd/MM/yyyy type 3022 - #2456", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("3022");

    assert.equal(testmask.value, "30/MM/yyyy", "Result " + testmask.value);
  });

  qunit.test(
    "leapyear bug - when placeholder is defined to space cant type 2 after type 29/0 - #2451",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        placeholder: " ",
        inputFormat: "dd/MM/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("29/02/2012");

      assert.equal(testmask.value, "29/02/2012", "Result " + testmask.value);
    }
  );

  qunit.test(
    "leapyear bug - when placeholder is defined cant type 2 after type 0 - #2451",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        placeholder: " ",
        inputFormat: "MM/dd/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("02/29/2012");

      assert.equal(testmask.value, "02/29/2012", "Result " + testmask.value);
    }
  );

  qunit.test("H2:mm min 12:59- #2297", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "H2:mm",
      placeholder: "0",
      min: "12:59",
      max: "33:33"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("12:44");

    assert.equal(testmask.value, "12:00", "Result " + testmask.value);
  });

  qunit.test("Min Max AMPM- #2297", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy hh:mm:ss TT",
      placeholder: "DD/MM/YYYY hh:mm:ss XM",
      min: "30/03/2020 12:00:00 AM",
      max: "30/03/2020 11:59:59 PM"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("30/03/2020 11:00:00 AM");

    assert.equal(
      testmask.value,
      "30/03/2020 11:00:00 AM",
      "Result " + testmask.value
    );
  });

  qunit.test("Min Max AMPM- #2297", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy hh:mm:ss TT",
      placeholder: "DD/MM/YYYY hh:mm:ss XM",
      min: "30/03/2020 12:00:00 AM",
      max: "30/03/2020 11:59:59 PM"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("30/03/2020 12:00:00 AM");

    assert.equal(
      testmask.value,
      "30/03/2020 12:00:00 AM",
      "Result " + testmask.value
    );
  });

  qunit.test("Min Max AMPM- #2297", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy hh:mm:ss TT",
      placeholder: "DD/MM/YYYY hh:mm:ss XM",
      min: "30/03/2020 12:00:00 AM",
      max: "30/03/2020 11:59:59 PM"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("30/03/2020 11:00:00 PM");

    assert.equal(
      testmask.value,
      "30/03/2020 11:00:00 PM",
      "Result " + testmask.value
    );
  });

  qunit.test(
    "dd/MM/yyyy can't enter a day greater than the 9 #2723",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("9920");
      $.caret(testmask, 0);
      $("#testmask").Type("1");

      assert.true(
        testmask.value.indexOf("19/09/") == 0,
        "Result " + testmask.value
      );
    }
  );

  qunit.test("dd/MM/yyyy 9929 home 2 2 - #2723", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("992023");
    $.caret(testmask, 0);
    $("#testmask").Type("2");
    $.caret(testmask, 3);
    $("#testmask").Type("2");

    assert.true(
      testmask.value.indexOf("29/09/") == 0,
      "Result " + testmask.value
    );
  });

  qunit.test("dd/MM/yyyy 992025 home 282 - #2723", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("992025");
    $.caret(testmask, 0);
    $("#testmask").Type("282");

    assert.true(
      testmask.value.indexOf("28/02/") == 0,
      "Result " + testmask.value
    );
  });

  qunit.test("leapyear normal - #2647", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2922024");

    assert.equal(testmask.value, "29/02/2024", "Result " + testmask.value);
  });

  qunit.test("leapyear jitMasking - #2647", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      jitMasking: true
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2922024");

    assert.equal(testmask.value, "29/02/2024", "Result " + testmask.value);
  });

  qunit.test(
    "leapyear jitMasking odd leading years - #2763",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      // leap years starting with an odd digit used to be rejected (#2763),
      // while the even digit ones (2004, 2012) already worked
      ["1972", "1980", "1988", "1996", "2004", "2012"].forEach(function (year) {
        $fixture.append('<input type="text" id="testmask" />');
        const testmask = document.getElementById("testmask");
        Inputmask("datetime", {
          inputFormat: "dd/MM/yyyy",
          jitMasking: true
        }).mask(testmask);

        testmask.focus();
        $("#testmask").Type("292" + year);

        assert.equal(
          testmask.value,
          "29/02/" + year,
          "Result " + testmask.value
        );
        $(testmask).remove();
      });
    }
  );

  qunit.test("leapyear jitMasking dd-MM-yyyy 1980 - #2763", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd-MM-yyyy",
      jitMasking: true
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2921980");

    assert.equal(testmask.value, "29-02-1980", "Result " + testmask.value);
  });

  qunit.test(
    "leapyear jitMasking odd leading non-leap year 1981 - #2763",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        jitMasking: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("2921981");

      assert.notEqual(testmask.value, "29/02/1981", "Result " + testmask.value);
    }
  );

  qunit.test(
    "Problem with seconds in format 'HH:mm:ss' - #2745",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" value=\'11:11\' />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "HH:mm:ss",
        placeholder: "HH:mm:SS"
      }).mask(testmask);

      testmask.focus();

      assert.equal(testmask.value, "11:11:SS", "Result " + testmask.value);
    }
  );

  qunit.test("MM/dd/yyyy + min/max - 09 - #2754", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "10/25/2023",
      max: "11/25/2023"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("09");
    assert.equal(testmask.value, "", "Result " + testmask.value);
  });

  qunit.test("MM/dd/yyyy + min/max - enter 9 - #2754", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "10/25/2023",
      max: "11/25/2023"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("9");
    assert.equal(testmask.value, "", "Result " + testmask.value);
  });

  qunit.test("MM/dd/yyyy + min/max - enter min - #2754", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "10/25/2023",
      max: "11/25/2023"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("10252023");
    assert.equal(testmask.value, "10/25/2023", "Result " + testmask.value);
  });
  qunit.test("MM/dd/yyyy + min/max - enter max - #2754", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy",
      min: "10/25/2023",
      max: "11/25/2023"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("11252023");
    assert.equal(testmask.value, "11/25/2023", "Result " + testmask.value);
  });

  qunit.test("dd MMMM yyyy - #2751", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd MMMM yyyy"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("29february2024");
    assert.equal(
      testmask.value,
      "29 February 2024",
      "Result " + testmask.value
    );
  });

  qunit.test("MMMM dd yyyy - #2751", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MMMM dd yyyy"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("february292024");
    assert.equal(
      testmask.value,
      "February 29 2024",
      "Result " + testmask.value
    );
  });

  qunit.test("dd MMM yyyy - #2751", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd MMM yyyy"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("29feb2024");
    assert.equal(testmask.value, "29 Feb 2024", "Result " + testmask.value);
  });

  qunit.test("MMM dd yyyy - #2751", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MMM dd yyyy"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("feb292024");
    assert.equal(testmask.value, "Feb 29 2024", "Result " + testmask.value);
  });

  qunit.test("MM/yy + min/max - 09 - #2744", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/yy",
      min: "10/23",
      max: "10/33"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("09");
    assert.equal(testmask.value, "09/yy", "Result " + testmask.value);
  });
  qunit.test("MM/yy + min/max - 0924 - #2744", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/yy",
      min: "10/23",
      max: "10/33"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("0924");
    assert.equal(testmask.value, "09/24", "Result " + testmask.value);
  });

  qunit.test(
    "Custom placeholder ~ dd MMMM yyyy HH:mm:ss - 29feb2024202122 - #2751",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd MMMM yyyy HH:mm:ss",
        placeholder: "dd MMMM yyyy HH:mm:SS"
      }).mask(testmask);
      testmask.focus();
      $("#testmask").Type("29feb2024202122");
      assert.equal(
        testmask.value,
        "29 February 2024 20:21:22",
        "Result " + testmask.value
      );
    }
  );

  qunit.test("dd.MMM.yyyy HH:mm TT - casing upper", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MMM.yyyy HH:mm TT",
      casing: "upper"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("29jan20241000am");
    assert.equal(
      testmask.value,
      "29.JAN.2024 10:00 AM",
      "Result " + testmask.value
    );
  });

  qunit.test("dd.MMM.yyyy HH:mm TT - casing lower", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd.MMM.yyyy HH:mm TT",
      casing: "lower"
    }).mask(testmask);
    testmask.focus();
    $("#testmask").Type("29jan20241000am");
    assert.equal(
      testmask.value,
      "29.jan.2024 10:00 am",
      "Result " + testmask.value
    );
  });
  qunit.test(
    "Maximum call stack size exceeded - prefilled value cursor at start #2825",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" value="24.10.2024" />');
      const testmask = document.getElementById("testmask");
      Inputmask.extendAliases({
        mydate: {
          inputFormat: "dd.mm.yyyy",
          placeholder: "TT.MM.JJJJ",
          alias: "datetime"
        }
      });
      Inputmask("mydate").mask(testmask);
      testmask.focus();
      // Place cursor at start (before first char)
      $.caret(testmask, 0, 0);
      // Type "1" - should not cause infinite recursion
      $("#testmask").Type("1");
      // Should handle gracefully (not throw stack overflow)
      assert.ok(
        true,
        "No stack overflow when typing at start of prefilled date"
      );
    }
  );

  qunit.test(
    "ISSUE 2002 - MM/dd/yyyy delete month appends 0 in prefix",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "MM/dd/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("05162021");
      assert.equal(
        testmask.value,
        "05/16/2021",
        "Setup Result " + testmask.value
      );

      // delete month (select 05 + delete)
      $.caret(testmask, 0, 2);
      $("#testmask").SendKey(keys.Delete);
      assert.equal(testmask.value, "MM/16/2021", "Result " + testmask.value);
    }
  );

  qunit.test("ISSUE 2002 - MM/dd/yyyy backspace month", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "MM/dd/yyyy"
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("05162021");
    assert.equal(
      testmask.value,
      "05/16/2021",
      "Setup Result " + testmask.value
    );

    // backspace month
    $.caret(testmask, 2, 2);
    $("#testmask").SendKey(keys.Backspace);
    $("#testmask").SendKey(keys.Backspace);
    assert.equal(testmask.value, "MM/16/2021", "Result " + testmask.value);
  });

  qunit.test(
    "mindate overtype selection should behave like start typing",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        min: "01/01/1900"
      }).mask(testmask);
      testmask.focus();

      // start typing a single digit
      $("#testmask").Type("8");
      assert.equal(
        testmask.value,
        "08/MM/yyyy",
        "start typing Result " + testmask.value
      );

      // select-all overtype after full date populated
      $("#testmask").val("");
      $("#testmask").Type("17092026");
      testmask.focus();
      $.caret(testmask, 0, "dd/MM/yyyy".length);
      $("#testmask").Type("8");
      assert.equal(
        testmask.value,
        "08/MM/yyyy",
        "overtype Result " + testmask.value
      );
    }
  );

  // Typing into one segment must leave the other segments alone. That holds for every segment
  // except the year: date.js rewrites all positions after the year from the mask template on
  // every keystroke, so everything behind the year is wiped. See mcve/year-edit-clears-time/
  // for a runnable demonstration and for the exact block responsible.
  qunit.test(
    "dd.MM.yyyy HH:mm - typing in the year keeps the time",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd.MM.yyyy HH:mm"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("030820261430");
      $.caret(testmask, 6);
      $("#testmask").Type("1");

      assert.equal(
        testmask.value,
        "03.08.1yyy 14:30",
        "Result " + testmask.value
      );
    }
  );

  // Same defect with the year in front: month and day are lost instead of the time.
  qunit.test(
    "yyyy-MM-dd - typing in the year keeps month and day",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "yyyy-MM-dd"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("20260803");
      $.caret(testmask, 0);
      $("#testmask").Type("1");

      assert.equal(testmask.value, "1yyy-08-03", "Result " + testmask.value);
    }
  );

  // Not about the width of the token: a two-digit year loses the time just the same.
  qunit.test(
    "dd.MM.yy HH:mm - typing in the two digit year keeps the time",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd.MM.yy HH:mm"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("0308261430");
      $.caret(testmask, 6);
      $("#testmask").Type("9");

      assert.equal(
        testmask.value,
        "03.08.9y 14:30",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "dd.MM.yyyy HH:mm - retyping the year keeps the time",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd.MM.yyyy HH:mm"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("030820261430");
      $.caret(testmask, 6, 10);
      $("#testmask").Type("1");

      assert.equal(
        testmask.value,
        "03.08.1yyy 14:30",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "dd.MM.yyyy HH:mm - retyping the whole year keeps the time",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd.MM.yyyy HH:mm"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("030820261430");
      $.caret(testmask, 6, 10);
      $("#testmask").Type("1999");

      assert.equal(
        testmask.value,
        "03.08.1999 14:30",
        "Result " + testmask.value
      );
    }
  );

  // Counter-check: the same edit on the month leaves the time alone.
  qunit.test(
    "dd.MM.yyyy HH:mm - retyping the month keeps the time",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd.MM.yyyy HH:mm"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("030820261430");
      $.caret(testmask, 3, 5);
      $("#testmask").Type("1");

      assert.equal(
        testmask.value,
        "03.1M.2026 14:30",
        "Result " + testmask.value
      );
    }
  );

  qunit.module("Fixed issues - milestone 5.1.0");

  qunit.test(
    "HH:mm - single-digit hour gets a leading zero when the separator is typed - #2061",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", { inputFormat: "HH:mm" }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("9:30");

      assert.equal(testmask.value, "09:30", "Result " + testmask.value);
    }
  );

  qunit.test(
    "hh:mm TT - single-digit hour with 12h marker gets a leading zero - #2061",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "hh:mm TT",
        outputFormat: "HH:mm"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("9:05pm");

      assert.equal(testmask.value, "09:05 PM", "Result " + testmask.value);
      assert.equal(
        testmask.inputmask.unmaskedvalue(),
        "21:05",
        "Unmasked " + testmask.inputmask.unmaskedvalue()
      );
    }
  );

  qunit.test(
    "min option changed via option() get picked up - #1931",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask"),
        im = Inputmask("datetime", {
          inputFormat: "dd/MM/yyyy"
        }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("01011999");
      assert.equal(
        testmask.value,
        "01/01/1999",
        "min not set yet - date types"
      );

      // change min at runtime and verify it is enforced from then on
      im.option({ min: "01/01/2010" });

      $.caret(testmask, 0, testmask.value.length);
      $("#testmask").Type("01011999"); // 01/01/1999 < new min
      assert.notEqual(
        testmask.value,
        "01/01/1999",
        "below the new min is rejected: " + testmask.value
      );

      $.caret(testmask, 0, testmask.value.length);
      $("#testmask").Type("01012015"); // within the new range
      assert.equal(testmask.value, "01/01/2015", "Result " + testmask.value);
    }
  );

  qunit.test(
    "max option changed via option() get picked up - #1931",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask"),
        im = Inputmask("datetime", {
          inputFormat: "dd/MM/yyyy"
        }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("01012022");
      assert.equal(
        testmask.value,
        "01/01/2022",
        "max not set yet - date types"
      );

      // change max at runtime and verify it is enforced from then on
      im.option({ max: "31/12/2020" });

      $.caret(testmask, 0, testmask.value.length);
      $("#testmask").Type("01012022"); // 01/01/2022 > new max
      assert.notEqual(
        testmask.value,
        "01/01/2022",
        "above the new max is rejected: " + testmask.value
      );

      $.caret(testmask, 0, testmask.value.length);
      $("#testmask").Type("01012019"); // within the new range
      assert.equal(testmask.value, "01/01/2019", "Result " + testmask.value);
    }
  );

  qunit.test(
    "dd.mm.yyyy - deleting the entered date with backspace - #1899",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", { inputFormat: "dd.mm.yyyy" }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("23031986");

      assert.equal(testmask.value, "23.03.1986", "Result " + testmask.value);

      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").SendKey(keys.Backspace);

      assert.equal(
        testmask.value,
        "",
        "Result " +
          testmask.value +
          " - the whole date deletes, no stuck digits"
      );
    }
  );

  qunit.test(
    "dd/MM/yyyy - overtype a prefilled date, first digit of the day clears the stale second digit - #550",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", { inputFormat: "dd/MM/yyyy" }).mask(testmask);

      testmask.focus();
      $(testmask).val("04/07/2014");
      $.caret(testmask, 0);
      $("#testmask").Type("3");
      assert.equal(testmask.value, "3d/07/2014", "Result " + testmask.value);
    }
  );

  qunit.test(
    "dd/MM/yyyy - overtype a prefilled date, first digit of the month clears the stale second digit - #550",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", { inputFormat: "dd/MM/yyyy" }).mask(testmask);

      testmask.focus();
      $(testmask).val("04/07/2014");
      $.caret(testmask, 3);
      $("#testmask").Type("1");
      assert.equal(testmask.value, "04/1M/2014", "Result " + testmask.value);
    }
  );

  qunit.test(
    "dd/MM/yyyy - select-all overtype a prefilled date, starting fresh - #550",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", { inputFormat: "dd/MM/yyyy" }).mask(testmask);

      testmask.focus();
      $(testmask).val("04/07/2014");
      $.caret(testmask, 0, testmask.value.length);
      $("#testmask").Type("3");
      assert.equal(testmask.value, "3d/MM/yyyy", "Result " + testmask.value);
    }
  );

  qunit.test(
    "dd/MM/yyyy - retype a full date over a prefilled date - #550",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", { inputFormat: "dd/MM/yyyy" }).mask(testmask);

      testmask.focus();
      $(testmask).val("04/07/2014");
      $.caret(testmask, 0, testmask.value.length);
      $("#testmask").Type("30112020");
      assert.equal(testmask.value, "30/11/2020", "Result " + testmask.value);
    }
  );

  qunit.module("Dates - partial date does not unmask a fabricated value");
  qunit.test(
    "partially typed date returns incomplete input via val()",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        outputFormat: "yyyy-MM-dd",
        autoUnmask: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("2512");
      assert.equal(
        testmask.inputmask._valueGet(true),
        "25/12/yyyy",
        "native value " + testmask.inputmask._valueGet(true)
      );
      assert.equal(
        $(testmask).val(),
        "yyyy-12-25",
        "val() " + $(testmask).val()
      );
    }
  );
  qunit.test(
    "partially typed year returns incomplete input via val()",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        outputFormat: "yyyy-MM-dd",
        autoUnmask: true,
        prefillYear: false
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("251220");
      assert.equal(
        testmask.inputmask._valueGet(true),
        "25/12/20yy",
        "native value " + testmask.inputmask._valueGet(true)
      );
      assert.equal(
        $(testmask).val(),
        "20yy-12-25",
        "val() " + $(testmask).val()
      );
    }
  );
  qunit.test("complete date still unmasks to outputFormat", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      outputFormat: "yyyy-MM-dd",
      autoUnmask: true
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("25122014");
    assert.equal(
      testmask.inputmask._valueGet(true),
      "25/12/2014",
      "native value " + testmask.inputmask._valueGet(true)
    );
    assert.equal($(testmask).val(), "2014-12-25", "val() " + $(testmask).val());
  });

  qunit.module(
    "Dates - whole value written in outputFormat (native value setter)"
  );
  qunit.test(
    "value written in outputFormat is masked to inputFormat",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        outputFormat: "yyyy-MM-dd",
        autoUnmask: true
      }).mask(testmask);

      testmask.value = "2014-12-25";
      assert.equal(
        testmask.inputmask._valueGet(true),
        "25/12/2014",
        "native value " + testmask.inputmask._valueGet(true)
      );
      assert.equal(
        $(testmask).val(),
        "2014-12-25",
        "val() " + $(testmask).val()
      );
    }
  );
  qunit.test(
    "value written in inputFormat is left untouched",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        outputFormat: "yyyy-MM-dd",
        autoUnmask: true
      }).mask(testmask);

      testmask.value = "25/12/2014";
      assert.equal(
        testmask.inputmask._valueGet(true),
        "25/12/2014",
        "native value " + testmask.inputmask._valueGet(true)
      );
      assert.equal(
        $(testmask).val(),
        "2014-12-25",
        "val() " + $(testmask).val()
      );
    }
  );
  qunit.test("setvalue with outputFormat conform value", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      outputFormat: "yyyy-MM-dd",
      autoUnmask: true
    }).mask(testmask);

    Inputmask.setValue(testmask, "2014-12-25");
    assert.equal(
      testmask.inputmask._valueGet(true),
      "25/12/2014",
      "native value " + testmask.inputmask._valueGet(true)
    );
  });
  qunit.test(
    "inputFormat precedence keeps ambiguous value unconverted",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "yyyy/MM/dd",
        outputFormat: "dd/MM/yyyy",
        autoUnmask: true
      }).mask(testmask);

      testmask.value = "2001/02/03";
      assert.equal(
        testmask.inputmask._valueGet(true),
        "2001/02/03",
        "native value " + testmask.inputmask._valueGet(true)
      );
      assert.equal(
        $(testmask).val(),
        "03/02/2001",
        "val() " + $(testmask).val()
      );
    }
  );
  qunit.module("Dates - displayFormat");
  qunit.test(
    "blur shows displayFormat and focus restores inputFormat",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy",
        displayFormat: "dd MMMM yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("2331973");
      assert.equal(testmask.value, "23/03/1973", "focused value");

      testmask.blur();
      assert.equal(testmask.value, "23 March 1973", "blurred value");
      assert.equal(
        testmask.inputmask.unmaskedvalue(),
        "23/03/1973",
        "unmasked value is unchanged"
      );

      testmask.focus();
      setTimeout(function () {
        assert.equal(testmask.value, "23/03/1973", "refocused value");
        done();
      }, 0);
    }
  );
  qunit.test("partial date is formatted from its raw tokens", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      displayFormat: "dd MMMM yyyy",
      prefillYear: false
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("2512");
    assert.equal(testmask.value, "25/12/yyyy", "focused partial value");
    testmask.blur();
    assert.equal(testmask.value, "25 December yyyy", "blurred partial value");
  });
  qunit.test("autoUnmask .value shows display text after blur", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      displayFormat: "dd MMM yyyy",
      outputFormat: "yyyy-MM-dd",
      autoUnmask: true
    }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("25122014");
    assert.equal(testmask.value, "2014-12-25", "focused .value is unmasked");
    testmask.blur();
    assert.equal(testmask.value, "25 Dec 2014", "blurred .value is display text");
    assert.equal(
      testmask.inputmask.unmaskedvalue(),
      "2014-12-25",
      "unmasked value stays in outputFormat"
    );
  });
  qunit.test("blur change behavior is preserved", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      displayFormat: "dd MMM yyyy"
    }).mask(testmask);
    let changes = 0;
    $(testmask).on("change", function () {
      changes++;
    });
    testmask.focus();
    $("#testmask").Type("2331973");
    const beforeBlur = changes;
    testmask.blur();
    assert.equal(changes, beforeBlur, "unchanged blur does not fire change");

    $fixture.append('<input type="text" id="testmask2" />');
    const testmask2 = document.getElementById("testmask2");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      clearIncomplete: true,
      clearMaskOnLostFocus: false
    }).mask(testmask2);
    let changes2 = 0;
    $(testmask2).on("change", function () {
      changes2++;
    });
    testmask2.focus();
    $("#testmask2").Type("2512");

    $fixture.append('<input type="text" id="testmask3" />');
    const testmask3 = document.getElementById("testmask3");
    Inputmask("datetime", {
      inputFormat: "dd/MM/yyyy",
      displayFormat: "dd MMM yyyy",
      clearIncomplete: true,
      clearMaskOnLostFocus: false
    }).mask(testmask3);
    let changes3 = 0;
    $(testmask3).on("change", function () {
      changes3++;
    });
    testmask3.focus(); // blurs testmask2
    $("#testmask3").Type("2512");
    testmask3.blur();
    assert.equal(
      changes3,
      changes2,
      "blur-time clear change behavior is unchanged"
    );
  });
  qunit.test("without displayFormat blur keeps inputFormat", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("datetime", { inputFormat: "dd/MM/yyyy" }).mask(testmask);

    testmask.focus();
    $("#testmask").Type("25122014");
    testmask.blur();
    assert.equal(
      testmask.value,
      "25/12/2014",
      "blurred value stays in inputFormat"
    );
  });
  // The replay in alternate() must not advance to the maskset's last valid
  // position: prefillYear fills the two positions after the one it validated,
  // so that position runs ahead of the input and the rest of the replay would
  // be pushed into the time part.
  qunit.test(
    "datetime + prefillYear - replacing a day digit keeps the year and the time",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd/MM/yyyy HH:mm",
        keepStatic: true,
        prefillYear: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").trigger("click");
      setTimeout(function () {
        $("#testmask").Type("01012001");
        $.caret(testmask, 0, 1);
        $("#testmask").Type("2");
        setTimeout(function () {
          assert.equal(
            testmask.value,
            "21/01/2001 HH:mm",
            "Result " + testmask.value
          );
          done();
        }, 0);
      }, 0);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - a unique short year is completed",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.2000",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("010121");
      assert.equal(testmask.value, "01.01.2021", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - a leading 0 prefills the decade",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.2000",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("01010");
      assert.equal(testmask.value, "01.01.200y", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - a leading 1 prefills the decade",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.2000",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("01011");
      assert.equal(testmask.value, "01.01.201y", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - a short year starting below the range is completed",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.2000",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("010117");
      assert.equal(testmask.value, "01.01.2017", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - typing the full year still works",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.1950",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("01011985");
      assert.equal(testmask.value, "01.01.1985", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - a short year in the previous century is completed",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.1950",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("010185");
      assert.equal(testmask.value, "01.01.1985", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - an ambiguous year is not completed",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        min: "01.01.1900",
        max: "01.01.2027"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("010120");
      assert.equal(testmask.value, "01.01.20yy", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear - without bounds the current year is completed from its prefix",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask"),
        currentYear = new Date().getFullYear().toString();
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("0101" + currentYear.slice(0, 2));
      assert.equal(
        testmask.value,
        "01.01." + currentYear,
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime + prefillYear - without bounds a full year outside the current century is kept",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("01011985");
      assert.equal(testmask.value, "01.01.1985", "Result " + testmask.value);
    }
  );

  qunit.test(
    "datetime + prefillYear - with only max the current year above max is not completed",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask"),
        currentYear = new Date().getFullYear(),
        yearPrefix = currentYear.toString().slice(0, 2);
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy",
        max: "31.12." + (currentYear - 1)
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("0101" + yearPrefix);
      assert.equal(
        testmask.value,
        "01.01." + yearPrefix + "yy",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime + prefillYear - without bounds the current year suffix is not completed",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask"),
        currentYearSuffix = new Date().getFullYear().toString().slice(2);
      Inputmask({
        alias: "datetime",
        inputFormat: "dd.MM.yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("0101" + currentYearSuffix);
      assert.equal(
        testmask.value,
        "01.01." + currentYearSuffix + "yy",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime + prefillYear + min/max - completing a short year keeps the time",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd/MM/yyyy HH:mm",
        min: "01/01/2000 00:00",
        max: "31/12/2027 23:59"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("0101211234");
      assert.equal(
        testmask.value,
        "01/01/2021 12:34",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime + prefillYear - deleting the hours keeps the year",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd/MM/yyyy HH:mm",
        keepStatic: true,
        prefillYear: true
      }).mask(testmask);

      testmask.focus();
      $("#testmask").trigger("click");
      setTimeout(function () {
        $("#testmask").Type("0101200101");
        $.caret(testmask, 11, 13);
        $("#testmask").SendKey(keys.Delete);
        setTimeout(function () {
          assert.equal(
            testmask.value,
            "01/01/2001 HH:mm",
            "Result " + testmask.value
          );
          done();
        }, 0);
      }, 0);
    }
  );
  // The correction branch reports the position after the field it corrected,
  // which is not where the input was seated - following it would change what
  // plain typing produces here.
  qunit.test(
    "datetime - typing a corrected day keeps the rest of the value",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        alias: "datetime",
        inputFormat: "dd/MM/yyyy HH:mm",
        keepStatic: true,
        prefillYear: false
      }).mask(testmask);

      testmask.focus();
      $("#testmask").trigger("click");
      setTimeout(function () {
        $("#testmask").Type("4520 01");
        setTimeout(function () {
          assert.equal(
            testmask.value,
            "30/05/2001 HH:mm",
            "Result " + testmask.value
          );
          done();
        }, 0);
      }, 0);
    }
  );

  qunit.test(
    "datetime isComplete transitions to false after deleting a year digit - #2708",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy HH:mm:ss"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("30032023120000");
      assert.equal(
        testmask.value,
        "30/03/2023 12:00:00",
        "Result " + testmask.value
      );
      assert.equal(
        testmask.inputmask.isComplete(),
        true,
        "isComplete should be true initially"
      );

      $.caret(testmask, 9);
      $("#testmask").SendKey(keys.Backspace);
      assert.equal(
        testmask.inputmask.isComplete(),
        false,
        "isComplete should be false after deleting year digit"
      );
    }
  );

  qunit.test(
    "datetime format and init with Date object - #2097",
    function (assert) {
      const d = new Date(2023, 2, 15, 10, 30),
        formatted = Inputmask.format(d, {
          alias: "datetime",
          inputFormat: "dd/MM/yyyy HH:mm"
        });
      assert.equal(formatted, "15/03/2023 10:30", "format(Date) result");

      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy HH:mm"
      }).mask(testmask);

      testmask.inputmask.setValue(d);
      assert.equal(
        testmask.value,
        "15/03/2023 10:30",
        "setValue(Date) result " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime accepts an epoch timestamp as initial value - #1186",
    function (assert) {
      const timestamp = new Date(2012, 0, 1, 12, 30).getTime(),
        formatted = Inputmask.format(timestamp, {
          alias: "datetime",
          inputFormat: "dd/MM/yyyy HH:mm"
        });
      assert.equal(
        formatted,
        "01/01/2012 12:30",
        "format(timestamp) result " + formatted
      );

      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy HH:mm"
      }).mask(testmask);

      testmask.inputmask.setValue(timestamp);
      assert.equal(
        testmask.value,
        "01/01/2012 12:30",
        "setValue(timestamp) result " + testmask.value
      );

      const before1970 = new Date(1960, 5, 15, 8, 0).getTime();
      testmask.inputmask.setValue(before1970);
      assert.equal(
        testmask.value,
        "15/06/1960 08:00",
        "setValue(negative timestamp) result " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime keeps the digit handling for a number that is no timestamp - #1186",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "yyyy-MM-dd"
      }).mask(testmask);

      testmask.inputmask.setValue(20120101);
      assert.equal(
        testmask.value,
        "2012-01-01",
        "an yyyymmdd number is still fitted into the mask " + testmask.value
      );

      testmask.inputmask.setValue(1e300);
      assert.equal(
        testmask.value,
        "1300-MM-dd",
        "an out of range number keeps the digit handling " + testmask.value
      );
    }
  );

  qunit.test(
    "dd/MM/yyyy overtype month 10 with 01 does not shift - #1504",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("21102016");
      assert.equal(
        testmask.value,
        "21/10/2016",
        "Initial date " + testmask.value
      );

      $.caret(testmask, 3);
      $("#testmask").Type("01");
      assert.equal(
        testmask.value,
        "21/01/2016",
        "Result after month change " + testmask.value
      );
    }
  );

  qunit.test(
    "MM/dd/yyyy deleting month segment leaves year in position - #2006",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "MM/dd/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("12312023");
      assert.equal(
        testmask.value,
        "12/31/2023",
        "Initial date " + testmask.value
      );

      $.caret(testmask, 0, 2);
      $("#testmask").SendKey(keys.Delete);
      assert.equal(
        testmask.value,
        "MM/31/2023",
        "Result after deleting month " + testmask.value
      );
    }
  );

  qunit.test(
    "MM/dd/yyyy overtyping month 09 to 19 is rejected - #1941",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "MM/dd/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("09292017");
      assert.equal(
        testmask.value,
        "09/29/2017",
        "Initial date " + testmask.value
      );

      $.caret(testmask, 0);
      $("#testmask").Type("1");
      assert.notEqual(
        testmask.value,
        "19/29/2017",
        "Month 19 must not be valid"
      );
    }
  );

  qunit.test(
    "dd-MM-yyyy prepopulated with 01-01-2016 retains leading zeroes - #1296",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" value="01-01-2016" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd-MM-yyyy"
      }).mask(testmask);

      assert.equal(testmask.value, "01-01-2016", "Result " + testmask.value);
    }
  );

  qunit.test(
    "dd/MM/yyyy partial entry preserves year template on blur - #1733",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("2303");
      $("#testmask").trigger("blur");
      assert.equal(
        testmask.value,
        "23/03/yyyy",
        "Year template preserved on blur " + testmask.value
      );
    }
  );

  qunit.test(
    "datetime optional time displays correctly with TR35 tokens - #2593",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "MM/dd/yyyy[ HH:mm TT]"
      }).mask(testmask);

      testmask.inputmask.setValue("12/25/2022 09:00 AM");
      assert.equal(
        testmask.value,
        "12/25/2022 09:00 AM",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    "dd/MM/yyyy editing day part does not jump prematurely - #2761",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("datetime", {
        inputFormat: "dd/MM/yyyy"
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("23122023");
      assert.equal(
        testmask.value,
        "23/12/2023",
        "Initial date " + testmask.value
      );

      $.caret(testmask, 1);
      $("#testmask").Type("1");
      assert.equal(
        testmask.value,
        "21/12/2023",
        "Result after replacing day digit " + testmask.value
      );
    }
  );
  qunit.test("converts 24-hour input to 12-hour output", function (assert) {
    const opts = {
      alias: "datetime",
      inputFormat: "HH:mm",
      outputFormat: "hh:mm TT"
    };
    assert.equal(Inputmask.unmask("00:30", opts), "12:30 AM", "midnight");
    assert.equal(Inputmask.unmask("09:25", opts), "09:25 AM", "morning");
    assert.equal(Inputmask.unmask("12:30", opts), "12:30 PM", "noon");
    assert.equal(Inputmask.unmask("23:59", opts), "11:59 PM", "evening");
    assert.equal(
      Inputmask.unmask("09:25", { ...opts, outputFormat: "h:mm TT" }),
      "9:25 AM",
      "unpadded hours"
    );
  });

  qunit.test("12 PM converts to 12:xx, not the next day's 00:xx", function (assert) {
    const opts = {
      alias: "datetime",
      inputFormat: "hh:mm TT",
      outputFormat: "HH:mm"
    };
    assert.equal(Inputmask.unmask("12:00 PM", opts), "12:00", "12:00 PM");
    assert.equal(Inputmask.unmask("12:30 PM", opts), "12:30", "12:30 PM");
    assert.equal(Inputmask.unmask("12:30 AM", opts), "00:30", "12:30 AM");
    assert.equal(Inputmask.unmask("01:00 PM", opts), "13:00", "01:00 PM");
  });
}
