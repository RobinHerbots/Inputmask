export default function (qunit, Inputmask) {
  const $ = Inputmask.dependencyLib,
    currency = { alias: "currency", prefix: "$", suffix: " USD" };

  qunit.module("Focus");

  function createInput(value = "") {
    $("#qunit-fixture").append(
      `<input type="text" id="testmask" value="${value}" />`
    );
    return document.getElementById("testmask");
  }

  // the focus is handled in a timeout ~ equal timeouts run in the order they are set
  function afterFocus(callback) {
    setTimeout(callback, 0);
  }

  function selection(input) {
    return [input.selectionStart, input.selectionEnd];
  }

  [
    { name: "just focused" },
    {
      name: "masked again",
      change: (input) => Inputmask("999-999").mask(input)
    },
    { name: "made read-only", change: (input) => (input.readOnly = true) }
  ].forEach(function ({ name, change }) {
    qunit.test(
      `a field that lost the focus before the timeout stays empty - ${name}`,
      function (assert) {
        const done = assert.async(),
          testmask = createInput();
        Inputmask("99-99").mask(testmask);

        testmask.focus();
        if (change) change(testmask);
        testmask.blur();
        afterFocus(function () {
          assert.equal(testmask.inputmask._valueGet(), "");
          done();
        });
      }
    );
  });

  qunit.test(
    "a field that gets the focus back before the timeout shows the mask",
    function (assert) {
      const done = assert.async(),
        testmask = createInput();
      Inputmask("99-99").mask(testmask);

      testmask.focus();
      testmask.blur();
      testmask.focus();
      afterFocus(function () {
        assert.equal(testmask.inputmask._valueGet(), "__-__");
        done();
      });
    }
  );

  qunit.test(
    "a field focused again by another blur handler shows the mask",
    function (assert) {
      const done = assert.async(),
        testmask = createInput();
      testmask.addEventListener("blur", () => testmask.focus(), { once: true });
      Inputmask("99-99").mask(testmask);

      testmask.focus();
      testmask.blur();
      afterFocus(function () {
        assert.equal(testmask.inputmask._valueGet(), "__-__");
        done();
      });
    }
  );

  [
    { name: "currency", options: currency, value: "$1.00 USD" },
    {
      name: "a template that stays shown",
      options: {
        mask: "+1(99)99",
        placeholder: "0",
        clearMaskOnLostFocus: false
      },
      value: "+1(10)00"
    },
    { name: "static start", options: { mask: "+1(99)99" }, value: "+1(1_)__" }
  ].forEach(function ({ name, options, value }) {
    qunit.test(
      `a key pressed before the timeout is typed at the start of the mask - ${name}`,
      function (assert) {
        const done = assert.async(),
          testmask = createInput();
        Inputmask(options).mask(testmask);

        testmask.focus();
        $("#testmask").SendKey("1");
        assert.equal(testmask.inputmask._valueGet(true), value);
        const caret = selection(testmask);
        afterFocus(function () {
          assert.equal(testmask.inputmask._valueGet(true), value);
          assert.deepEqual(selection(testmask), caret);
          done();
        });
      }
    );
  });

  qunit.test(
    "a value filled in before the timeout with a keydown without a key is kept",
    function (assert) {
      const done = assert.async(),
        testmask = createInput();
      Inputmask("99-99").mask(testmask);

      testmask.focus();
      testmask.inputmask.__valueSet.call(testmask, "1234");
      testmask.dispatchEvent(new Event("keydown"));
      testmask.dispatchEvent(new Event("input"));
      afterFocus(function () {
        assert.equal(testmask.value, "12-34");
        done();
      });
    }
  );

  [
    {
      name: "the pointer over the field",
      prepare: (input) => $(input).trigger("mouseenter")
    },
    {
      name: "positionCaretOnTab: false",
      options: { positionCaretOnTab: false }
    }
  ].forEach(function ({ name, options, prepare }) {
    qunit.test(
      `focus puts the caret of an empty currency before the radix point - ${name}`,
      function (assert) {
        const done = assert.async(),
          testmask = createInput();
        Inputmask({ ...currency, ...options }).mask(testmask);
        if (prepare) prepare(testmask);

        testmask.focus();
        afterFocus(function () {
          assert.equal(testmask.inputmask._valueGet(true), "$0.00 USD");
          assert.deepEqual(selection(testmask), [2, 2]);
          $("#testmask").Type("12");
          assert.equal(testmask.value, "$12.00 USD");
          done();
        });
      }
    );
  });

  qunit.test(
    "masking a focused empty currency puts the caret before the radix point",
    function (assert) {
      const testmask = createInput();
      testmask.focus();
      Inputmask(currency).mask(testmask);

      assert.equal(testmask.inputmask._valueGet(true), "$0.00 USD");
      assert.deepEqual(selection(testmask), [2, 2]);
      $("#testmask").Type("12");
      assert.equal(testmask.value, "$12.00 USD");
    }
  );

  qunit.test(
    "masking a focused empty currency with numericInput: true keeps the caret behind the digits",
    function (assert) {
      const testmask = createInput();
      testmask.focus();
      Inputmask("currency", { numericInput: true }).mask(testmask);

      assert.deepEqual(selection(testmask), [4, 4]);
      $("#testmask").Type("12");
      assert.equal(testmask.value, "0.12");
    }
  );

  [
    { options: { suffix: " m2" }, value: "25 m2" },
    { options: { ...currency, suffix: " m2" }, value: "$25.00 m2" },
    { options: { ...currency, prefix: "Rs. " }, value: "Rs. 25.00 USD" },
    {
      options: { ...currency, suffix: " incl. VAT" },
      value: "$25.00 incl. VAT"
    },
    { options: { digits: "2,4" }, value: "25.00" },
    {
      options: { digitsOptional: false },
      value: "25.",
      orders: ["focused"]
    },
    {
      options: { ...currency, placeholder: "" },
      typed: "-.25",
      value: "-$.25 USD"
    },
    {
      options: { prefix: "Rs. ", suffix: "/kg" },
      typed: "0.25",
      value: "Rs. 0.25/kg"
    }
  ].forEach(function ({
    options,
    typed = "25",
    value,
    orders = ["masked", "focused"]
  }) {
    orders.forEach(function (last) {
      qunit.test(
        `typing in an empty numeric, ${last} last, starts before its decimals and suffix - ${JSON.stringify(options)}`,
        function (assert) {
          const done = assert.async(),
            testmask = createInput(),
            im = Inputmask({
              alias: "numeric",
              positionCaretOnTab: false,
              ...options
            });
          if (last === "focused") im.mask(testmask);
          testmask.focus();
          if (last === "masked") im.mask(testmask);

          afterFocus(function () {
            $("#testmask").Type(typed);
            assert.equal(testmask.value, value);
            done();
          });
        }
      );
    });
  });

  qunit.test("leaving an empty currency clears the mask", function (assert) {
    const done = assert.async(),
      testmask = createInput();
    Inputmask(currency).mask(testmask);

    testmask.focus();
    afterFocus(function () {
      assert.equal(testmask.inputmask._valueGet(true), "$0.00 USD");
      testmask.blur();
      assert.equal(testmask.inputmask._valueGet(true), "");
      done();
    });
  });

  [
    { positionCaretOnTab: true, caret: [2, 2] },
    { positionCaretOnTab: false, caret: [0, 4] }
  ].forEach(function ({ positionCaretOnTab, caret }) {
    qunit.test(
      `selected value when focus restores the optional tail - positionCaretOnTab: ${positionCaretOnTab}`,
      function (assert) {
        const done = assert.async(),
          testmask = createInput("12");
        Inputmask({ mask: "99[99]", greedy: true, positionCaretOnTab }).mask(
          testmask
        );
        assert.equal(testmask.inputmask._valueGet(), "12");

        testmask.focus();
        testmask.select();
        afterFocus(function () {
          assert.equal(testmask.inputmask._valueGet(), "12__");
          assert.deepEqual(selection(testmask), caret);
          done();
        });
      }
    );
  });

  [
    { name: "all of", selected: [0, 10], expected: [0, 16] },
    { name: "a part of", selected: [6, 10], expected: [16, 16] }
  ].forEach(function ({ name, selected, expected }) {
    qunit.test(
      `${name} the value selected when focus replaces the displayFormat - positionCaretOnTab: false`,
      function (assert) {
        const done = assert.async(),
          testmask = createInput("01/02/2025 13:45");
        Inputmask("datetime", {
          inputFormat: "dd/MM/yyyy HH:mm",
          displayFormat: "dd/MM/yyyy",
          positionCaretOnTab: false
        }).mask(testmask);
        testmask.focus();
        testmask.blur();
        assert.equal(testmask.inputmask._valueGet(), "01/02/2025");

        testmask.focus();
        testmask.setSelectionRange(...selected);
        afterFocus(function () {
          assert.equal(testmask.inputmask._valueGet(), "01/02/2025 13:45");
          assert.deepEqual(selection(testmask), expected);
          done();
        });
      }
    );
  });

  qunit.test(
    "all of the value selected when focus restores the optional tail of a numericInput mask - positionCaretOnTab: false",
    function (assert) {
      const done = assert.async(),
        testmask = createInput("12");
      Inputmask({
        mask: "9{2,4}",
        numericInput: true,
        greedy: true,
        positionCaretOnTab: false
      }).mask(testmask);

      testmask.focus();
      testmask.select();
      afterFocus(function () {
        assert.equal(testmask.inputmask._valueGet(true), "__12");
        assert.deepEqual(selection(testmask), [0, 4]);
        done();
      });
    }
  );
}
