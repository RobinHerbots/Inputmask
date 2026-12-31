export default function (qunit, Inputmask) {
  const $ = Inputmask.dependencyLib;

  function hasJqueryPlugin() {
    return (
      typeof window !== "undefined" &&
      window.jQuery &&
      window.jQuery.fn &&
      typeof window.jQuery.fn.inputmask === "function"
    );
  }

  function setup(opts, alias) {
    const $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");
    if (alias) Inputmask(alias, opts).mask(testmask);
    else Inputmask(opts).mask(testmask);
    testmask.focus();
    return testmask;
  }

  function pressInsert(el) {
    el.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Insert", bubbles: true })
    );
  }

  qunit.module("insertMode toggle", {
    beforeEach() {
      Inputmask.extendDefaults({ inputEventOnly: false });
    }
  });

  qunit.test(
    "no insertMode option -> Insert toggles insertMode",
    function (assert) {
      const el = setup({ mask: "9999" });
      assert.equal(el.inputmask.opts.insertMode, true, "starts true");
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        false,
        "toggled to false -> " + el.inputmask.opts.insertMode
      );
    }
  );

  qunit.test(
    "insertMode:false in the options blocks the INSERT toggle #2847",
    function (assert) {
      const el = setup({ insertMode: false, mask: "9999" });
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        false,
        "still false -> " + el.inputmask.opts.insertMode
      );
    }
  );

  qunit.test(
    "datetime alias keeps insertMode:false on the INSERT key #2847",
    function (assert) {
      const el = setup({}, "datetime");
      assert.equal(
        el.inputmask.opts.insertMode,
        false,
        "alias sets insertMode false"
      );
      assert.equal(
        el.inputmask.userOptions.insertMode,
        undefined,
        "userOptions.insertMode undefined"
      );
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        false,
        "still false after insert -> " + el.inputmask.opts.insertMode
      );
    }
  );

  qunit.test(
    "insertMode:false via data-inputmask blocks the INSERT toggle #2847",
    function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append(
        "<input type=\"text\" id=\"testmask\" data-inputmask=\"'mask':'9999', 'insertMode':'false'\" />"
      );
      const el = document.getElementById("testmask");
      Inputmask().mask(el);
      el.focus();
      assert.equal(el.inputmask.opts.insertMode, false, "attr applied");
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        false,
        "still false after insert -> " + el.inputmask.opts.insertMode
      );
    }
  );

  if (hasJqueryPlugin()) {
    qunit.test("jQuery plugin insertMode:false", function (assert) {
      const $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" />');
      const el = document.getElementById("testmask");
      window.jQuery("#testmask").inputmask("9999", { insertMode: false });
      el.focus();
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        false,
        "still false after insert -> " + el.inputmask.opts.insertMode
      );
    });
  } else {
    qunit.skip("jQuery plugin insertMode:false (no jQuery in this bundle)");
  }

  qunit.test(".option({insertMode:false}) blocks toggle", function (assert) {
    const el = setup({ mask: "9999" });
    el.inputmask.option({ insertMode: false });
    pressInsert(el);
    assert.equal(
      el.inputmask.opts.insertMode,
      false,
      "still false after insert -> " + el.inputmask.opts.insertMode
    );
  });

  for (const visual of [true, false]) {
    qunit.test(
      "overtype digits from static separators #2840 (insertModeVisual: " +
        visual +
        ")",
      function (assert) {
        const value = "16.03.25 - 17.03.25",
          el = setup({
            mask: "99.99.99 - 99.99.99",
            placeholder: "dd.mm.yy - dd.mm.yy",
            insertMode: false,
            insertModeVisual: visual,
            shiftPositions: false
          });

        for (const [separator, nextDigit] of [
          [2, 3],
          [5, 6],
          [8, 11],
          [9, 11],
          [10, 11],
          [13, 14],
          [16, 17]
        ]) {
          el.inputmask.setValue(value);
          $.caret(el, separator, separator + Number(visual));
          $(el).Type("8");

          const expected =
            value.slice(0, nextDigit) + "8" + value.slice(nextDigit + 1);
          assert.equal(el.value, expected, "value from position " + separator);
          assert.equal(
            el.inputmask.unmaskedvalue(),
            expected.replace(/\D/g, "")
          );
          assert.deepEqual($.caret(el), {
            begin: nextDigit + 1,
            end: nextDigit + 1 + Number(visual)
          });
        }
      }
    );

    qunit.test(
      "overtype at trailing separator remains unchanged (insertModeVisual: " +
        visual +
        ")",
      function (assert) {
        const el = setup({
          mask: "99--",
          insertMode: false,
          insertModeVisual: visual,
          shiftPositions: false
        });
        el.inputmask.setValue("12--");

        for (const pos of [2, 3, 4]) {
          const end = Math.min(pos + Number(visual), 4);
          $.caret(el, pos, end);
          $(el).Type("8");
          assert.equal(el.value, "12--");
          assert.equal(el.inputmask.unmaskedvalue(), "12");
          assert.deepEqual($.caret(el), { begin: pos, end });
        }
      }
    );

    qunit.test(
      "overtype rejects invalid input after a separator (insertModeVisual: " +
        visual +
        ")",
      function (assert) {
        const el = setup({
          mask: "99-X9",
          definitions: { X: { validator: "[0-3]" } },
          insertMode: false,
          insertModeVisual: visual,
          shiftPositions: false
        });
        el.inputmask.setValue("12-24");
        const end = 2 + Number(visual);

        for (const key of ["8", "x"]) {
          $.caret(el, 2, end);
          $(el).Type(key);
          assert.equal(el.value, "12-24");
          assert.equal(el.inputmask.unmaskedvalue(), "1224");
          assert.deepEqual($.caret(el), { begin: 2, end });
        }
      }
    );
  }

  qunit.test(
    "insertModeToggle:false blocks the INSERT toggle",
    function (assert) {
      const el = setup({ mask: "9999", insertModeToggle: false });
      assert.equal(el.inputmask.opts.insertMode, true, "starts true");
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        true,
        "still true -> " + el.inputmask.opts.insertMode
      );
    }
  );

  qunit.test(
    "insertModeToggle:false wins over an explicit insertMode:true",
    function (assert) {
      const el = setup({
        mask: "9999",
        insertMode: true,
        insertModeToggle: false
      });
      pressInsert(el);
      assert.equal(
        el.inputmask.opts.insertMode,
        true,
        "still true -> " + el.inputmask.opts.insertMode
      );
    }
  );
}
