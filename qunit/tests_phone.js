import { keys } from "../lib/core/keycode";
import {
  registerPhone,
  registerPhoneCodes
} from "../packages/inputmask.phone/lib/inputmask.phone.extensions.js";
import {
  phone as phoneAll,
  phoneBe as phoneBeAll,
  phoneCa as phoneCaAll,
  phoneIt,
  phoneMx,
  phoneNl
} from "../packages/inputmask.phone/lib/phone-codes/index.js";
import phoneBeGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-be.generated.js";
import phoneCaGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-ca.generated.js";
import phoneFrGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-fr.generated.js";
import phoneHuGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-hu.generated.js";
import phoneItGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-it.generated.js";
import phoneMxGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-mx.generated.js";
import phoneRuGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-ru.generated.js";
import phoneUsGenerated from "../packages/inputmask.phone/lib/phone-codes/phone-us.generated.js";
import phoneGenerated from "../packages/inputmask.phone/lib/phone-codes/phone.generated.js";

export default function (qunit, Inputmask) {
  // Register against the bundle under test instead of importing the package
  // entry, which would resolve the peer dependency to a second Inputmask copy.
  registerPhone(Inputmask);
  registerPhoneCodes(Inputmask, "phone", phoneAll);
  registerPhoneCodes(Inputmask, "phonebe", phoneBeGenerated);
  registerPhoneCodes(Inputmask, "phoneBeGenerated", phoneBeGenerated);
  registerPhoneCodes(Inputmask, "phoneCaGenerated", phoneCaGenerated);
  registerPhoneCodes(Inputmask, "phoneca", phoneCaGenerated);
  registerPhoneCodes(Inputmask, "phoneFrGenerated", phoneFrGenerated);
  registerPhoneCodes(Inputmask, "phoneGenerated", phoneGenerated);
  registerPhoneCodes(Inputmask, "phoneHuGenerated", phoneHuGenerated);
  registerPhoneCodes(Inputmask, "phonehu", phoneHuGenerated);
  registerPhoneCodes(Inputmask, "phoneItGenerated", phoneItGenerated);
  registerPhoneCodes(Inputmask, "phonenl", phoneNl);
  registerPhoneCodes(Inputmask, "phoneRuGenerated", phoneRuGenerated);
  registerPhoneCodes(Inputmask, "phoneru", phoneRuGenerated);
  registerPhoneCodes(Inputmask, "phoneUsGenerated", phoneUsGenerated);

  // Simulator events must go through the instance used by Inputmask.
  const $ = Inputmask.dependencyLib;

  qunit.module("Phone masks");

  qunit.test("phone - all datasets imported", function (assert) {
    const datasets = {
        phone: phoneAll,
        phoneBe: phoneBeAll,
        phoneCa: phoneCaAll,
        phoneHu: phoneHuGenerated,
        phoneIt,
        phoneMx,
        phoneNl,
        phoneRu: phoneRuGenerated
      },
      expected = {
        phone: 245,
        phoneBe: 86,
        phoneCa: 83,
        phoneHu: 67,
        phoneIt: 234,
        phoneMx: 420,
        phoneNl: 172,
        phoneRu: 103
      };

    Object.keys(expected).forEach(function (name) {
      assert.equal(datasets[name].phoneCodes.length, expected[name], name);
    });
  });

  qunit.test("phone - Kosovo code", function (assert) {
    const kosovo = phoneAll.phoneCodes.filter(function (entry) {
      return entry.cc === "XK" && entry.mask.indexOf("+383") === 0;
    });

    assert.equal(kosovo.length, 1, "Generated Kosovo mask");
  });

  qunit.test("phoneca - generated canonical dataset", function (assert) {
    const formatted = Inputmask.format("+12262001234", { alias: "phoneca" });

    assert.equal(formatted, "+1 226-200-1234", "Result " + formatted);
  });

  qunit.test("phonehu - generated canonical dataset", function (assert) {
    assert.equal(
      Inputmask.format("+36201234567", { alias: "phonehu" }),
      "+36 20 123 4567",
      "Hungarian mobile uses international grouping"
    );
  });

  qunit.test("phoneru - generated canonical dataset", function (assert) {
    assert.equal(
      Inputmask.format("+73015555555", { alias: "phoneru" }),
      "+7 301 555-55-55",
      "Russian fixed-line uses international grouping"
    );
  });

  qunit.test("phonenl - generated canonical dataset", function (assert) {
    assert.equal(
      Inputmask.format("+3114010", { alias: "phonenl" }),
      "+31 14010",
      "5-digit UAN uses ungrouped format"
    );
    assert.equal(
      Inputmask.format("+31612345678", { alias: "phonenl" }),
      "+31 6 12345678",
      "mobile uses international grouping"
    );
  });

  qunit.test("generated libphonenumber mask", function (assert) {
    const formatted = Inputmask.format("+383 43 201 234", {
      alias: "phoneGenerated"
    });

    assert.equal(formatted, "+383 43 201 234", "Result " + formatted);
  });

  qunit.test(
    "metadata-generated country datasets: US, CA, FR",
    async function (assert) {
      for (const [alias, value, expected, country, type, city] of [
        [
          "phoneUsGenerated",
          "+12025550123",
          "+1 202-555-0123",
          "US",
          "FIXED_LINE_OR_MOBILE",
          "Washington D.C."
        ],
        [
          "phoneCaGenerated",
          "+12045550123",
          "+1 204-555-0123",
          "CA",
          "FIXED_LINE_OR_MOBILE",
          "Manitoba"
        ],
        [
          "phoneFrGenerated",
          "+33612345678",
          "+33 6 12 34 56 78",
          "FR",
          "MOBILE",
          undefined
        ]
      ]) {
        assert.equal(Inputmask.format(value, { alias }), expected, alias);
        const input = document.createElement("input");
        input.value = value;
        document.getElementById("qunit-fixture").appendChild(input);
        const instance = Inputmask(alias).mask(input);
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.equal(instance.getmetadata().cc, country, alias + " region");
        assert.equal(instance.getmetadata().type, type, alias + " type");
        assert.equal(instance.getmetadata().city, city, alias + " city");
      }
    }
  );

  qunit.test(
    "generated country datasets use canonical phone codes only",
    function (assert) {
      const datasets = [
        phoneBeGenerated,
        phoneCaGenerated,
        phoneFrGenerated,
        phoneHuGenerated,
        phoneItGenerated,
        phoneMxGenerated,
        phoneRuGenerated,
        phoneUsGenerated
      ];
      assert.ok(
        datasets.every(
          (dataset) =>
            !("maskPhoneCodes" in dataset) &&
            !("definitions" in dataset) &&
            !("keepStatic" in dataset)
        ),
        "generated datasets do not add input mask workarounds"
      );
    }
  );

  qunit.test(
    "generated country datasets contain only canonical phone codes",
    function (assert) {
      for (const dataset of [
        phoneBeGenerated,
        phoneCaGenerated,
        phoneFrGenerated,
        phoneHuGenerated,
        phoneItGenerated,
        phoneMxGenerated,
        phoneRuGenerated,
        phoneUsGenerated
      ]) {
        assert.notOk("maskPhoneCodes" in dataset, "no alternate input masks");
        assert.notOk("definitions" in dataset, "no synthetic definitions");
        assert.notOk(
          "keepStatic" in dataset,
          "no generated keepStatic override"
        );
      }
    }
  );

  qunit.test("phoneItGenerated - dataset metadata", function (assert) {
    const dataset = phoneItGenerated;
    assert.equal(dataset.countrycode, "39", "country calling code");
    assert.equal(dataset.phoneCodes.length, 539, "generated mask count");
    assert.ok(
      dataset.phoneCodes.every(function (entry) {
        return entry.cc === "IT" && entry.cd === "Italy" && entry.type;
      }),
      "entries identify Italy and have a number type"
    );
  });

  qunit.test("phoneBeGenerated - dataset metadata", function (assert) {
    const dataset = phoneBeGenerated;
    assert.equal(dataset.countrycode, "32", "country calling code");
    assert.ok(dataset.phoneCodes.length > 0, "masks are present");
    assert.ok(
      dataset.phoneCodes.every(function (entry) {
        return entry.cc === "BE" && entry.cd === "Belgium" && entry.type;
      }),
      "entries identify Belgium and have a number type"
    );
    assert.deepEqual(
      [...new Set(dataset.phoneCodes.map((entry) => entry.type))].sort(),
      [
        "FIXED_LINE",
        "MOBILE",
        "PREMIUM_RATE",
        "SHARED_COST",
        "TOLL_FREE",
        "UAN"
      ],
      "Belgian number types from metadata"
    );
    assert.ok(
      dataset.phoneCodes.some(function (entry) {
        return entry.mask === "+32 2 2## ## ##" && entry.city === "Brussels";
      }),
      "city is attached to its phone code"
    );
    const mobileCodes = dataset.phoneCodes.filter(function (entry) {
      return /^\+32 4[5-9]#/.test(entry.mask);
    });
    assert.equal(mobileCodes.length, 5, "all mobile masks are present");
    assert.ok(
      mobileCodes.every(function (entry) {
        return entry.type === "MOBILE" && !entry.city;
      }),
      "mobile type is set without a city label"
    );
    assert.notOk("cityPrefixes" in dataset, "no separate city-prefix list");
    assert.notOk(
      dataset.phoneCodes.some(function (entry) {
        return entry.mask.startsWith("+32 9 5");
      }),
      "invalid Ghent 95 range is omitted"
    );
    assert.notEqual(
      Inputmask.format("095123456", { alias: "phoneBeGenerated" }),
      "+32 9 512 34 56",
      "invalid 95 prefix is not accepted"
    );
  });

  qunit.test(
    "phoneBeGenerated - resolves numbering-area cities",
    async function (assert) {
      for (const [value, city, type] of [
        ["010123456", "Wavre", "FIXED_LINE"],
        ["012345678", "Tongeren", "FIXED_LINE"],
        ["022345678", "Brussels", "FIXED_LINE"],
        ["042123456", "Liège", "FIXED_LINE"],
        ["043123456", "Liège", "FIXED_LINE"],
        ["092345678", "Ghent", "FIXED_LINE"],
        ["080012345", undefined, "TOLL_FREE"],
        ["090012345", undefined, "PREMIUM_RATE"],
        ["078102345", undefined, "UAN"],
        ["078791234", undefined, "SHARED_COST"],
        ["0450001234", undefined, "MOBILE"]
      ]) {
        const input = document.createElement("input");
        input.value = value;
        document.getElementById("qunit-fixture").appendChild(input);
        const instance = Inputmask("phoneBeGenerated").mask(input);
        await new Promise((resolve) => setTimeout(resolve, 0));
        const metadata = instance.getmetadata();
        assert.equal(metadata.city, city, "city for " + value);
        assert.equal(metadata.type, type, "type for " + value);
      }
    }
  );

  qunit.test(
    "phoneBeGenerated - national and international values",
    function (assert) {
      const cases = [
        ["022345678", "+3222345678", "+32 2 234 56 78"],
        ["012345678", "+3212345678", "+32 12 34 56 78"],
        ["042123456", "+3242123456", "+32 4 212 34 56"],
        ["043123456", "+3243123456", "+32 4 312 34 56"],
        ["0450001234", "+32450001234", "+32 450 00 12 34"],
        ["080012345", "+3280012345", "+32 800 12 345"],
        ["090012345", "+3290012345", "+32 900 12 345"]
      ];

      cases.forEach(function ([national, international, expected]) {
        [national, international].forEach(function (value) {
          const formatted = Inputmask.format(value, {
            alias: "phoneBeGenerated"
          });
          assert.equal(formatted, expected, "format " + value);
          assert.equal(
            Inputmask.unmask(formatted, { alias: "phoneBeGenerated" }).replace(
              /\D/g,
              ""
            ),
            international.slice(1),
            "unmask " + value
          );
        });
      });
    }
  );

  qunit.test(
    "phoneBeGenerated - paste international numbers",
    async function (assert) {
      for (const [value, expected] of [
        ["+32450001234", "+32 450 00 12 34"],
        ["+3242123456", "+32 4 212 34 56"]
      ]) {
        const input = document.createElement("input");
        document.getElementById("qunit-fixture").appendChild(input);
        Inputmask("phoneBeGenerated").mask(input);
        input.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        $(input).paste(value);
        await new Promise((resolve) => setTimeout(resolve, 0));
        assert.equal(input.value, expected, "paste " + value);
      }
    }
  );

  qunit.test(
    "phoneBeGenerated - typing fixed and mobile numbers",
    async function (assert) {
      const cases = [
        ["22345678", "+32 2 234 56 78", "3222345678", "+32 2 2## ## ##"],
        ["42123456", "+32 4 212 34 56", "3242123456", "+32 4 2## ## ##"],
        ["43123456", "+32 4 312 34 56", "3243123456", "+32 4 3## ## ##"],
        ["450001234", "+32 450 00 12 34", "32450001234", "+32 45# ## ## ##"],
        ["490012345", "+32 490 01 23 45", "32490012345", "+32 49# ## ## ##"],
        ["80012345", "+32 800 12 345", "3280012345", "+32 800 ## ###"],
        ["90012345", "+32 900 12 345", "3290012345", "+32 90# ## ###"]
      ];

      for (const [value, expected, digits, mask] of cases) {
        const input = document.createElement("input");
        document.getElementById("qunit-fixture").appendChild(input);
        const instance = Inputmask("phoneBeGenerated").mask(input);
        input.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
        $(input).Type(value);
        await new Promise((resolve) => setTimeout(resolve, 0));

        const metadata = instance.getmetadata();
        assert.equal(input.value, expected, "type " + value);
        assert.equal(
          instance.unmaskedvalue().replace(/\D/g, ""),
          digits,
          "unmask " + value
        );
        assert.equal(metadata && metadata.cc, "BE", "metadata " + value);
        assert.equal(
          metadata && metadata.mask,
          mask,
          "canonical mask " + value
        );
        $.caret(input, input.value.length);
        $(input).SendKey(keys.Backspace);
        $(input).Type(value.slice(-1));
        assert.equal(input.value, expected, "backspace and retype " + value);
      }
    }
  );

  qunit.test(
    "phone - empty value keeps placeholder hidden (#8)",
    function (assert) {
      const done = assert.async(),
        $fixture = $("#qunit-fixture");
      $fixture.append('<input type="text" id="testmask" value="" />');
      const testmask = document.getElementById("testmask");

      Inputmask("phone").mask(testmask);

      setTimeout(function () {
        assert.equal(testmask.value, "", "Result " + testmask.value);
        done();
      }, 0);
    }
  );

  qunit.test("phonebe - type national number", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");

    Inputmask("phonebe").mask(testmask);
    testmask.focus();
    $("#testmask").Type("473890428");

    setTimeout(function () {
      assert.equal(
        testmask.value,
        "+32 473 89 04 28",
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  qunit.test("phonebe - national value 473890428", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");

    Inputmask("phonebe").mask(testmask);
    $(testmask).val("473890428");

    setTimeout(function () {
      assert.equal(
        testmask.value,
        "+32 473 89 04 28",
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  qunit.test("phone - international value", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append(
      '<input type="text" id="testmask" value="+32(473)890-428" />'
    );
    const testmask = document.getElementById("testmask");

    Inputmask("phone").mask(testmask);

    setTimeout(function () {
      assert.equal(
        testmask.value,
        "+32 473 89 04 28",
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  qunit.test("phone - national value", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" value="32473890428" />');
    const testmask = document.getElementById("testmask");

    Inputmask("phone").mask(testmask);

    setTimeout(function () {
      assert.equal(
        testmask.value,
        "+32 473 89 04 28",
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  // Upstream #7: typing the Armenian calling code must not become +1 ...
  qunit.test("phone - Armenian calling code", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");

    Inputmask("phone").mask(testmask);
    testmask.focus();
    $("#testmask").Type("37412345678");

    setTimeout(function () {
      assert.equal(
        testmask.value.indexOf("+374"),
        0,
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  // Upstream #9: German numbers must keep the +49 calling code.
  qunit.test("phone - German international value", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append(
      '<input type="text" id="testmask" value="+49 30 901820" />'
    );
    const testmask = document.getElementById("testmask");

    Inputmask("phone").mask(testmask);

    setTimeout(function () {
      assert.equal(
        testmask.value.indexOf("+49"),
        0,
        "Result " + testmask.value
      );
      done();
    }, 0);
  });

  // Example-based masks share +7 templates, so RU/KZ cannot be distinguished.
  qunit.test("phone - shared +7 calling code", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" value="+77172123456" />');
    const testmask = document.getElementById("testmask"),
      instance = Inputmask("phone").mask(testmask);

    setTimeout(function () {
      assert.equal(testmask.value.indexOf("+7"), 0, "Result " + testmask.value);
      assert.ok(
        ["KZ", "RU"].includes(instance.getmetadata().cc),
        "shared +7 metadata country"
      );
      done();
    }, 0);
  });

  // Upstream #13: countrycode restricts the mask list before masking a value.
  qunit.test("phone - countrycode filters autofill value", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" value="+79161234567" />');
    const testmask = document.getElementById("testmask");

    Inputmask("phone", { countrycode: "7" }).mask(testmask);

    setTimeout(function () {
      assert.equal(testmask.value.indexOf("+7"), 0, "Result " + testmask.value);
      assert.notEqual(testmask.value.indexOf("+1(242)"), 0, "no +1 mask");
      done();
    }, 0);
  });

  qunit.test("phonebe - backspace removes one digit", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append('<input type="text" id="testmask" />');
    const testmask = document.getElementById("testmask");

    Inputmask("phonebe", { nullable: false }).mask(testmask);
    $(testmask).val("+32473890428");
    testmask.focus();
    $.caret(testmask, testmask.value.length);
    $("#testmask").SendKey(keys.Backspace);

    setTimeout(function () {
      assert.equal(testmask.value.length, 16, "Result " + testmask.value);
      assert.equal(testmask.value.indexOf("+32"), 0, "no prefix");
      done();
    }, 0);
  });

  qunit.test("phonebe - metadata follows matched city", function (assert) {
    const done = assert.async(),
      $fixture = $("#qunit-fixture");
    $fixture.append(
      '<input type="text" id="testmask" value="+32(2)473-89-04" />'
    );
    const testmask = document.getElementById("testmask"),
      instance = Inputmask("phonebe").mask(testmask);

    setTimeout(function () {
      const metadata = instance.getmetadata();
      assert.equal(metadata.cc, "BE", "country");
      assert.equal(metadata.city, "Brussels", "city");
      done();
    }, 0);
  });
}
