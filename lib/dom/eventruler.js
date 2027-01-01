import { HandleNativePlaceholder } from "../core/inputHandling";
import Inputmask from "../core/inputmask";
import { keys } from "../core/keycode.js";
import { getBufferTemplate } from "../core/positioning";

export { EventRuler };

// Queue by element because a focus listener can replace input.inputmask.
const deferred = new WeakMap();

function runDeferred(input) {
  if (input.inputmask.refreshValue) return; // a form reset has to be handled first
  deferred.get(input)?.forEach((run) => run());
}

const EventRuler = {
  on: function (input, eventName, eventHandler) {
    const $ = input.inputmask.dependencyLib;

    const ev = function (e) {
      if (e.originalEvent) {
        e = e.originalEvent || e; // get original event from jquery event
        arguments[0] = e;
      }
      // console.log(e.type);
      const that = this,
        inputmask = that.inputmask,
        opts = inputmask ? inputmask.opts : undefined;
      if (inputmask === undefined && this.nodeName !== "FORM") {
        // happens when cloning an object with jquery.clone
        const imOpts = $.data(that, "_inputmask_opts");
        $(that).off(); // unbind all events
        if (imOpts) {
          new Inputmask(imOpts).mask(that);
        }
      } else if (
        !["submit", "reset", "setvalue"].includes(e.type) &&
        this.nodeName !== "FORM" &&
        (that.disabled ||
          (that.readOnly &&
            !(
              (e.type === "keydown" &&
                (e.ctrlKey || e.metaKey) &&
                !e.altKey &&
                e.key?.toLowerCase() === keys.c) ||
              (opts.tabThrough === false && e.key === keys.Tab)
            )))
      ) {
        e.preventDefault();
      } else {
        switch (e.type) {
          case "input":
            if (inputmask.skipInputEvent === true) {
              inputmask.skipInputEvent = false;
              return e.preventDefault();
            }

            // #2855
            // Prevent duplicate input processing between keyEvent and inputFallBackEvent
            // This fixes Chinese IME duplication issue on Safari where both events fire for the same input
            // if (
            //   inputmask.lastInputEvent &&
            //   Date.now() - inputmask.lastInputEvent.time < 10 &&
            //   inputmask.lastInputEvent.data === e.data
            // ) {
            //   return;
            // }
            // Mark input as processed to prevent duplicate handling by keyEvent
            // This fixes Chinese IME duplication issue on Safari #2855
            inputmask.lastInputEvent = {
              time: Date.now(),
              data: e.data
            };

            // if (mobile) { //this causes problem see #2220
            // 	args = arguments;
            // 	setTimeout(function () { //needed for caret selection when entering a char on Android 8 - #1818
            // 		eventHandler.apply(that, args);
            // 		caret(that, that.inputmask.caretPos, undefined, true);
            // 	}, 0);
            // 	return false;
            // }
            break;
          case "keydown":
            // Prevent duplicate input processing between keyEvent and inputFallBackEvent #2855
            // This fixes Chinese IME duplication issue on Safari where both events fire for the same input
            if (
              inputmask.lastInputEvent &&
              Date.now() - inputmask.lastInputEvent.time < 10 &&
              inputmask.lastInputEvent.data === e.key
            ) {
              return false;
            }
            // Leave the native value for the input event during IME or autofill.
            if (e.key && e.key !== keys.Process && e.key !== keys.Unidentified)
              runDeferred(input);
            break;
          case "blur":
            // An earlier blur listener may have refocused the field.
            if (input.getRootNode().activeElement !== input) runDeferred(input);
            break;
          case "click":
          case "focus": {
            if (inputmask.validationEvent) {
              // #841
              inputmask.validationEvent = false;
              input.blur();
              HandleNativePlaceholder(
                input,
                (inputmask.isRTL
                  ? getBufferTemplate.call(inputmask).slice().reverse()
                  : getBufferTemplate.call(inputmask)
                ).join("")
              );
              setTimeout(function () {
                input.focus();
              }, opts.validationEventTimeOut);
              return false;
            }
            // Let Chrome finish updating the selection. A key or blur can
            // run the handler first, so remove it before calling it.
            const handlers = deferred.get(input) || new Set(),
              run = () => {
                if (handlers.delete(run) && input.inputmask) {
                  eventHandler.apply(that, arguments);
                }
              };
            handlers.add(run);
            deferred.set(input, handlers);
            setTimeout(run, 0);
            return; /* false */ // #2423
          }
        }
        const returnVal = eventHandler.apply(that, arguments);
        if (returnVal === false) {
          e.preventDefault();
          e.stopPropagation();
        }
        return returnVal;
      }
    };
    // add inputmask namespace to event
    eventName = `${eventName}.inputmask`;
    if (["submit.inputmask", "reset.inputmask"].includes(eventName)) {
      const form = input.form;
      if (form) {
        const handler = ev.bind(input);
        input.inputmask.events[eventName] = { form, handler };
        $(form).on(eventName, handler);
      }
    } else {
      $(input).on(eventName, ev);
    }
  },
  off: function (input, event) {
    if (input.inputmask) {
      const { dependencyLib: $, events } = input.inputmask;
      const removeAll = !event || event === ".inputmask";
      $(input).off(event || ".inputmask");
      for (const name of Object.keys(events)) {
        if (removeAll || name === event || name === `${event}.inputmask`) {
          const { form, handler } = events[name];
          $(form).off(name, handler);
          delete events[name];
        }
      }
    }
  }
};
