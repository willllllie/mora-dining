"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import "./newsletter-signup.css";

const BREVO_SCRIPT = "https://sibforms.com/forms/end-form/build/main.js";
const BREVO_ACTION = "https://a97e8433.sibforms.com/serve/MUIFALiotQGhy6WAcF3EHRVSZrhghfWqXo6TWvaJzTwG03GwNUI61yriVpWcuU-7R0B1bRzHDFqcQWR6XUIhYkAaosiI38uHoMxpOmRbkqXbFJ2nZmoxqlEQdI8YtTGA5doYRfsOVdkhBHVIxrdOxBcBlGfd7c0xSszg91HT2Gd_adKJ6CrJ4xbx8oZyCIB_wwc4aMo5VkRfdql3xA==";

function configureBrevo() {
  Object.assign(window, {
    REQUIRED_CODE_ERROR_MESSAGE: "Please choose a country code",
    LOCALE: "en",
    EMAIL_INVALID_MESSAGE: "Please enter a valid email address.",
    SMS_INVALID_MESSAGE: "The information provided is invalid. Please review the field format and try again.",
    REQUIRED_ERROR_MESSAGE: "This field cannot be left blank.",
    GENERIC_INVALID_MESSAGE: "The information provided is invalid. Please review the field format and try again.",
    INVALID_NUMBER: "The information provided is invalid. Please review the field format and try again.",
    INVALID_DATE: "Please enter a valid date",
    REQUIRED_MULTISELECT_MESSAGE: "Please select at least 1 option",
    translation: { common: {
      selectedList: "{quantity} list selected",
      selectedLists: "{quantity} lists selected",
      selectedOption: "{quantity} selected",
      selectedOptions: "{quantity} selected",
    } },
    AUTOHIDE: false,
  });
}

export default function NewsletterSignup() {
  const [scriptState, setScriptState] = useState<"loading" | "ready" | "error">("loading");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Brevo binds to #sib-form when this script executes. Re-load it whenever
    // the section mounts so client-side navigation gets a live form too.
    configureBrevo();
    const script = document.createElement("script");
    script.src = BREVO_SCRIPT;
    script.async = true;
    const loadTimeout = setTimeout(() => setScriptState("error"), 15000);
    script.onload = () => {
      clearTimeout(loadTimeout);
      // Brevo adds this attribute as it installs its AJAX submit handler.
      setScriptState(document.getElementById("sib-form")?.hasAttribute("novalidate") ? "ready" : "error");
    };
    script.onerror = () => {
      clearTimeout(loadTimeout);
      setScriptState("error");
    };
    document.body.appendChild(script);
    return () => {
      clearTimeout(loadTimeout);
      script.onload = null;
      script.onerror = null;
      script.remove();
    };
  }, []);

  useEffect(() => {
    if (scriptState !== "ready") return;
    const container = containerRef.current;
    const button = container?.querySelector<HTMLButtonElement>("button[type=submit]");
    const success = container?.querySelector("#success-message");
    const error = container?.querySelector("#error-message");
    if (!container || !button || !success || !error) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    const observeState = () => {
      if (success.classList.contains("sib-form-message-panel--active")) {
        clearTimeout(timeout);
        timeout = undefined;
        setIsSubmitting(false);
        setIsSubscribed(true);
        return;
      }
      const finished = error.classList.contains("sib-form-message-panel--active");
      if (finished || !button.disabled) {
        clearTimeout(timeout);
        timeout = undefined;
        setIsSubmitting(false);
      } else if (!timeout) {
        setIsSubmitting(true);
        timeout = setTimeout(() => {
          // Brevo's network-error path can leave the loader active if the
          // connection fails before it receives a JSON response.
          button.disabled = false;
          button.classList.remove("sib-form-block__button-disabled");
          button.querySelector("svg")?.classList.add("sib-hide-loader-icon");
          error.classList.add("sib-form-message-panel--active");
          setIsSubmitting(false);
          timeout = undefined;
        }, 30000);
      }
    };

    const observer = new MutationObserver(observeState);
    observer.observe(button, { attributes: true, attributeFilter: ["disabled"] });
    observer.observe(success, { attributes: true, attributeFilter: ["class"] });
    observer.observe(error, { attributes: true, attributeFilter: ["class"] });
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, [scriptState]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Never fall through to a full-page POST if Brevo's script is unavailable.
    if (scriptState !== "ready") {
      event.preventDefault();
      return;
    }
    containerRef.current?.querySelector("#error-message")?.classList.remove("sib-form-message-panel--active");
  };

  if (isSubscribed) {
    return (
      <section className="newsletter-signup" aria-label="Supper club email updates">
        <p className="newsletter-signup__confirmation" role="status">Subscribed! Stay tuned for updates.</p>
      </section>
    );
  }

  return (
    <section className="newsletter-signup" aria-label="Supper club email updates">
      <div id="sib-form-container" className="sib-form-container" ref={containerRef}>
        <div id="error-message" className="sib-form-message-panel" role="alert" aria-live="assertive">
          <span className="sib-form-message-panel__inner-text">Your subscription could not be saved. Please try again.</span>
        </div>
        <div id="success-message" className="sib-form-message-panel" role="status" aria-live="polite">
          <span className="sib-form-message-panel__inner-text">You&apos;ve successfully signed up for SUPPER SUPPER SUPPER notifications.</span>
        </div>
        <div id="sib-container" className="sib-container--large sib-container--vertical">
          <form id="sib-form" method="POST" action={BREVO_ACTION} data-type="subscription" onSubmit={handleSubmit}>
            <div className="newsletter-signup__row">
              <div className="sib-input sib-form-block newsletter-signup__field">
                <div className="form__entry entry_block">
                  <div className="form__label-row">
                    <div className="entry__field">
                      <label className="newsletter-signup__label" htmlFor="EMAIL">Email address</label>
                      <input className="input" type="email" id="EMAIL" name="EMAIL" autoComplete="email" placeholder="Email address" data-required="true" aria-describedby="email-error" required />
                    </div>
                  </div>
                  <label id="email-error" className="entry__error entry__error--primary" htmlFor="EMAIL" />
                </div>
              </div>
              <div className="sib-form-block newsletter-signup__action">
                <button className="sib-form-block__button sib-form-block__button-with-loader" form="sib-form" type="submit" disabled={scriptState !== "ready"}>
                  <svg className="icon clickable__icon progress-indicator__icon sib-hide-loader-icon" viewBox="0 0 512 512" aria-hidden="true">
                    <path d="M460.116 373.846l-20.823-12.022c-5.541-3.199-7.54-10.159-4.663-15.874 30.137-59.886 28.343-131.652-5.386-189.946-33.641-58.394-94.896-95.833-161.827-99.676C261.028 55.961 256 50.751 256 44.352V20.309c0-6.904 5.808-12.337 12.703-11.982 83.556 4.306 160.163 50.864 202.11 123.677 42.063 72.696 44.079 162.316 6.031 236.832-3.14 6.148-10.75 8.461-16.728 5.01z" />
                  </svg>
                  <span>Subscribe</span>
                </button>
              </div>
            </div>
            <input type="text" name="email_address_check" defaultValue="" className="input--hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <input type="hidden" name="locale" value="en" />
          </form>
        </div>
        {isSubmitting && <p className="newsletter-signup__progress" role="status">Submitting your email…</p>}
        {scriptState === "error" && <p className="newsletter-signup__script-error" role="alert">The signup form could not load. Please refresh and try again.</p>}
      </div>
    </section>
  );
}
