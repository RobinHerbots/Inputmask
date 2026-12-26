export default function (qunit, Inputmask) {
  const $ = Inputmask.dependencyLib;

  qunit.module("Focus");

  function createInput(value = "") {
    $("#qunit-fixture").append(
      `<form><input type="text" id="testmask" value="${value}" /></form>`
    );
    return document.getElementById("testmask");
  }

  function afterTimeout() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  qunit.test("immediate blur clears the mask #2552", async (assert) => {
    const input = createInput();
    Inputmask("99-99").mask(input);

    input.focus();
    input.blur();
    await afterTimeout();
    assert.equal(input.inputmask._valueGet(), "");
  });

  qunit.test("refocusing on blur shows the mask", async (assert) => {
    const input = createInput();
    input.addEventListener("blur", () => input.focus(), { once: true });
    Inputmask("99-99").mask(input);

    input.focus();
    input.blur();
    await afterTimeout();
    assert.equal(input.inputmask._valueGet(), "__-__");
  });

  qunit.test.each(
    "type before the focus timeout",
    {
      prefix: { mask: "+1(99)99", typed: "12", result: "+1(12)__" },
      prefilled: { mask: "99-99", value: "12", typed: "34", result: "12-34" },
      currency: { mask: "currency", typed: "12", result: "12.00" }
    },
    async (assert, { mask, value, typed, result }) => {
      const input = createInput(value);
      Inputmask(mask).mask(input);

      input.focus();
      $(input).Type(typed);
      assert.equal(input.inputmask._valueGet(true), result);
      await afterTimeout();
      assert.equal(input.inputmask._valueGet(true), result);
    }
  );

  qunit.test("type before the click timeout", async (assert) => {
    const input = createInput("12");
    Inputmask("99-99").mask(input);

    input.focus();
    await afterTimeout();
    $.caret(input, 5);
    $(input).trigger("click").Type("34");
    assert.equal(input.value, "12-34");
  });

  qunit.test("a key does not undo a form reset", async (assert) => {
    const input = createInput();
    Inputmask("99-99").mask(input);
    input.value = "56-78";

    input.form.reset();
    input.focus();
    $(input).SendKey("Shift");
    await afterTimeout();
    assert.equal(input.inputmask.unmaskedvalue(), "");
  });

  qunit.test("remasking on focus still places the caret", async (assert) => {
    const input = createInput("12");
    Inputmask("99-99").mask(input);
    input.addEventListener("focus", () => {
      input.inputmask.option({ placeholder: "#" });
    });

    input.focus();
    input.select(); // Firefox and WebKit select on Tab after the focus event
    await afterTimeout();
    $(input).Type("7");
    assert.equal(input.value, "12-7#");
  });

  qunit.test.each(
    "keydown without a known key preserves autofill",
    {
      missing: new Event("keydown"),
      Unidentified: new KeyboardEvent("keydown", { key: "Unidentified" })
    },
    async (assert, keydown) => {
      const input = createInput();
      Inputmask("99-99").mask(input);

      input.focus();
      input.inputmask._valueSet("1234", true);
      input.dispatchEvent(keydown);
      input.dispatchEvent(new Event("input"));
      await afterTimeout();
      assert.equal(input.value, "12-34");
    }
  );
}
