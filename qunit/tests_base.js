import { keys } from "../lib/core/keycode";

export default function (qunit, Inputmask) {
  const $ = Inputmask.dependencyLib;
  qunit.module("Simple masking");

  qunit.test(
    "read-only fields allow Ctrl+C and Command+C to copy a selection #2680",
    function (assert) {
      const input = document.createElement("input");
      input.value = "abcd";
      Inputmask("aa-aa").mask(input);
      input.readOnly = true;
      input.select();

      function keydown(key, modifiers) {
        return input.dispatchEvent(
          new KeyboardEvent("keydown", { key, cancelable: true, ...modifiers })
        );
      }

      assert.ok(keydown("c", { ctrlKey: true }), "Ctrl+C");
      assert.ok(keydown("c", { metaKey: true }), "Command+C");
      assert.ok(keydown("C", { ctrlKey: true }), "Ctrl+C with Caps Lock");
      assert.notOk(keydown("c", { ctrlKey: true, altKey: true }), "AltGr+C");
      assert.notOk(keydown("x", { metaKey: true }), "cut is still blocked");
      assert.notOk(keydown("Backspace"), "deletion is still blocked");
      assert.equal(input.value, "ab-cd");
    }
  );

  qunit.test(
    "remove only unbinds the current input's form events",
    function (assert) {
      const form = document.createElement("form");
      form.innerHTML = "<input><input>";
      const [first, second] = form.elements;
      const listeners = { submit: new Set(), reset: new Set() };
      const { addEventListener, removeEventListener } = form;

      form.addEventListener = function (type, handler, options) {
        listeners[type]?.add(handler);
        addEventListener.call(this, type, handler, options);
      };
      form.removeEventListener = function (type, handler, options) {
        listeners[type]?.delete(handler);
        removeEventListener.call(this, type, handler, options);
      };

      Inputmask("999").mask(first);
      Inputmask("999").mask(second);
      Inputmask("99-99").mask(first);
      first.inputmask.remove();
      assert.equal(listeners.submit.size, 1);
      assert.equal(listeners.reset.size, 1);

      second.inputmask.remove();
      assert.equal(listeners.submit.size, 0);
      assert.equal(listeners.reset.size, 0);
    }
  );

  qunit.test(
    'inputmask("99-99-99", { clearMaskOnLostFocus: false}',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");

      Inputmask({
        mask: "99-99-99",
        clearMaskOnLostFocus: false
      }).mask(testmask);

      assert.equal(
        testmask.inputmask._valueGet(),
        "__-__-__",
        "Result " + testmask.inputmask._valueGet()
      );
    }
  );

  qunit.test(
    'inputmask("99-99-99", { clearMaskOnLostFocus: true}',
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");

      Inputmask({
        mask: "99-99-99",
        clearMaskOnLostFocus: false
      }).mask(testmask);
      testmask.blur();
      setTimeout(function () {
        assert.equal(testmask.value, "", "Result " + testmask.value);
        done();
      }, 0);
    }
  );

  qunit.test('inputmask("999.999.999")', function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");

    Inputmask("999.999.999").mask(testmask);

    testmask.focus();

    $("#testmask").Type("123");
    assert.equal(testmask.value, "123.___.___", "Result " + testmask.value);
  });

  qunit.test('inputmask("999.999.999") + backspace', function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("999.999.999").mask(testmask);

    testmask.focus();

    $("#testmask").Type("123");
    $("#testmask").SendKey(keys.Backspace);
    assert.equal(testmask.value, "12_.___.___", "Result " + testmask.value);
  });

  qunit.test(
    'inputmask("999.999.999", { oncomplete: ... })',
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999", {
        oncomplete: function () {
          assert.equal(
            testmask.value,
            "123.456.789",
            "Result " + testmask.value
          );
          testmask.inputmask.remove();
          done();
        }
      }).mask(testmask);

      testmask.focus();
      $("#testmask").Type("123456789");
    }
  );

  qunit.test(
    'inputmask("9-AAA.999", { onincomplete: ... })',
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("9-AAA.999", {
        onincomplete: function () {
          assert.equal(testmask.value, "1-ABC.12_", "Result " + testmask.value);
          testmask.inputmask.remove();
          done();
        }
      }).mask(testmask);

      testmask.focus();
      setTimeout(function () {
        $("#testmask").Type("1abc12");
        testmask.blur();
      }, 0);
    }
  );

  qunit.test(
    'inputmask("999.999.999") - delete 2nd with backspace, continue the mask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999").mask(testmask);

      testmask.focus();

      $("#testmask").Type("123");
      $("#testmask").SendKey(keys.ArrowLeft);
      $("#testmask").SendKey(keys.ArrowLeft);
      $("#testmask").SendKey(keys.Backspace);
      $("#testmask").Type("4");
      $("#testmask").SendKey(keys.ArrowRight);
      $("#testmask").Type("56");

      assert.equal(testmask.value, "143.56_.___", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("999.999.999") - delete 2nd with delete, continue the mask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999").mask(testmask);

      testmask.focus();

      $("#testmask").Type("123");
      $("#testmask").SendKey(keys.ArrowLeft);
      $("#testmask").SendKey(keys.ArrowLeft);
      $("#testmask").SendKey(keys.ArrowLeft);
      $("#testmask").SendKey(keys.Delete);
      $("#testmask").Type("4");
      $("#testmask").SendKey(keys.ArrowRight);
      $("#testmask").Type("56");

      assert.equal(testmask.value, "143.56_.___", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("999.999.999") - delete selection start with nomask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999").mask(testmask);

      testmask.focus();

      $("#testmask").Type("123456789");
      $.caret(testmask, 3, 7);
      $("#testmask").SendKey(keys.Delete);

      assert.equal(testmask.value, "123.789.___", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("999.999.999") - backspace selection start with nomask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999").mask(testmask);

      testmask.focus();

      $("#testmask").Type("123456789");
      $.caret(testmask, 3, 7);
      $("#testmask").SendKey(keys.Backspace);

      assert.equal(testmask.value, "123.789.___", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("999.999.999") - overtype selection start with nomask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999").mask(testmask);

      testmask.focus();

      $("#testmask").Type("123456789");
      $.caret(testmask, 3, 7);
      $("#testmask").Type("1");

      assert.equal(testmask.value, "123.178.9__", "Result " + testmask.value);
    }
  );

  qunit.test('inputmask("*****")', function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("*****").mask(testmask);

    testmask.focus();

    $("#testmask").Type("abe");
    $("#testmask").SendKey(keys.ArrowLeft);
    $("#testmask").Type("cd");

    assert.equal(testmask.value, "abcde", "Result " + testmask.value);
  });

  qunit.test(
    'inputmask("(999)999-9999") - ruslanfedoseenko mask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("(999)999-9999").mask(testmask);

      testmask.focus();

      testmask.value = "9999999999";
      $.caret(testmask, 4);
      $("#testmask").Type("7");
      assert.equal(testmask.value, "(999)999-9999", "Result " + testmask.value);
    }
  );
  qunit.test(
    'inputmask("(999)999-9999") - insert false - ruslanfedoseenko mask',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("(999)999-9999", {
        insertMode: false
      }).mask(testmask);

      testmask.focus();

      testmask.value = "9999999999";
      $.caret(testmask, 4);
      $("#testmask").Type("7");
      assert.equal(testmask.value, "(999)999-9999", "Result " + testmask.value);
    }
  );

  qunit.test('inputmask("") - empty mask - andywolk', function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("").mask(testmask);

    testmask.focus();
    $("#testmask").val("123");
    assert.equal(testmask.value, "123", "Result " + testmask.value);
  });

  qunit.test("Delete selection with non-masks", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("(999)999-9999").mask(testmask);

    testmask.focus();
    $("#testmask").Type("9999999999");

    $.caret(testmask, 8, 11);
    $("#testmask").SendKey(keys.Delete);
    assert.equal(testmask.value, "(999)999-99__", "Result " + testmask.value);
  });

  qunit.test(
    "Selection and backspace also deletes previous - kenaku",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999 99 99 999").mask(testmask);

      testmask.focus();
      $("#testmask").Type("1234567890");

      $.caret(testmask, 2, 3);
      $("#testmask").SendKey(keys.Backspace);
      assert.equal(testmask.value, "124 56 78 90_", "Result " + testmask.value);
    }
  );

  qunit.test(
    "aaaa 9999 backspace in aaaa does nothing - Evelyne28",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("aaaa 9999").mask(testmask);

      testmask.focus();
      $("#testmask").Type("abcd 1234");
      $.caret(testmask, 3);
      $("#testmask").SendKey(keys.Backspace);

      assert.equal(testmask.value, "abd_ 1234", "Result " + testmask.value);
      done();
    }
  );

  [
    ["+380(99)999-99-99", "[+380(39)123-45-67]", "391234567", undefined, 1],
    // hold the key until the caret is in front of the mask
    ["+380(99)999-99-99", "+380(39)123-45-67[]", "391234567", undefined, 20],
    ["99-99", "__-[45]", "67", "__-67", 1],
    ["+380(99)999-99-99", "[+380(39)123-45-67]", "391234567"],
    ["https://*{1,20}", "[https://abc]", "hello", "https://hello"],
    ["(999) 999", "(123[) 456]", "3", "(123) 3__"],
    ["[1]-99", "[1-23]", "145", "1-45"],
    ["99/99/9999", "12[/11]/2023", "/", "12/__/2023"],
    [["+1 999 999", "+380 999 9999"], "[+1 123 456]", "1654321", "+1 654 321"]
  ].forEach(([mask, selected, typed, expected, backspaces = 0]) => {
    qunit.test(
      backspaces
        ? `${mask} - ${backspaces} x Backspace on ${selected}, type ${typed}`
        : `${mask} - type ${typed} over ${selected}`,
      function (assert) {
        $("#qunit-fixture").append('<input type="text" id="testmask" />');
        const testmask = document.getElementById("testmask"),
          [before, selection, after] = selected.split(/[[\]]/),
          value = before + selection + after;
        testmask.value = value;
        Inputmask(mask, { positionCaretOnTab: false }).mask(testmask);

        $.caret(testmask, before.length, before.length + selection.length);
        for (let i = 0; i < backspaces; i++)
          $(testmask).SendKey(keys.Backspace);
        $(testmask).Type(typed);
        assert.equal(testmask.inputmask._valueGet(), expected ?? value);
      }
    );
  });

  qunit.test(
    "+X9 - type a key for which the validator only returns a caret position",
    function (assert) {
      $("#qunit-fixture").append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("+X9", {
        definitions: {
          X: {
            validator: (chrs, maskset, pos) =>
              chrs === "a" ? { caret: pos } : /[0-9]/.test(chrs)
          }
        }
      }).mask(testmask);

      $.caret(testmask, 0, 3);
      $(testmask).Type("a12");
      assert.equal(testmask.inputmask._valueGet(), "+12");
    }
  );

  qunit.module("Non-greedy masks");
  qunit.test(
    'inputmask("*", { greedy: false, repeat: "*" }) - replace cd with 1',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("*", {
        greedy: false,
        repeat: "*"
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("abcdef");
      $.caret(testmask, 2, 4);
      $("#testmask").SendKey("1");
      assert.equal(testmask.value, "ab1ef", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("*", { greedy: false, repeat: "*" }) - type abcdef',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("*", {
        greedy: false,
        repeat: "*"
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("abcdef");

      assert.equal(testmask.value, "abcdef", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("A.", { repeat: "*" }) - type abc - joostburg',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("A.", {
        repeat: "*"
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("abc");

      assert.equal(testmask.value, "A.B.C.", "Result " + testmask.value);
    }
  );

  qunit.test(
    '{ mask: "A", placeholder: "", repeat: 16 }) - type testtest - glosswordteam',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "A",
        placeholder: "",
        repeat: 16
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("testtest");

      assert.equal(testmask.value, "TESTTEST", "Result " + testmask.value);
    }
  );

  qunit.test(
    '{ mask: "A", repeat: 16, greedy: false }) - type testtest - glosswordteam',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "A",
        repeat: 16,
        greedy: false
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("testtest");

      assert.equal(testmask.value, "TESTTEST", "Result " + testmask.value);
    }
  );

  qunit.module("greedy masks");
  qunit.test(
    'inputmask("*", { greedy: true, repeat: 10, clearMaskOnLostFocus: false  })',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("*", {
        greedy: true,
        repeat: 10,
        clearMaskOnLostFocus: false
      }).mask(testmask);

      testmask.focus();
      assert.equal(
        $("#testmask")[0].inputmask._valueGet(),
        "__________",
        "Result " + $("#testmask")[0].inputmask._valueGet()
      );
    }
  );
  qunit.test(
    'inputmask("*", { greedy: true, repeat: 10 }) - type 12345678901234567890',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("*", {
        greedy: true,
        repeat: 10
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("12345678901234567890");

      assert.equal(testmask.value, "1234567890", "Result " + testmask.value);
    }
  );

  qunit.test(
    'inputmask("9,99", { greedy: true, repeat: 5 }) - type 12345678901234567890',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("9,99", {
        greedy: true,
        repeat: 5
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("12345678901234567890");

      assert.equal(
        testmask.value,
        "1,234,567,890,123,45",
        "Result " + testmask.value
      );
    }
  );

  qunit.test(
    'inputmask({ mask: "9", repeat: 10, placeholder: "", numericInput: true }) - greedy true with empty placeholder - type 12345',
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "9",
        repeat: 10,
        placeholder: "",
        numericInput: true
      }).mask(testmask);

      testmask.focus();

      $("#testmask").Type("12345");

      assert.equal(testmask.value, "12345", "Result " + testmask.value);
    }
  );

  qunit.test("creditcard switch - pchelailya", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("9999 9999 9999 9999").mask(testmask);
    $("#testmask").on("keyup input", function (event) {
      const value = this.inputmask.unmaskedvalue();

      if (value != null && value.length === 2 && value === "37") {
        Inputmask("9999 999999 99999").mask(this);
      }
    });
    testmask.focus();
    $("#testmask").Type("37");
    setTimeout(function () {
      $("#testmask").Type("12");
      assert.equal(
        testmask.value,
        "3712 ______ _____",
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  qunit.test(
    "maskscache - same mask diff definitions - StonesEditeurs",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "Z{1,*}",
        definitions: {
          Z: {
            validator: function (chrs, buffer, pos, strict, opts) {
              return {
                pos,
                c: "A"
              };
            }
          }
        }
      }).mask(testmask);

      Inputmask({
        mask: "Z{1,*}", // <= Same mask
        definitions: {
          Z: {
            validator: function (chrs, buffer, pos, strict, opts) {
              return {
                pos,
                c: "B"
              }; // <= another definition
            }
          }
        }
      }).mask(testmask);

      $("#testmask").Type("abcdef");
      assert.equal(
        document.getElementById("testmask").inputmask._valueGet(),
        "BBBBBB",
        "Result " + document.getElementById("testmask").inputmask._valueGet()
      );
    }
  );

  qunit.test(
    "autoUnmask not work in newest release #1109 - danilG",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "+7 999 999-99-99",
        autoUnmask: true
      }).mask(testmask);

      $(testmask).val("9226845186");
      // Let's get value exact immediate - this crack's
      $(testmask).val();

      $(testmask).trigger("mouseenter");

      assert.equal(
        document.getElementById("testmask").inputmask._valueGet(),
        "+7 922 684-51-86",
        "Result " + document.getElementById("testmask").inputmask._valueGet()
      );
    }
  );

  qunit.test(
    "placeholder restored to externally changed value - #2817",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append(
        '<input type="text" id="testmask" placeholder="old placeholder" />'
      );
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "99-999999",
        showMaskOnHover: true
      }).mask(testmask);

      testmask.setAttribute("placeholder", "new placeholder");

      $(testmask).trigger("mouseenter");
      assert.notEqual(
        testmask.placeholder,
        "new placeholder",
        "mask placeholder is shown while hovering"
      );

      $(testmask).trigger("mouseleave");
      assert.equal(
        testmask.placeholder,
        "new placeholder",
        "Result " + testmask.placeholder
      );
    }
  );

  qunit.test("Title Case - Especially", function (assert) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    Inputmask("p{1,10}", {
      definitions: {
        p: {
          validator: "[A-Za-z\u0410-\u044F\u0401\u0451\u00C0-\u00FF\u00B5 ]",
          cardinality: 1,
          casing: "title" // auto uppercasing
        }
      }
    }).mask(testmask);
    $(testmask).val("title case");

    assert.equal(
      document.getElementById("testmask").inputmask._valueGet(),
      "Title Case",
      "Result " + document.getElementById("testmask").inputmask._valueGet()
    );
  });

  qunit.test(
    "Bug when typing after a fixed character #1299 - gayanj",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("AaaBAaaVaa").mask(testmask);

      testmask.focus();
      setTimeout(function () {
        $.caret(testmask, 4);
        $("#testmask").Type("a");

        assert.equal(
          document.getElementById("testmask").inputmask._valueGet(),
          "___BA__V__",
          "Result " + document.getElementById("testmask").inputmask._valueGet()
        );
        done();
      }, 0);
    }
  );

  qunit.test(
    "keydown event with no key (e.g. browser autofill) should not throw",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("999.999.999").mask(testmask);

      testmask.focus();

      let threw = false;
      try {
        // a bare autofill/password-manager keydown has no `key` (or any
        // other KeyboardEvent property) set on it
        testmask.dispatchEvent(new Event("keydown"));
      } catch (e) {
        threw = true;
      }

      assert.notOk(threw, "keydown without a key should not throw");
    }
  );

  qunit.module("IME composition during typing - #2551");

  qunit.test(
    "numeric input while composing (iPhone Japanese Kana) lands masked digits",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask("(999) 999-9999").mask(testmask);

      testmask.focus();
      testmask.inputmask.isComposing = true; // keyCode 229 / compositionstart
      // simulate the input events a composing keyboard produces for the digits
      $(testmask).input("", 0, "insertCompositionText");
      $(testmask).input("1", 0, "insertCompositionText");
      $(testmask).input("12", 0, "insertCompositionText");
      $(testmask).input("123", 0, "insertCompositionText");

      assert.equal(
        testmask.value,
        "(123) ___-____",
        "Result " + testmask.value
      );
      testmask.inputmask.isComposing = false;
    }
  );

  qunit.test(
    "extending with a __proto__ key does not pollute Object.prototype",
    function (assert) {
      try {
        Inputmask.extendDefaults(
          JSON.parse('{"__proto__":{"pollutedDefault":"yes"}}')
        );
        Inputmask.extendDefinitions(
          JSON.parse('{"__proto__":{"pollutedDefinition":"yes"}}')
        );
        Inputmask.extendAliases(
          JSON.parse('{"__proto__":{"pollutedAlias":"yes"}}')
        );
        assert.equal({}.pollutedDefault, undefined, "extendDefaults");
        assert.equal({}.pollutedDefinition, undefined, "extendDefinitions");
        assert.equal({}.pollutedAlias, undefined, "extendAliases");
      } finally {
        // the assertions above fail loudly; leaving the prototype dirty would
        // take the rest of the suite down with them
        delete Object.prototype.pollutedDefault;
        delete Object.prototype.pollutedDefinition;
        delete Object.prototype.pollutedAlias;
      }
    }
  );

  qunit.test("a deep merge still merges nested options", function (assert) {
    const target = { negationSymbol: { front: "-", back: "" }, digits: 2 };
    Inputmask.dependencyLib.extend(true, target, {
      negationSymbol: { back: ")" }
    });
    assert.equal(target.negationSymbol.front, "-", "kept the existing key");
    assert.equal(target.negationSymbol.back, ")", "merged the new key");
    assert.equal(target.digits, 2, "left the rest alone");
  });

  if (Inputmask.dependencyLib === window.jQuery) {
    // The guard lives in the native dependencyLib's extend. jQuery's $.extend
    // has no non-writable-property guard, and Inputmask does not extend event
    // objects at runtime, so this assertion is native-backend-only.
    qunit.skip(
      "extend skips non-writable target properties instead of throwing (native dependencyLib only)"
    );
  } else {
    qunit.test(
      "extend skips non-writable target properties instead of throwing",
      function (assert) {
        const $ = Inputmask.dependencyLib,
          // a native DOM event carries isTrusted as a getter-only accessor;
          // copying from one event onto another used to throw on
          // `target.isTrusted = value`
          source = new Event("keydown");
        source.key = "a";
        const target = new Event("keydown");
        assert.ok(
          (function () {
            try {
              $.extend(target, source);
              return true;
            } catch (e) {
              return false;
            }
          })(),
          "extend between events does not throw"
        );
        assert.equal(target.key, "a", "writable props were copied");
        assert.equal(target.isTrusted, false, "isTrusted was left untouched");

        // end-to-end: the object form of trigger dispatches via extend
        const $fixture = $("#qunit-fixture");
        $fixture.append('<input type="text" id="testmask" />');
        const testmask = document.getElementById("testmask");
        Inputmask("99-99").mask(testmask);
        testmask.focus();
        const keydown = new $.Event("keydown");
        keydown.key = "Backspace";
        assert.ok(
          (function () {
            try {
              $(testmask).trigger(keydown);
              return true;
            } catch (e) {
              return false;
            }
          })(),
          "object-form trigger does not throw"
        );
      }
    );
  }

  qunit.test(
    "placeholder map with custom definition without placeholder falls back to default placeholder",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "ww",
        definitions: {
          w: { validator: "[0-9]" }
        },
        placeholder: { 0: "a" }
      }).mask(testmask);
      assert.equal(
        testmask.inputmask.getemptymask(),
        "a_",
        "Result " + testmask.inputmask.getemptymask()
      );
    }
  );

  qunit.test(
    "empty placeholder map with custom definition without placeholder renders default placeholder",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const testmask = document.getElementById("testmask");
      Inputmask({
        mask: "w",
        definitions: {
          w: { validator: "[0-9]" }
        },
        placeholder: {}
      }).mask(testmask);
      assert.equal(
        testmask.inputmask.getemptymask(),
        "_",
        "Result " + testmask.inputmask.getemptymask()
      );
    }
  );
}
