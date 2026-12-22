var Xi = Object.defineProperty;
var Ji = (o, e, n) => e in o ? Xi(o, e, { enumerable: !0, configurable: !0, writable: !0, value: n }) : o[e] = n;
var fi = (o, e, n) => Ji(o, typeof e != "symbol" ? e + "" : e, n);
import { jsxs as _, jsx as g, Fragment as it } from "react/jsx-runtime";
import ea, { useState as z, useRef as Y, useEffect as Ee, useMemo as Pn, useCallback as _e } from "react";
import ta from "react-dom";
class na extends Error {
  constructor(e = "Target form element could not be found in DOM.") {
    super(e), this.name = "FormNotFoundError";
  }
}
const ia = /* @__PURE__ */ new Set(["submit", "reset", "button", "image", "file"]), mi = /\(\s*(?:optional|वैकल्पिक|ऐच्छिक|voluntary|not required)\s*\)|\b(?:optional|वैकल्पिक|ऐच्छिक)\b/i, an = (o) => typeof CSS < "u" && typeof CSS.escape == "function" ? CSS.escape(o) : o.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, "\\$1"), Le = (o) => o ? o.replace(/\s+/g, " ").replace(/[*:\s]+$/, "").trim() : "", aa = (o) => {
  const e = o.cloneNode(!0);
  return e.querySelectorAll('input, select, textarea, button, [contenteditable="true"]').forEach((t) => t.remove()), e.textContent || "";
};
class Ze {
  /**
   * Deep multilingual label resolution across standard and non-standard DOM layouts.
   * Traverses aria attributes, <label for>, wrapping labels, preceding headings (h1-h6),
   * sibling elements, and parent container labels.
   * @param {HTMLElement} el
   * @param {HTMLElement} container
   * @returns {string}
   */
  static resolveLabel(e, n) {
    const t = e.getAttribute("aria-label");
    if (t && t.trim())
      return Le(t);
    const i = e.getAttribute("aria-labelledby");
    if (i) {
      const l = i.trim().split(/\s+/).map((b) => {
        const y = (n ? n.querySelector(`#${an(b)}`) : null) || document.getElementById(b);
        return y && y.textContent || "";
      }).filter(Boolean);
      if (l.length > 0)
        return Le(l.join(" "));
    }
    if (e.id) {
      const u = `label[for="${an(e.id)}"]`, l = (n ? n.querySelector(u) : null) || document.querySelector(u);
      if (l && l.textContent)
        return Le(l.textContent);
    }
    const r = e.closest("label");
    if (r) {
      const u = aa(r);
      if (u && u.trim())
        return Le(u);
    }
    let a = e.previousElementSibling;
    for (; a; ) {
      const u = a.tagName.toUpperCase();
      if (["LABEL", "SPAN", "P", "DIV", "B", "STRONG", "H1", "H2", "H3", "H4", "H5", "H6", "LEGEND", "TH", "TD"].includes(
        u
      )) {
        const l = a.textContent ? a.textContent.trim() : "";
        if (l)
          return Le(l);
      }
      a = a.previousElementSibling;
    }
    const s = e.closest('.form-group, .form-row, .field, .input-group, fieldset, [role="group"]');
    if (s) {
      const u = s.querySelector("label, legend, h1, h2, h3, h4, h5, h6, .label, .field-label");
      if (u && u !== e && !u.contains(e)) {
        const l = u.textContent ? u.textContent.trim() : "";
        if (l)
          return Le(l);
      }
    }
    let c = e.parentElement, h = 0;
    for (; c && c !== n && h < 2; ) {
      const u = c.tagName ? c.tagName.toUpperCase() : "";
      if (u === "FORM" || u === "BODY" || u === "HTML" || c.querySelectorAll('input:not([type="hidden"]), select, textarea, [contenteditable="true"]').length > 1) break;
      const b = c.querySelector("label, legend, .form-label, .field-label, .label");
      if (b && b !== e && !b.contains(e)) {
        const d = b.textContent ? b.textContent.trim() : "";
        if (d)
          return Le(d);
      }
      let y = c.previousElementSibling;
      for (; y; ) {
        const d = y.tagName ? y.tagName.toUpperCase() : "";
        if (["LABEL", "SPAN", "P", "DIV", "B", "STRONG", "H1", "H2", "H3", "H4", "H5", "H6", "LEGEND", "TH", "TD"].includes(d)) {
          const f = y.textContent ? y.textContent.trim() : "";
          if (f)
            return Le(f);
        }
        y = y.previousElementSibling;
      }
      c = c.parentElement, h++;
    }
    return Le(
      e.getAttribute("placeholder") || e.getAttribute("name") || e.id || ""
    );
  }
  /**
   * Checks whether an element is actively visible in DOM (not hidden by CSS display/visibility or hidden attribute).
   * @param {HTMLElement} el
   * @returns {boolean}
   */
  static isVisible(e) {
    return !(!e || e.style && (e.style.display === "none" || e.style.visibility === "hidden") || typeof e.closest == "function" && e.closest('[style*="display: none"], [style*="visibility: hidden"], [hidden], .hidden, [aria-hidden="true"]:not([role="tab"])'));
  }
  /**
   * Traverses any container (form, div, modal dialog, section) and extracts fields.
   * @param {HTMLElement | string} target
   * @param {object} [detectConfig={}]
   * @param {boolean} [detectConfig.onlyVisible=false]
   * @returns {Array<object>}
   */
  static detect(e, n = {}) {
    var u, l, b, y, d, f, x, v;
    let t = null;
    if (typeof e == "string" ? t = document.querySelector(e) : e && typeof e == "object" && e.nodeType === Node.ELEMENT_NODE && (t = e), !t)
      throw new na(
        typeof e == "string" ? `Target form element "${e}" was not found in the DOM.` : "Invalid or null DOM element provided to HTMLFormDetector."
      );
    const i = ["INPUT", "SELECT", "TEXTAREA"].includes(t.tagName) ? [t] : Array.from(
      t.querySelectorAll('input, select, textarea, [contenteditable="true"]')
    ), r = Array.from(
      t.querySelectorAll(
        '[role="combobox"], [role="listbox"], [aria-haspopup="listbox"], .custom-select, .tags-input, .pills-input, .chips-input'
      )
    ).filter((m) => !m.querySelector("input, select, textarea")), a = [], s = [...i, ...r];
    s.sort((m, p) => {
      if (m === p) return 0;
      const k = m.compareDocumentPosition(p);
      return k & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : k & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
    });
    const c = [], h = /* @__PURE__ */ new Set();
    for (const m of s) {
      if (h.has(m) || (h.add(m), n != null && n.onlyVisible && !Ze.isVisible(m)))
        continue;
      const p = m.tagName ? m.tagName.toLowerCase() : "div", k = (m.getAttribute("type") || "").toLowerCase(), T = m.getAttribute("contenteditable") === "true";
      if (p === "input" && ia.has(k) || p === "button" && !a.includes(m))
        continue;
      let I = k || "text";
      p === "select" ? I = "select" : p === "textarea" || T ? I = "textarea" : k === "file" || a.includes(m) ? I = "file" : m.getAttribute("role") === "combobox" || m.getAttribute("role") === "listbox" || (u = m.classList) != null && u.contains("custom-select") ? I = "select" : ((l = m.classList) != null && l.contains("tags-input") || (b = m.classList) != null && b.contains("pills-input") || (y = m.classList) != null && y.contains("chips-input")) && (I = "tags");
      const D = m.getAttribute("id") || "", L = m.getAttribute("name") || "", C = D || L || `field_${h.size}`, q = m.getAttribute("placeholder") || "";
      let K = Ze.resolveLabel(m, t), ne = m.hasAttribute("required") || m.required === !0 || m.getAttribute("aria-required") === "true";
      const M = (typeof m.closest == "function" ? m.closest(".form-group, .field, .input-group, .form-row, .col-4, .col-6, .col-12, .col-2") : null) || m.parentElement;
      if (!ne && M) {
        const H = M.querySelector("label, .form-label");
        H && ((d = H.classList) != null && d.contains("required") || (f = H.querySelector) != null && f.call(H, '.required, .required-star, [data-required="true"]') || /\*/.test(H.textContent || "")) && (ne = !0);
      }
      (mi.test(K) || mi.test(q)) && (ne = !1);
      const pe = m.getAttribute("pattern") || void 0, Q = m.getAttribute("min") || void 0, me = m.getAttribute("max") || void 0, xe = m.getAttribute("maxlength") ? parseInt(m.getAttribute("maxlength"), 10) : void 0;
      let j;
      if (p === "select")
        j = Array.from(m.querySelectorAll("option")).map((H) => ({
          label: Le(H.textContent || H.value || ""),
          value: H.value
        }));
      else if (I === "select" || I === "tags") {
        const H = m.querySelectorAll('[role="option"], li, .option, .tag-item, .pill-item, .chip');
        H.length > 0 && (j = Array.from(H).map((ie) => ({
          label: Le(ie.textContent || ie.getAttribute("data-value") || ""),
          value: ie.getAttribute("data-value") || ie.getAttribute("value") || Le(ie.textContent || "")
        })));
      } else if (p === "input" && k === "radio" && L) {
        const H = Array.from(
          (t || document).querySelectorAll(`input[type="radio"][name="${an(L)}"]`)
        );
        if (H.length > 0) {
          H.forEach((J) => h.add(J)), j = H.map((J) => {
            const ae = J.getAttribute("value") || "", Ie = Ze.resolveLabel(J, t) || ae;
            return {
              label: Le(Ie || ae),
              value: ae
            };
          });
          const ie = m.closest(".form-group, fieldset, .radio-pill-group, .radio-card-grid, .radio-group") || ((x = m.parentElement) == null ? void 0 : x.parentElement);
          if (ie) {
            const J = ie.querySelector(".form-label, legend, label:not(.radio-pill):not(.radio-card)");
            if (J) {
              const ae = Le(J.textContent || "");
              ae && (K = ae);
            }
          }
        }
      } else if (p === "input" && k === "checkbox" && L) {
        const H = Array.from(
          (t || document).querySelectorAll(`input[type="checkbox"][name="${an(L)}"]`)
        );
        if (H.length > 1) {
          H.forEach((J) => h.add(J)), I = "checkbox-group", j = H.map((J) => {
            const ae = J.getAttribute("value") || "", Ie = Ze.resolveLabel(J, t) || ae;
            return {
              label: Le(Ie || ae),
              value: ae
            };
          });
          const ie = m.closest('.form-group, fieldset, .form-row, .field, [role="group"]') || ((v = m.parentElement) == null ? void 0 : v.parentElement);
          if (ie) {
            const J = ie.querySelector(".form-label, legend, label:not(.checkbox-card):not(.checkbox-label):not(.checkbox-item)");
            if (J) {
              const ae = Le(J.textContent || "");
              ae && (K = ae);
            }
          }
        }
      }
      const O = {
        element: m,
        tagName: p,
        type: I,
        name: L,
        id: (I === "checkbox-group" || k === "radio") && L ? L : C,
        rawLabel: K,
        placeholder: q,
        required: ne
      }, B = m.value || (m.isContentEditable ? m.textContent : "") || "";
      B && typeof B == "string" && B.trim() && (O._initialDomValue = B.trim(), p === "select" || k === "radio" || k === "checkbox" || k === "range" || k === "color" || (O.value = B.trim())), pe !== void 0 && (O.pattern = pe), Q !== void 0 && (O.min = Q), me !== void 0 && (O.max = me), xe !== void 0 && !Number.isNaN(xe) && (O.maxLength = xe), j !== void 0 && (O.options = j), c.push(O);
    }
    return c;
  }
}
class gi {
  /**
   * Detects form fields from a supported source.
   * @param {{ type: 'html' | 'json', element?: HTMLElement | string, schema?: object }} source
   * @returns {Array<object>}
   */
  static detect(e) {
    if (!e || typeof e != "object")
      throw new Error("FormDetector requires a valid source configuration object.");
    switch (e.type) {
      case "html":
        return Ze.detect(e.element);
      case "json":
        throw new Error("JSON form parsing is handled via JSONFormParser (Phase 2).");
      default:
        throw new Error(`Unsupported source type: "${e.type}". Expected "html" or "json".`);
    }
  }
}
const E = Object.freeze({
  PERSON_FULL_NAME: "PERSON_FULL_NAME",
  PERSON_FIRST_NAME: "PERSON_FIRST_NAME",
  PERSON_LAST_NAME: "PERSON_LAST_NAME",
  FATHER_NAME: "FATHER_NAME",
  MOTHER_NAME: "MOTHER_NAME",
  SPOUSE_NAME: "SPOUSE_NAME",
  DATE_OF_BIRTH: "DATE_OF_BIRTH",
  AGE: "AGE",
  GENDER: "GENDER",
  PHONE_MOBILE: "PHONE_MOBILE",
  EMAIL_ADDRESS: "EMAIL_ADDRESS",
  STREET_ADDRESS: "STREET_ADDRESS",
  CITY: "CITY",
  STATE: "STATE",
  POSTAL_PINCODE: "POSTAL_PINCODE",
  GOVT_ID_AADHAAR: "GOVT_ID_AADHAAR",
  GOVT_ID_PAN: "GOVT_ID_PAN",
  FREEFORM_NOTES: "FREEFORM_NOTES",
  MULTI_SELECT_TAGS: "MULTI_SELECT_TAGS",
  FILE_ATTACHMENT: "FILE_ATTACHMENT",
  GENERIC_SELECT: "GENERIC_SELECT",
  GENERIC_CONFIRMATION: "GENERIC_CONFIRMATION",
  GENERIC_TEXT: "GENERIC_TEXT"
}), Fn = Object.freeze({
  [E.FATHER_NAME]: {
    exactTokens: [
      "father",
      "fathers",
      "fathername",
      "fathersname",
      "father_name",
      "fathers_name",
      "pita",
      "pitaji",
      "pitakanaam",
      "pita_ka_naam",
      "walid"
    ],
    phrases: [
      "father's name",
      "father name",
      "fathers name",
      "pita ka naam",
      "pitaji ka naam",
      "पिता का नाम",
      "पिता"
    ],
    negativeTokens: []
  },
  [E.MOTHER_NAME]: {
    exactTokens: [
      "mother",
      "mothers",
      "mothername",
      "mothersname",
      "mother_name",
      "mothers_name",
      "mata",
      "maata",
      "mataji",
      "matakanaam",
      "mata_ka_naam",
      "valida"
    ],
    phrases: [
      "mother's name",
      "mother name",
      "mothers name",
      "mata ka naam",
      "maata ka naam",
      "माता का नाम",
      "माता"
    ],
    negativeTokens: []
  },
  [E.SPOUSE_NAME]: {
    exactTokens: [
      "spouse",
      "spousename",
      "spouse_name",
      "husband",
      "wife",
      "pati",
      "patni",
      "jeevansathi",
      "shohar",
      "begum"
    ],
    phrases: [
      "spouse name",
      "husband's name",
      "wife's name",
      "husband name",
      "wife name",
      "pati ka naam",
      "patni ka naam",
      "पति का नाम",
      "पत्नी का नाम"
    ],
    negativeTokens: []
  },
  [E.PERSON_FIRST_NAME]: {
    exactTokens: [
      "firstname",
      "first_name",
      "fname",
      "pehla_naam",
      "givenname",
      "forename"
    ],
    phrases: [
      "first name",
      "given name",
      "forename",
      "pehla naam",
      "पहला नाम"
    ],
    negativeTokens: ["father", "mother", "spouse", "husband", "wife", "last", "sur", "pita", "mata", "middle"]
  },
  [E.PERSON_LAST_NAME]: {
    exactTokens: [
      "lastname",
      "last_name",
      "lname",
      "surname",
      "familyname",
      "family_name",
      "upnaam",
      "aakhri_naam"
    ],
    phrases: [
      "last name",
      "sur name",
      "surname",
      "family name",
      "upnaam",
      "aakhri naam",
      "उपनाम",
      "आखिरी नाम"
    ],
    negativeTokens: ["father", "mother", "spouse", "husband", "wife", "first", "pehla", "pita", "mata"]
  },
  [E.PERSON_FULL_NAME]: {
    exactTokens: [
      "name",
      "fullname",
      "full_name",
      "applicantname",
      "applicant_name",
      "candidatename",
      "candidate_name",
      "customername",
      "customer_name",
      "studentname",
      "student_name",
      "personname",
      "person_name",
      "naam",
      "poora_naam",
      "pooranaam",
      "puranaam"
    ],
    phrases: [
      "full name",
      "applicant name",
      "candidate name",
      "customer name",
      "student name",
      "your name",
      "person name",
      "poora naam",
      "apna naam",
      "pura naam",
      "पूरा नाम",
      "नाम"
    ],
    negativeTokens: [
      "father",
      "mother",
      "spouse",
      "husband",
      "wife",
      "pita",
      "mata",
      "pati",
      "patni",
      "first",
      "last",
      "sur",
      "middle",
      "company",
      "school",
      "college",
      "institute",
      "user",
      "org",
      "file",
      "court",
      "न्यायालय",
      "courtname",
      "accused",
      "आरोपी",
      "accusedname",
      "investigator",
      "विवेचक",
      "io",
      "officer",
      "अधिकारी",
      "witness",
      "गवाह",
      "victim",
      "पीड़ित",
      "hospital",
      "अस्पताल",
      "bank",
      "बैंक",
      "shop",
      "दुकान",
      "doctor",
      "वकील",
      "advocate",
      "judge"
    ]
  },
  [E.DATE_OF_BIRTH]: {
    exactTokens: [
      "dob",
      "dateofbirth",
      "date_of_birth",
      "birthdate",
      "birth_date",
      "bday",
      "birthday",
      "janamtithi",
      "janam_tithi",
      "janamdin",
      "janam_din"
    ],
    phrases: [
      "date of birth",
      "birth date",
      "birth day",
      "birthday",
      "janam tithi",
      "janam din",
      "dob",
      "जन्म तिथि",
      "जन्मदिन"
    ],
    negativeTokens: []
  },
  [E.AGE]: {
    exactTokens: [
      "age",
      "umar",
      "umr",
      "aayu",
      "varsh"
    ],
    phrases: [
      "age in years",
      "your age",
      "umar",
      "aayu",
      "उम्र",
      "आयु"
    ],
    negativeTokens: ["agent", "percentage", "coverage"]
  },
  [E.GENDER]: {
    exactTokens: [
      "gender",
      "sex",
      "biologicalsex",
      "biological",
      "ling",
      "linga"
    ],
    phrases: [
      "gender",
      "select gender",
      "biological sex",
      "biologicalsex",
      "sex",
      "ling",
      "लिंग"
    ],
    negativeTokens: []
  },
  [E.PHONE_MOBILE]: {
    exactTokens: [
      "phone",
      "mobile",
      "mob",
      "telephone",
      "contact",
      "contactnumber",
      "contactno",
      "contact_number",
      "contact_no",
      "cell",
      "cellphone",
      "whatsapp",
      "whatsappnumber",
      "phonenumber",
      "phone_number",
      "mobile_number",
      "mobileno",
      "mobile_no",
      "doorbhash"
    ],
    phrases: [
      "mobile number",
      "phone number",
      "contact number",
      "contact no",
      "mobile no",
      "phone no",
      "whatsapp number",
      "cell phone",
      "telephone number",
      "मोबाइल नंबर",
      "फ़ोन नंबर",
      "दूरभाष"
    ],
    negativeTokens: []
  },
  [E.EMAIL_ADDRESS]: {
    exactTokens: [
      "email",
      "e_mail",
      "emailaddress",
      "email_address",
      "emailid",
      "email_id",
      "mail",
      "mailid"
    ],
    phrases: [
      "email address",
      "email id",
      "e-mail",
      "email",
      "mail id",
      "इमेल",
      "ईमेल"
    ],
    negativeTokens: []
  },
  [E.STREET_ADDRESS]: {
    exactTokens: [
      "address",
      "street",
      "streetaddress",
      "street_address",
      "addressline",
      "address_line1",
      "address_line2",
      "addressline1",
      "addressline2",
      "residentialaddress",
      "permanentaddress",
      "currentaddress",
      "patta",
      "pata",
      "makaan"
    ],
    phrases: [
      "street address",
      "permanent address",
      "residential address",
      "home address",
      "postal address",
      "current address",
      "address line",
      "पता",
      "आवासीय पता",
      "घर का पता"
    ],
    negativeTokens: ["email", "ip", "mac"]
  },
  [E.CITY]: {
    exactTokens: [
      "city",
      "town",
      "district",
      "dist",
      "shahar",
      "shehar",
      "jila",
      "zilla",
      "nagarpalika"
    ],
    phrases: [
      "city",
      "town",
      "district",
      "shahar",
      "shehar",
      "jila",
      "शहर",
      "ज़िला",
      "जिला"
    ],
    negativeTokens: []
  },
  [E.STATE]: {
    exactTokens: [
      "state",
      "province",
      "region",
      "rajya",
      "prant"
    ],
    phrases: [
      "state",
      "province",
      "select state",
      "rajya",
      "राज्य",
      "प्रान्त"
    ],
    negativeTokens: ["statement", "united"]
  },
  [E.POSTAL_PINCODE]: {
    exactTokens: [
      "pincode",
      "pin_code",
      "pin",
      "postalcode",
      "postal_code",
      "zip",
      "zipcode",
      "zip_code"
    ],
    phrases: [
      "pin code",
      "pincode",
      "postal code",
      "zip code",
      "पिन कोड",
      "पिनकोड"
    ],
    negativeTokens: ["pinned", "pinpoint"]
  },
  [E.GOVT_ID_AADHAAR]: {
    exactTokens: [
      "aadhaar",
      "aadhar",
      "uid",
      "uidai",
      "aadhaarnumber",
      "aadharno",
      "aadhaar_no",
      "aadhar_number",
      "aadhaar_card"
    ],
    phrases: [
      "aadhaar number",
      "aadhar number",
      "aadhaar card",
      "aadhar card",
      "आधार कार्ड",
      "आधार नंबर",
      "आधार"
    ],
    negativeTokens: []
  },
  [E.GOVT_ID_PAN]: {
    exactTokens: [
      "pan",
      "pancard",
      "pan_card",
      "pannumber",
      "pan_number",
      "pan_no"
    ],
    phrases: [
      "pan number",
      "pan card",
      "pan no",
      "पैन कार्ड",
      "पैन नंबर"
    ],
    negativeTokens: ["panel", "pantry", "span", "japan", "company"]
  },
  [E.FREEFORM_NOTES]: {
    exactTokens: [
      "notes",
      "remarks",
      "comments",
      "description",
      "feedback",
      "message",
      "instructions",
      "details",
      "suggestion",
      "vivaran",
      "sandesh",
      "tippani",
      "sujhav",
      "freeform",
      "essay",
      "about"
    ],
    phrases: [
      "additional notes",
      "freeform text",
      "your message",
      "feedback",
      "description",
      "remarks",
      "comments",
      "tell us about yourself",
      "टिप्पणी",
      "विवरण",
      "सुझाव",
      "संदेश"
    ],
    negativeTokens: []
  },
  [E.MULTI_SELECT_TAGS]: {
    exactTokens: [
      "tags",
      "skills",
      "hobbies",
      "categories",
      "interests",
      "pills",
      "chips",
      "technologies"
    ],
    phrases: [
      "select tags",
      "add tags",
      "skills",
      "choose skills",
      "tags",
      "hobbies",
      "interests",
      "टैग",
      "कौशल"
    ],
    negativeTokens: []
  },
  [E.FILE_ATTACHMENT]: {
    exactTokens: [
      "resume",
      "document",
      "file",
      "attachment",
      "upload",
      "photo",
      "signature",
      "dastavej",
      "cv",
      "pdf"
    ],
    phrases: [
      "upload file",
      "attach resume",
      "upload document",
      "choose file",
      "upload photo",
      "दस्तावेज़",
      "फ़ाइल"
    ],
    negativeTokens: []
  },
  [E.GENERIC_CONFIRMATION]: {
    exactTokens: [
      "terms",
      "agree",
      "consent",
      "accept",
      "subscribe",
      "newsletter",
      "confirm",
      "declaration"
    ],
    phrases: [
      "terms and conditions",
      "i agree",
      "terms & conditions",
      "accept terms",
      "subscribe to newsletter",
      "declaration",
      "नियम और शर्तें"
    ],
    negativeTokens: []
  },
  [E.GENERIC_SELECT]: {
    exactTokens: ["select", "choice", "dropdown", "option", "category"],
    phrases: ["select option", "choose", "chunein", "चुनें"],
    negativeTokens: []
  },
  [E.GENERIC_TEXT]: {
    exactTokens: ["text", "description", "notes", "comments", "remarks", "other"],
    phrases: ["other details", "comments", "remarks", "विवरण"],
    negativeTokens: []
  }
}), ye = Object.freeze({
  EXACT_MATCH: 1,
  PARTIAL_MATCH: 0.85,
  TYPE_HEURISTIC: 0.75,
  FALLBACK: 0.4
});
class bi {
  /**
   * Evaluates if a given confidence score meets the minimum confidence gate.
   * @param {number} score
   * @returns {boolean}
   */
  static isAcceptable(e) {
    return typeof e == "number" && e >= 0.5;
  }
  /**
   * Normalizes a confidence score within the strict [0.0, 1.0] interval.
   * @param {number} score
   * @returns {number}
   */
  static normalize(e) {
    return typeof e != "number" || Number.isNaN(e) ? ye.FALLBACK : Math.min(1, Math.max(0, parseFloat(e.toFixed(2))));
  }
}
const rn = /* @__PURE__ */ new Set(["father", "fathers", "fathername", "fathersname", "pita", "pitaji", "walid"]), sn = /* @__PURE__ */ new Set(["mother", "mothers", "mothername", "mothersname", "mata", "maata", "mataji", "valida"]), on = /* @__PURE__ */ new Set(["spouse", "husband", "wife", "pati", "patni", "jeevansathi", "shohar", "begum"]), Dn = /* @__PURE__ */ new Set(["phone", "mobile", "mob", "contact", "cell", "whatsapp", "doorbhash"]), $n = /* @__PURE__ */ new Set([
  E.GENERIC_SELECT,
  E.GENERIC_CONFIRMATION,
  E.GENERIC_TEXT
]), Ct = (o) => o ? o.toLowerCase().replace(/['’]/g, "").split(/[^a-z0-9\u0900-\u097F]+/).filter(Boolean) : [], cn = (o) => o ? o.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9\u0900-\u097F]+/g, " ").trim() : "", Zn = (o) => o ? o.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, "") : "", Pe = (o, e) => {
  if (!o) return !1;
  const n = Ct(o);
  for (const i of n)
    if (e.has(i)) return !0;
  const t = Zn(o);
  for (const i of e)
    if (!(i === "cell" && t.includes("miscell")) && t.includes(i))
      return !0;
  return !1;
}, ra = (o, e) => o.id ? `#${o.id}` : o.name ? `${o.tagName || "input"}[name="${o.name}"]` : `${o.tagName || "input"}:nth-of-type(${e + 1})`;
class ai {
  /**
   * Classifies an unclassified field into a Canonical Form Schema AST node.
   * @param {object} rawField
   * @param {number} index
   * @returns {object} Canonical Field AST Node
   */
  static classify(e, n = 0) {
    const t = e.name || "", i = e.id || "", r = e.rawLabel || "", a = e.placeholder || "", s = (e.type || "text").toLowerCase(), c = (e.tagName || "input").toLowerCase();
    let h = null, u = 0;
    if (Pe(t, rn) || Pe(i, rn) || Pe(r, rn) || Pe(a, rn) ? (h = E.FATHER_NAME, u = ye.EXACT_MATCH) : Pe(t, sn) || Pe(i, sn) || Pe(r, sn) || Pe(a, sn) ? (h = E.MOTHER_NAME, u = ye.EXACT_MATCH) : (Pe(t, on) || Pe(i, on) || Pe(r, on) || Pe(a, on)) && (h = E.SPOUSE_NAME, u = ye.EXACT_MATCH), !h) {
      const x = Zn(t), v = Zn(i), m = Ct(t), p = Ct(i), k = [...m, ...p];
      for (const [T, I] of Object.entries(Fn)) {
        if ($n.has(T) || I.negativeTokens.some((C) => k.includes(C))) continue;
        if (I.exactTokens.includes(x) || I.exactTokens.includes(v) || I.exactTokens.some((C) => k.includes(C))) {
          h = T, u = ye.EXACT_MATCH;
          break;
        }
      }
    }
    if (!h && (r || s === "tel") && (s === "tel" || Pe(r, Dn) || Pe(t, Dn) || Pe(i, Dn)) && (h = E.PHONE_MOBILE, u = r ? ye.EXACT_MATCH : ye.TYPE_HEURISTIC), !h && r) {
      const x = cn(r), v = Ct(r);
      for (const [m, p] of Object.entries(Fn)) {
        if ($n.has(m) || p.negativeTokens.some((I) => v.includes(I))) continue;
        for (const I of p.phrases) {
          const D = cn(I);
          if (x === D) {
            h = m, u = ye.EXACT_MATCH;
            break;
          }
          if (x.includes(D)) {
            h = m, u = ye.PARTIAL_MATCH;
            break;
          }
        }
        if (h) break;
        if (p.exactTokens.some((I) => v.includes(I))) {
          h = m, u = ye.PARTIAL_MATCH;
          break;
        }
      }
    }
    if (!h && a) {
      const x = cn(a), v = Ct(a);
      for (const [m, p] of Object.entries(Fn))
        if (!($n.has(m) || p.negativeTokens.some((T) => v.includes(T)))) {
          for (const T of p.phrases)
            if (x.includes(cn(T))) {
              h = m, u = ye.PARTIAL_MATCH;
              break;
            }
          if (h) break;
          if (p.exactTokens.some((T) => v.includes(T))) {
            h = m, u = ye.PARTIAL_MATCH;
            break;
          }
        }
    }
    if (!h)
      switch (s) {
        case "tel":
          h = E.PHONE_MOBILE, u = ye.TYPE_HEURISTIC;
          break;
        case "email":
          h = E.EMAIL_ADDRESS, u = ye.TYPE_HEURISTIC;
          break;
        case "date":
          h = E.DATE_OF_BIRTH, u = ye.TYPE_HEURISTIC;
          break;
        case "file":
          h = E.FILE_ATTACHMENT, u = ye.EXACT_MATCH;
          break;
        case "tags":
        case "pills":
        case "checkbox-group":
          h = E.MULTI_SELECT_TAGS, u = ye.PARTIAL_MATCH;
          break;
        case "textarea":
          h = E.FREEFORM_NOTES, u = ye.PARTIAL_MATCH;
          break;
        case "checkbox":
          r && Ct(r).some((x) => ["agree", "terms", "consent", "newsletter", "subscribe"].includes(x)) && (h = E.GENERIC_CONFIRMATION, u = ye.PARTIAL_MATCH);
          break;
        default:
          c === "select" || Array.isArray(e.options) && e.options.length > 0 ? Array.isArray(e.options) && e.options.some(
            (v) => ["male", "female", "other", "purush", "mahila"].includes(
              (v.value || v.label || "").toLowerCase()
            )
          ) && (h = E.GENDER, u = ye.PARTIAL_MATCH) : c === "textarea" && (h = E.FREEFORM_NOTES, u = ye.PARTIAL_MATCH);
          break;
      }
    (!h || !bi.isAcceptable(u)) && (c === "select" || Array.isArray(e.options) && e.options.length > 0 ? h = E.GENERIC_SELECT : s === "checkbox" ? h = E.GENERIC_CONFIRMATION : c === "textarea" || s === "textarea" ? h = E.FREEFORM_NOTES : h = E.GENERIC_TEXT, u = ye.FALLBACK);
    const l = {};
    e.required && (l.required = !0), e.pattern && (l.regex = e.pattern), e.min !== void 0 && (l.min = e.min), e.max !== void 0 && (l.max = e.max), e.maxLength !== void 0 && (l.maxLength = e.maxLength), l.regex || (h === E.PHONE_MOBILE ? l.regex = "^[6-9]\\d{9}$" : h === E.POSTAL_PINCODE ? l.regex = "^\\d{6}$" : h === E.GOVT_ID_AADHAAR ? l.regex = "^\\d{12}$" : h === E.GOVT_ID_PAN && (l.regex = "^[A-Z]{5}[0-9]{4}[A-Z]$"));
    const b = e.id || e.name || `field_${String(n + 1).padStart(2, "0")}`, y = e.name || e.id || `field_${n + 1}`, d = e.type === "file" || s === "file";
    let f = e.options || null;
    return h === E.GENERIC_CONFIRMATION && (!f || f.length === 0) && (f = [
      { label: "Yes", value: !0 },
      { label: "No", value: !1 }
    ]), {
      id: b,
      name: y,
      targetSelector: ra(e, n),
      label: e.label || e.rawLabel || void 0,
      rawLabel: e.rawLabel || y,
      semanticType: h,
      type: e.type || s,
      inputType: s,
      confidence: bi.normalize(u),
      required: !!e.required,
      validationRules: l,
      options: f,
      status: d ? "skipped" : "pending",
      value: null,
      element: e.element || null
    };
  }
  /**
   * Compiles an array of unclassified fields into Canonical AST nodes.
   * @param {Array<object>} rawFields
   * @returns {Array<object>}
   */
  static classifyAll(e = []) {
    return e.map((n, t) => ai.classify(n, t));
  }
}
const ln = Object.freeze({
  [E.PERSON_FULL_NAME]: {
    en: "Full Name",
    hi: "पूरा नाम",
    hinglish: "Full Name"
  },
  [E.PERSON_FIRST_NAME]: {
    en: "First Name",
    hi: "पहला नाम",
    hinglish: "First Name"
  },
  [E.PERSON_LAST_NAME]: {
    en: "Last Name",
    hi: "उपनाम",
    hinglish: "Last Name"
  },
  [E.FATHER_NAME]: {
    en: "Father's Name",
    hi: "पिता का नाम",
    hinglish: "Father Name"
  },
  [E.MOTHER_NAME]: {
    en: "Mother's Name",
    hi: "माता का नाम",
    hinglish: "Mother Name"
  },
  [E.SPOUSE_NAME]: {
    en: "Spouse's Name",
    hi: "जीवनसाथी का नाम",
    hinglish: "Spouse Name"
  },
  [E.DATE_OF_BIRTH]: {
    en: "Date of Birth",
    hi: "जन्म तिथि",
    hinglish: "Date of Birth"
  },
  [E.AGE]: {
    en: "Age",
    hi: "उम्र",
    hinglish: "Age"
  },
  [E.GENDER]: {
    en: "Gender",
    hi: "लिंग",
    hinglish: "Gender"
  },
  [E.PHONE_MOBILE]: {
    en: "Mobile Number",
    hi: "मोबाइल नंबर",
    hinglish: "Mobile Number"
  },
  [E.EMAIL_ADDRESS]: {
    en: "Email Address",
    hi: "ईमेल पता",
    hinglish: "Email Address"
  },
  [E.STREET_ADDRESS]: {
    en: "Street Address",
    hi: "आवासीय पता",
    hinglish: "Street Address"
  },
  [E.CITY]: {
    en: "City",
    hi: "शहर",
    hinglish: "City"
  },
  [E.STATE]: {
    en: "State",
    hi: "राज्य",
    hinglish: "State"
  },
  [E.POSTAL_PINCODE]: {
    en: "PIN Code",
    hi: "पिन कोड",
    hinglish: "PIN Code"
  },
  [E.GOVT_ID_AADHAAR]: {
    en: "Aadhaar Number",
    hi: "आधार नंबर",
    hinglish: "Aadhaar Number"
  },
  [E.GOVT_ID_PAN]: {
    en: "PAN Number",
    hi: "पैन नंबर",
    hinglish: "PAN Number"
  },
  [E.GENERIC_CONFIRMATION]: {
    en: "Confirm (Yes / No)",
    hi: "पुष्टि करें (हाँ / ना)",
    hinglish: "Confirm (Yes / No)"
  },
  [E.FREEFORM_NOTES]: {
    en: "Remarks",
    hi: "टिप्पणी",
    hinglish: "Remarks"
  },
  [E.MULTI_SELECT_TAGS]: {
    en: "Select Options",
    hi: "विकल्प चुनें",
    hinglish: "Select Options"
  },
  [E.FILE_ATTACHMENT]: {
    en: "Upload File",
    hi: "फ़ाइल अपलोड करें",
    hinglish: "Upload File"
  }
}), lt = (o) => o ? String(o).replace(/\s+/g, " ").replace(/[*:\s\-.]+$/, "").replace(/\s*\((?:multi-select|select\s+multiple|cascading|datetime-local|input\s+type|0\s*-\s*10|required|optional)[^)]*\)/gi, "").replace(/[*:\s\-.]+$/, "").trim() : "", _r = Object.freeze({
  en: (o) => lt(o) || "Field",
  hi: (o) => lt(o) || "विवरण",
  hinglish: (o) => lt(o) || "Field"
}), zn = Object.freeze({
  [E.PHONE_MOBILE]: {
    en: "10 digits without country code",
    hi: "बिना देश कोड के 10 अंक",
    hinglish: "10 digits bina country code ke"
  },
  [E.POSTAL_PINCODE]: {
    en: "6-digit PIN code",
    hi: "6 अंकों का पिन कोड",
    hinglish: "6-digit postal PIN code"
  },
  [E.GOVT_ID_AADHAAR]: {
    en: "12-digit unique Aadhaar number",
    hi: "12 अंकों का आधार नंबर",
    hinglish: "12-digit Aadhaar number"
  },
  [E.GOVT_ID_PAN]: {
    en: "10-character alphanumeric PAN",
    hi: "10 अक्षरों का पैन नंबर",
    hinglish: "10-character alphanumeric PAN"
  },
  [E.DATE_OF_BIRTH]: {
    en: "Format: DD/MM/YYYY (e.g. 02/02/2005)",
    hi: "प्रारूप: DD/MM/YYYY (जैसे: 02/02/2005)",
    hinglish: "Format: DD/MM/YYYY (Jaise: 02/02/2005)"
  },
  [E.EMAIL_ADDRESS]: {
    en: "e.g., name@example.com",
    hi: "उदाहरण: name@example.com",
    hinglish: "Jaise: name@example.com"
  }
}), Nr = Object.freeze({
  en: {
    withOptions: (o) => lt(o) || "Select Option",
    general: (o) => lt(o) || "Select Option"
  },
  hi: {
    withOptions: (o) => lt(o) || "विकल्प चुनें",
    general: (o) => lt(o) || "विकल्प चुनें"
  },
  hinglish: {
    withOptions: (o) => lt(o) || "Select Option",
    general: (o) => lt(o) || "Select Option"
  }
}), un = Object.freeze({
  greeting: {
    en: "Welcome! Let's fill out this form together using your voice.",
    hi: "नमस्ते! आइए मिलकर आवाज़ के माध्यम से यह फॉर्म भरते हैं।",
    hinglish: "Namaste! Aaiye voice ke zariye yeh form bharte hain."
  },
  completed: {
    en: "The form is complete. Please review your details before submitting.",
    hi: "आपका फॉर्म पूरा हो गया है। कृपया सबमिट करने से पहले अपने विवरण की समीक्षा करें।",
    hinglish: "Aapka form poora ho gaya hai. Kripya review karein."
  },
  retry: {
    en: "That doesn't seem valid. Please try again.",
    hi: "यह सही नहीं लग रहा है। कृपया पुनः प्रयास करें।",
    hinglish: "Yeh sahi nahi lag raha hai. Kripya dobara batayein."
  },
  repeat: {
    en: "Repeating the question:",
    hi: "सवाल दोहराया जा रहा है:",
    hinglish: "Sawaal dohraya ja raha hai:"
  },
  tabTransition: {
    en: (o, e, n) => o ? `Part ${e}: ${o}.` : `Moving to Part ${e} of ${n}.`,
    hi: (o, e, n) => o ? `भाग ${e}: ${o} शुरू कर रहे हैं।` : `भाग ${e} शुरू कर रहे हैं।`,
    hinglish: (o, e, n) => o ? `Part ${e}: ${o} shuru kar rahe hain.` : `Part ${e} shuru kar rahe hain.`
  }
});
class Et {
  /**
   * Detects the appropriate TTS BCP-47 voice locale from the actual text content.
   * - Devanagari present (pure Hindi OR mixed Hindi+English) -> 'hi-IN'
   * - Pure Latin/English (no Devanagari) -> 'en-IN'
   * @param {string} text
   * @param {string} [fallbackLang='en']
   * @returns {'hi-IN' | 'en-IN'}
   */
  static detectSpeechLocale(e = "", n = "en") {
    if (e && typeof e == "string") {
      if (/[\u0900-\u097F]/.test(e))
        return "hi-IN";
      if (/[A-Za-z]/.test(e))
        return "en-IN";
    }
    return n === "hi" ? "hi-IN" : "en-IN";
  }
  /**
   * Transforms text into clean phonetic script for TTS vocalization without altering
   * or translating the actual written language (preserves English, Hindi, or mixed Hindi+English).
   * @param {string} text
   * @param {'hi' | 'en' | 'hinglish'} [lang='hi']
   * @returns {string}
   */
  static prepareForSpeech(e = "", n = "hi") {
    if (!e || typeof e != "string") return "";
    let t = e;
    t = t.replace(/[*#_~`]/g, ""), t = t.replace(
      /\s*\((?:multi-select|select\s+multiple|cascading|datetime-local|input\s+type|0\s*-\s*10|required|optional|वैकल्पिक|ऐच्छिक)[^)]*\)/gi,
      ""
    );
    const i = /[\u0900-\u097F]/.test(t), r = /[A-Za-z]/.test(t);
    return i && !r ? t = t.replace(/\b(?:FIR|fir|एफ\.?आई\.?आर\.?)\b/gi, "एफ.आई.आर.") : !i && r ? t = t.replace(/\b(?:FIR|fir)\b/gi, "F. I. R.") : i && r && (t = t.replace(/\b(?:FIR|fir|एफ\.?आई\.?आर\.?)\b/gi, "एफ.आई.आर.")), t = t.replace(/[()]/g, " "), t = t.replace(/\s+/g, " ").trim(), t;
  }
}
const Gt = (o, e = "Field") => {
  if (!o) return e;
  let n = String(o).trim();
  return n = n.replace(/[*:\s\-.]+$/, "").trim(), n = n.replace(
    /\s*\((?:multi-select|select\s+multiple|cascading|datetime-local|input\s+type|0\s*-\s*10|required|optional|वैकल्पिक|ऐच्छिक)[^)]*\)/gi,
    ""
  ).trim(), n = n.replace(/\s*\(?कृपया\s+(?:कोई\s+एक\s+)?विकल्प\s+चुनें\)?/gi, "").trim(), n = n.replace(/\s*\(?please\s+select(?:\s+(?:one|an)?\s+option)?\)?/gi, "").trim(), n = n.replace(/[*:\s\-.]+$/, "").trim(), n || e;
}, Xn = (o) => {
  if (!o) return !0;
  const e = String(o).trim().toLowerCase();
  return !e || e === "field" || e === "input" || e === "text" || e === "custom" || e === "dropdown" || e === "select" || e === "textarea" || e === "value" || e === "undefined" || e === "null" || /^(?:input|field|select|textarea|custom)[_\s-]*\d*$/i.test(e);
}, Bn = Object.freeze({
  "first name": "पहला नाम",
  "middle name": "मध्य नाम",
  "last name": "उपनाम",
  surname: "उपनाम",
  "full name": "पूरा नाम",
  name: "नाम",
  "father name": "पिता का नाम",
  "father's name": "पिता का नाम",
  "mother name": "माता का नाम",
  "mother's name": "माता का नाम",
  "spouse name": "जीवनसाथी का नाम",
  "spouse's name": "जीवनसाथी का नाम",
  "date of birth": "जन्म तिथि",
  dob: "जन्म तिथि",
  "birth date": "जन्म तिथि",
  age: "उम्र",
  gender: "लिंग",
  sex: "लिंग",
  "biological sex": "लिंग",
  mobile: "मोबाइल नंबर",
  "mobile number": "मोबाइल नंबर",
  phone: "फ़ोन नंबर",
  "phone number": "फ़ोन नंबर",
  "emergency contact person": "आपातकालीन संपर्क व्यक्ति",
  "emergency contact phone": "आपातकालीन फ़ोन नंबर",
  email: "ईमेल पता",
  "email address": "ईमेल पता",
  address: "आवासीय पता",
  "street address": "आवासीय पता",
  "residential address": "निवास पता",
  city: "शहर",
  district: "जिला",
  state: "राज्य",
  "pin code": "पिन कोड",
  pincode: "पिन कोड",
  "postal code": "पिन कोड",
  aadhaar: "आधार नंबर",
  "aadhaar number": "आधार नंबर",
  "aadhaar card number": "आधार कार्ड क्रमांक",
  pan: "पैन नंबर",
  "pan number": "पैन नंबर",
  fir: "एफ.आई.आर. नंबर",
  "fir no": "एफ.आई.आर. नंबर",
  "fir no.": "एफ.आई.आर. नंबर",
  "fir number": "एफ.आई.आर. नंबर",
  "crime number": "अपराध क्रमांक",
  "police station": "थाना",
  thana: "थाना",
  year: "वर्ष",
  court: "न्यायालय",
  "court name": "न्यायालय का नाम",
  "court name & case number": "न्यायालय का नाम व प्रकरण क्रमांक",
  accused: "आरोपी का नाम",
  "accused name": "आरोपी का नाम",
  "offender nature": "उक्त बदमाश किस प्रकृति का",
  "history sheeter": "हिस्ट्रीशीटर का नाम",
  "history sheeter name": "हिस्ट्रीशीटर का नाम",
  "offender full name": "निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का नाम",
  alias: "उपनाम या उर्फ",
  "alias / nickname": "उपनाम या उर्फ",
  "identification marks": "पहचान चिन्ह",
  height: "शारीरिक बनावट / कद",
  "height & physical build": "शारीरिक बनावट / कद",
  "place of birth": "जन्म स्थान",
  "vehicle details": "वाहन विवरण",
  occupation: "व्यवसाय / आजीविका",
  "occupation / livelihood": "व्यवसाय / आजीविका",
  "total previous offenses": "कुल पूर्व अपराधों की संख्या",
  "major crime category": "मुख्य अपराध श्रेणी",
  "sections applied": "लागू धाराएं",
  "current legal status": "वर्तमान स्थिति",
  "current status": "वर्तमान स्थिति",
  "investigating officer": "विवेचना अधिकारी",
  remarks: "टिप्पणी",
  notes: "टिप्पणी",
  "modus operandi & review notes": "विशेष समीक्षा व मोड्स ऑपरेंडी",
  weight: "वजन",
  "blood group": "रक्त समूह",
  "blood group & rh type": "रक्त समूह"
}), hn = Object.freeze({
  "अपराध क्रमांक": "Crime Number",
  "एफ.आई.आर. नंबर": "FIR No.",
  जिला: "District",
  थाना: "Police Station",
  वर्ष: "Year",
  "आरोपी का नाम": "Accused Name",
  "विवेचना अधिकारी": "Investigating Officer",
  "न्यायालय का नाम": "Court Name",
  "न्यायालय का नाम व प्रकरण क्रमांक": "Court Name & Case Number",
  "दोषमुक्ति का कारण": "Reason for Acquittal",
  "प्रस्तावित कार्रवाई": "Proposed Action",
  टिप्पणी: "Remarks",
  "पहला नाम": "First Name",
  "मध्य नाम": "Middle Name",
  उपनाम: "Last Name",
  "पूरा नाम": "Full Name",
  नाम: "Name",
  "पिता का नाम": "Father's Name",
  "माता का नाम": "Mother's Name",
  "जीवनसाथी का नाम": "Spouse's Name",
  "जन्म तिथि": "Date of Birth",
  उम्र: "Age",
  लिंग: "Gender",
  "मोबाइल नंबर": "Mobile Number",
  "फ़ोन नंबर": "Phone Number",
  ईमेल: "Email Address",
  "ईमेल पता": "Email Address",
  "निवास पता": "Residential Address",
  "आवासीय पता": "Street Address",
  पता: "Address",
  शहर: "City",
  राज्य: "State",
  "पिन कोड": "PIN Code",
  "आधार नंबर": "Aadhaar Number",
  "आधार कार्ड क्रमांक": "Aadhaar Card Number",
  "पैन नंबर": "PAN Number",
  "उक्त बदमाश किस प्रकृति का": "Offender Nature",
  "उक्त बदमाश किस प्रकृति का कृपया कोई एक विकल्प चुनें": "Offender Nature",
  "निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का नाम": "Offender Full Name",
  "हिस्ट्रीशीटर का नाम": "History Sheeter Name",
  "निगरानी/गुंडा बदमाश/गैंग हिस्ट्रीशीटर का पता": "Residential Address",
  "निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का मोबाईल नंबर": "Mobile Number",
  "निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का मोबाइल नंबर": "Mobile Number",
  "उपनाम / उर्फ": "Alias / Nickname",
  "उपनाम या उर्फ": "Alias / Nickname",
  "पहचान चिन्ह": "Identification Marks",
  "शारीरिक बनावट / कद": "Height & Physical Build",
  "जन्म स्थान": "Place of Birth",
  "वाहन विवरण": "Vehicle Details",
  "व्यवसाय / आजीविका": "Occupation / Livelihood",
  "कुल पूर्व अपराधों की संख्या": "Total Previous Offenses",
  "मुख्य अपराध श्रेणी": "Major Crime Category",
  "लागू धाराएं": "Sections Applied",
  "लागू धाराएं (BNS / IPC)": "Sections Applied (BNS / IPC)",
  "वर्तमान स्थिति": "Current Status",
  "विशेष समीक्षा व मोड्स ऑपरेंडी": "Modus Operandi & Review Notes",
  "विशेष समीक्षा": "Review Notes",
  "अतिरिक्त विवरण": "Additional Details"
}), sa = (o, e) => {
  const n = (o.rawLabel || "").replace(/\s*\*+\s*$/, "").trim(), t = (o.id || o.name || "").trim();
  return /(?:district|jila|zilla|ज़िला|जिला)/i.test(n) || /(?:^district$|firDistrict|jila|zilla)/i.test(t) ? { hi: "जिला", en: "District", hinglish: "District" }[e] : /(?:police\s*station|thana|थाना)/i.test(n) || /(?:^ps$|firPs|thana|policeStation)/i.test(t) ? { hi: "थाना", en: "Police Station", hinglish: "Police Station" }[e] : /(?:^year$|वर्ष|साल)/i.test(n) || /(?:firYear|crimeYear|^year$)/i.test(t) ? { hi: "वर्ष", en: "Year", hinglish: "Year" }[e] : /(?:major\s*crime|अपराध\s*श्रेणी|मुख्य\s*अपराध)/i.test(n) || /(?:majorCrime|crimeCategory)/i.test(t) ? { hi: "मुख्य अपराध श्रेणी", en: "Major Crime Category", hinglish: "Major Crime Category" }[e] : /(?:court\s*case|न्यायालय\s*का\s*नाम\s*व\s*प्रकरण|न्यायालय\s*प्रकरण)/i.test(n) || /(?:courtCase|caseNumber)/i.test(t) ? { hi: "न्यायालय का नाम व प्रकरण क्रमांक", en: "Court Name & Case Number", hinglish: "Court Name & Case Number" }[e] : /(?:court\s*name|न्यायालय\s*का\s*नाम|अदालत)/i.test(n) || /(?:courtName|^court$)/i.test(t) ? { hi: "न्यायालय का नाम", en: "Court Name", hinglish: "Court Name" }[e] : /(?:^(?:fir|crime|case)(?:_?no|_?num|_?number)?$|^dispFirNum$|^(?:fir|crime|case)$|\b(?:fir|crime|case)\s*(?:no|number|num|क्रमांक|संख्या)\b|^अपराध\s*क्रमांक$|^मुकदमा\s*नंबर$)/i.test(n) || /(?:^fir(?:_?no|_?num|_?number)?$|^crime(?:_?no|_?num|_?number)?$|^dispFirNum$|^firCrimeNumber$)/i.test(t) ? /अपराध\s*क्रमांक/i.test(n) || /crime/i.test(t) ? { hi: "अपराध क्रमांक", en: "Crime Number", hinglish: "Crime Number" }[e] : {
    hi: "एफ.आई.आर. नंबर",
    en: "FIR No.",
    hinglish: "FIR No."
  }[e] : /(?:accused|आरोपी|अभियुक्त|मुल्जिम)/i.test(n) || /(?:accusedName|^accused$)/i.test(t) ? { hi: "आरोपी का नाम", en: "Accused Name", hinglish: "Accused Name" }[e] : /(?:history\s*sheeter|हिस्ट्रीशीटर)/i.test(n) || /(?:historySheeter|^hs$|_hs$)/i.test(t) ? { hi: "हिस्ट्रीशीटर का नाम", en: "History Sheeter Name", hinglish: "History Sheeter Name" }[e] : /(?:investigator|विवेचक|विवेचना\s*अधिकारी|i\.o\.)/i.test(n) || /(?:investigatingOfficer|^io$|_io$)/i.test(t) ? { hi: "विवेचना अधिकारी", en: "Investigating Officer", hinglish: "Investigating Officer" }[e] : /(?:acquittal|दोषमुक्ति)/i.test(n) || /(?:acquittalReason|reasonForAcquittal)/i.test(t) ? { hi: "दोषमुक्ति का कारण", en: "Reason for Acquittal", hinglish: "Reason for Acquittal" }[e] : /(?:action|कार्रवाई|कारवाही|postreview)/i.test(n) || /(?:postReviewAction|^action$)/i.test(t) ? { hi: "प्रस्तावित कार्रवाई", en: "Proposed Action", hinglish: "Proposed Action" }[e] : /(?:remark|टिप्पणी|notes|comment)/i.test(n) || /(?:^remarks?$|^notes?$)/i.test(t) ? { hi: "टिप्पणी", en: "Remarks", hinglish: "Remarks" }[e] : /(?:alias|nickname|उपनाम|उर्फ)/i.test(n) || /(?:^alias$|^nickname$)/i.test(t) ? { hi: "उपनाम या उर्फ", en: "Alias", hinglish: "Alias" }[e] : /(?:type|प्रकार)/i.test(n) && /(?:badmash|निगरानी|गुंडा|offender|history)/i.test(n) || /(?:^type$|criminalType)/i.test(t) && /(?:badmash|निगरानी|गुंडा|offender|history)/i.test(n) ? { hi: "प्रकार / श्रेणी", en: "Classification Type", hinglish: "Classification Type" }[e] : /(?:status|स्थिति)/i.test(n) || /(?:^status$|^legalStatus$)/i.test(t) ? { hi: "वर्तमान स्थिति", en: "Status", hinglish: "Status" }[e] : /(?:residential\s*address|निवास|गाँव|ग्राम|मोहल्ला|street\s*address)/i.test(n) || /(?:residentialAddress|^address$)/i.test(t) && !/(?:email|e-mail|mail|web|ip)/i.test(t) ? { hi: "निवास पता", en: "Residential Address", hinglish: "Residential Address" }[e] : /(?:email|e-mail)/i.test(n) || /(?:^email$|^emailAddress$)/i.test(t) ? { hi: "ईमेल पता", en: "Email Address", hinglish: "Email Address" }[e] : /(?:witness|गवाह|साक्षी)/i.test(n) || /(?:^witness$)/i.test(t) ? { hi: "गवाह का नाम", en: "Witness Name", hinglish: "Witness Name" }[e] : /(?:victim|पीड़ित)/i.test(n) || /(?:^victim$)/i.test(t) ? { hi: "पीड़ित का नाम", en: "Victim Name", hinglish: "Victim Name" }[e] : null;
};
class Me {
  /**
   * Generates concise spoken and visual prompts for a Canonical Form Schema AST field.
   * Adheres to user instruction: Option 1 speaks ONLY what is written on the field
   * without verbose sentences. Prioritizes actual extracted DOM rawLabel.
   * @param {object} field Canonical AST Field node
   * @param {'en' | 'hi' | 'hinglish'} [language='hinglish']
   * @returns {{ spokenPrompt: string, displayPrompt: string, subtext: string }}
   */
  static generate(e, n = "hinglish") {
    var y, d, f;
    const t = ["en", "hi", "hinglish"].includes(n) ? n : "hinglish", i = e.rawLabel || e.label || e.placeholder || "", r = Gt(i, ""), a = !Xn(r), s = e.semanticType, c = s === E.GENERIC_CONFIRMATION || e.inputType === "checkbox" && !((y = e.type) != null && y.includes("group")) && (!e.options || e.options.length <= 1);
    let h = "", u = "", l = "";
    if (a)
      h = r, u = r;
    else {
      const x = sa(e, t);
      if (x)
        h = x, u = h;
      else {
        const v = e.name || "Field", m = Gt(v, "Field");
        let p = m;
        if (t === "hi") {
          const k = m.toLowerCase();
          Bn[k] ? p = Bn[k] : (d = ln[s]) != null && d.hi && (p = ln[s].hi);
        } else t === "en" ? hn[m] ? p = hn[m] : (f = ln[s]) != null && f.en && (p = ln[s].en) : hn[m] && (p = hn[m]);
        h = p, u = p;
      }
    }
    if (c)
      l = Et.detectSpeechLocale(u, t) === "hi-IN" ? "हाँ / ना बोलें या टैप करें" : "Answer Yes or No, or tap";
    else {
      const v = (Array.isArray(e.options) ? e.options : []).filter(
        (m) => m.value !== "" && m.label && !/select/i.test(m.label)
      );
      v.length > 0 && v.length <= 6 && !l && (l = v.map((m) => m.label || m.value).join(", "));
    }
    !l && zn[s] && zn[s][t] && (l = zn[s][t]);
    const b = Et.detectSpeechLocale(u, t);
    return {
      spokenPrompt: Et.prepareForSpeech(h, t),
      displayPrompt: u,
      subtext: l,
      speechLocale: b
    };
  }
  /**
   * Generates concise localized sub-prompts for step-by-step Date entry (Day -> Month -> Year).
   * @param {object} field
   * @param {'day' | 'month' | 'year' | 'full'} step
   * @param {'en' | 'hi' | 'hinglish'} [language='hinglish']
   * @param {object} [dateState]
   * @returns {{ spokenPrompt: string, displayPrompt: string, subtext: string, speechLocale?: string }}
   */
  static generateDateStepPrompt(e, n = "day", t = "hinglish", i = {}) {
    const r = ["en", "hi", "hinglish"].includes(t) ? t : "hinglish", a = e.rawLabel || e.label || "";
    let s = Gt(a, "");
    if ((!s || /^(?:dob|date_of_birth|birth_date|birthdate)$/i.test(s)) && (s = "Date of Birth"), n === "day" || n === "full") {
      const h = !!(a && !Xn(Gt(a, ""))) ? s : r === "hi" ? Bn[s.toLowerCase()] || (s === "Date of Birth" ? "जन्म तिथि" : s) : s, u = Et.detectSpeechLocale(h, r);
      return r === "hi" || u === "hi-IN" ? {
        spokenPrompt: h,
        displayPrompt: h,
        subtext: "तारीख बताएं (जैसे: 02/02/2005 या 2)",
        speechLocale: u
      } : r === "hinglish" ? {
        spokenPrompt: h,
        displayPrompt: h,
        subtext: "Date batayein (jaise: 02/02/2005 ya 2)",
        speechLocale: u
      } : {
        spokenPrompt: h,
        displayPrompt: h,
        subtext: "State complete date (DD/MM/YYYY) or day (1-31)",
        speechLocale: u
      };
    }
    if (n === "month") {
      const c = i.day || "01";
      return r === "hi" ? {
        spokenPrompt: "महीना",
        displayPrompt: "महीना (Month)",
        subtext: `तारीख: ${c} दर्ज है। अब महीना बताएं (1-12)`
      } : r === "hinglish" ? {
        spokenPrompt: "Month",
        displayPrompt: "Month / Mahina",
        subtext: `Day: ${c} darj hai. Ab mahina batayein (1-12)`
      } : {
        spokenPrompt: "Month",
        displayPrompt: "Month",
        subtext: `Day: ${c} saved. State month (1-12)`
      };
    }
    if (n === "year") {
      const c = i.day || "01", h = i.month || "01";
      return r === "hi" ? {
        spokenPrompt: "साल",
        displayPrompt: "साल (Year)",
        subtext: `तारीख: ${c}/${h} दर्ज है। अब साल बताएं (जैसे: 2005)`
      } : r === "hinglish" ? {
        spokenPrompt: "Year",
        displayPrompt: "Year / Saal",
        subtext: `Date: ${c}/${h} darj hai. Ab saal batayein (jaise 2005)`
      } : {
        spokenPrompt: "Year",
        displayPrompt: "Year",
        subtext: `Date: ${c}/${h} saved. State 4-digit year (e.g. 2005)`
      };
    }
    return Me.generate(e, t);
  }
  /**
   * Enforces Rule BR-QGN-03:
   * Prioritizes required fields before processing optional fields.
   * @param {Array<object>} fields
   * @returns {Array<object>}
   */
  static prioritizeFields(e = []) {
    const n = e.filter((i) => i.required), t = e.filter((i) => !i.required);
    return [...n, ...t];
  }
  /**
   * Retrieves the next pending field following BR-QGN-03 prioritization.
   * A field is considered pending if its status is 'pending' or not completed/skipped.
   * @param {Array<object>} fields
   * @returns {object | null}
   */
  static getNextPendingField(e = []) {
    return Me.prioritizeFields(e).find((t) => t.status !== "completed" && t.status !== "skipped") || null;
  }
}
const oa = [
  { pattern: /\b(new paragraph|double enter|नया पैराग्राफ)\b/gi, replacement: `

` },
  { pattern: /\b(new line|next line|line break|enter|नई लाइन|अगली लाइन)\b/gi, replacement: `
` },
  { pattern: /\b(full stop|fullstop|period|purna viram|पूर्ण विराम|पूर्णविराम|फुल स्टॉप|फुलस्टॉप|फुल स्टाप|डॉट)\b/gi, replacement: "." },
  { pattern: /\b(question mark|prashnavachak chinh|prashna chinh|प्रश्नवाचक चिन्ह|प्रश्नवाचक|क्वेश्चन मार्क|सवालिया निशान|swal nishan|sawal nishan)\b/gi, replacement: "?" },
  { pattern: /\b(exclamation mark|exclamation point|vismayadibodhak|विस्मयादिबोधक|एक्सक्लेमेशन)\b/gi, replacement: "!" },
  { pattern: /\b(comma|alpaviram|अल्पविराम|अल्प विराम|कोमा|कमा)\b/gi, replacement: "," },
  { pattern: /\b(colon|कॉलन|दो बिंदी|two dots|double dot)\b/gi, replacement: ":" },
  { pattern: /\b(semicolon|सेमीकॉलन)\b/gi, replacement: ";" },
  { pattern: /\b(hyphen|dash|minus|ऋण|डैश|हाइफ़न|हाइफन)\b/gi, replacement: "-" },
  { pattern: /\b(underscore)\b/gi, replacement: "_" },
  { pattern: /\b(forward slash|slash|oblique)\b/gi, replacement: "/" }
], ca = {
  // 0 - 10
  shunya: 0,
  sunya: 0,
  sifar: 0,
  शून्य: 0,
  सिफर: 0,
  ek: 1,
  ik: 1,
  एक: 1,
  do: 2,
  दो: 2,
  teen: 3,
  तीन: 3,
  chaar: 4,
  char: 4,
  चार: 4,
  paanch: 5,
  panch: 5,
  पांच: 5,
  पाँच: 5,
  chhah: 6,
  chhe: 6,
  che: 6,
  छह: 6,
  छः: 6,
  saat: 7,
  सात: 7,
  aath: 8,
  ath: 8,
  आठ: 8,
  nau: 9,
  नौ: 9,
  das: 10,
  dus: 10,
  दस: 10,
  // 11 - 20
  gyaarah: 11,
  gyarah: 11,
  gyrah: 11,
  gyara: 11,
  ग्यारह: 11,
  baarah: 12,
  barah: 12,
  baara: 12,
  बारह: 12,
  terah: 13,
  तेरह: 13,
  chaudah: 14,
  chauda: 14,
  choudah: 14,
  chouda: 14,
  चौदह: 14,
  pandrah: 15,
  pandra: 15,
  पंद्रह: 15,
  solah: 16,
  sola: 16,
  सोलह: 16,
  satrah: 17,
  satra: 17,
  सत्रह: 17,
  athaarah: 18,
  atharah: 18,
  athara: 18,
  athaara: 18,
  अठारह: 18,
  unnees: 19,
  unnis: 19,
  unees: 19,
  उन्नीस: 19,
  bees: 20,
  bis: 20,
  बीस: 20,
  // 21 - 30
  ikkees: 21,
  ikkis: 21,
  ikis: 21,
  ikkyas: 21,
  इक्कीस: 21,
  baees: 22,
  bais: 22,
  baies: 22,
  बाईस: 22,
  teees: 23,
  teis: 23,
  teies: 23,
  teess: 23,
  तेईस: 23,
  chaubees: 24,
  chaubis: 24,
  chobis: 24,
  chobees: 24,
  चौबीस: 24,
  pachchees: 25,
  pachees: 25,
  pachis: 25,
  pachhis: 25,
  पच्चीस: 25,
  chhabbees: 26,
  chhabbis: 26,
  chhabees: 26,
  chhabis: 26,
  छब्बीस: 26,
  sattaees: 27,
  sattais: 27,
  satais: 27,
  sataees: 27,
  सत्ताईस: 27,
  atthaees: 28,
  atthais: 28,
  athais: 28,
  athaees: 28,
  अट्ठाईस: 28,
  untees: 29,
  untis: 29,
  उनतीस: 29,
  tees: 30,
  tis: 30,
  तीस: 30,
  // 31 - 40
  ikattees: 31,
  ikattis: 31,
  iktis: 31,
  ikatees: 31,
  इकतीस: 31,
  battees: 32,
  battis: 32,
  बत्तीस: 32,
  taintees: 33,
  taintis: 33,
  tetis: 33,
  तैंतीस: 33,
  chauntees: 34,
  chauntis: 34,
  chautis: 34,
  चौंतीस: 34,
  paintees: 35,
  paintis: 35,
  पैंतीस: 35,
  chhattees: 36,
  chhattis: 36,
  छत्तीस: 36,
  saintees: 37,
  saintis: 37,
  सैंतीस: 37,
  adhtees: 38,
  adhtis: 38,
  aartis: 38,
  artis: 38,
  अड़तीस: 38,
  untaalees: 39,
  untalis: 39,
  unchalis: 39,
  unchaalees: 39,
  उनतालीस: 39,
  chaalees: 40,
  chaalis: 40,
  chalis: 40,
  चालीस: 40,
  // 41 - 50
  iktaalees: 41,
  iktalis: 41,
  इकतालीस: 41,
  bayaalees: 42,
  bayalis: 42,
  बयालीस: 42,
  taitaalees: 43,
  taitalis: 43,
  तैंतालीस: 43,
  chawalees: 44,
  chawalis: 44,
  chavalis: 44,
  चवालीस: 44,
  paitaalees: 45,
  paitalis: 45,
  पैंतालीस: 45,
  chhiyaalees: 46,
  chhiyalis: 46,
  छियालीस: 46,
  saintaalees: 47,
  saintalis: 47,
  सैंतालीस: 47,
  adhtaalees: 48,
  adhtalis: 48,
  aartalis: 48,
  अड़तालीस: 48,
  unchaas: 49,
  unchas: 49,
  उनचास: 49,
  pachaas: 50,
  pachas: 50,
  पचास: 50,
  // 51 - 60
  ikyaavan: 51,
  ikyawan: 51,
  ikkyavan: 51,
  इक्यावन: 51,
  baavan: 52,
  bawan: 52,
  बावन: 52,
  tirpan: 53,
  tirepan: 53,
  तिरपन: 53,
  chauvan: 54,
  chawan: 54,
  चौवन: 54,
  pachpan: 55,
  पचपन: 55,
  chhappan: 56,
  chhapan: 56,
  छप्पन: 56,
  sattaavan: 57,
  sattawan: 57,
  सत्तावन: 57,
  atthaavan: 58,
  atthawan: 58,
  अट्ठावन: 58,
  unsath: 59,
  unsat: 59,
  उनसठ: 59,
  saath: 60,
  साठ: 60,
  // 61 - 70
  iksath: 61,
  iksat: 61,
  इकसठ: 61,
  baasath: 62,
  basath: 62,
  basat: 62,
  बासठ: 62,
  tirsath: 63,
  tirsat: 63,
  तिरसठ: 63,
  chaunsath: 64,
  chausath: 64,
  chosath: 64,
  चौंसठ: 64,
  painsath: 65,
  painsat: 65,
  पैंसठ: 65,
  chhiyaasath: 66,
  chhiyasath: 66,
  छियासठ: 66,
  sarsath: 67,
  sarsat: 67,
  सरसठ: 67,
  arhsath: 68,
  adhsath: 68,
  arsat: 68,
  अड़सठ: 68,
  unhattar: 69,
  unhatar: 69,
  उनहत्तर: 69,
  sattar: 70,
  satar: 70,
  सत्तर: 70,
  // 71 - 80
  ikhattar: 71,
  ikhatar: 71,
  इकहत्तर: 71,
  bahattar: 72,
  bahatar: 72,
  बहत्तर: 72,
  tihattar: 73,
  tihatar: 73,
  तिहत्तर: 73,
  chauhattar: 74,
  chauhatar: 74,
  चौहत्तर: 74,
  pachhattar: 75,
  pachhatar: 75,
  pachattar: 75,
  पचहत्तर: 75,
  chhihattar: 76,
  chhihatar: 76,
  छिहत्तर: 76,
  sathattar: 77,
  "sat-hattar": 77,
  sathatar: 77,
  सतहत्तर: 77,
  athhattar: 78,
  athattar: 78,
  athatar: 78,
  अठहत्तर: 78,
  unyaasi: 79,
  uniyasi: 79,
  unasi: 79,
  उन्यासी: 79,
  assi: 80,
  asi: 80,
  अस्सी: 80,
  // 81 - 90
  ikyaasi: 81,
  ikyasi: 81,
  इक्यासी: 81,
  bayaasi: 82,
  bayasi: 82,
  बयासी: 82,
  tiraasi: 83,
  tirasi: 83,
  tiriyasi: 83,
  तिरासी: 83,
  chauraasi: 84,
  chaurasi: 84,
  चौरासी: 84,
  pachaasi: 85,
  pachasi: 85,
  पचासी: 85,
  chhiyaasi: 86,
  chhiyasi: 86,
  छियासी: 86,
  sattaasi: 87,
  sattasi: 87,
  सत्तासी: 87,
  atthaasi: 88,
  atthasi: 88,
  अट्ठासी: 88,
  navaasi: 89,
  nawasi: 89,
  navasi: 89,
  नवासी: 89,
  nabbe: 90,
  nawwe: 90,
  nave: 90,
  नब्बे: 90,
  // 91 - 100
  ikyaanve: 91,
  ikyanve: 91,
  ikyanwe: 91,
  ikkyanve: 91,
  इक्यानवे: 91,
  baanve: 92,
  banve: 92,
  banwe: 92,
  बानवे: 92,
  tiraanve: 93,
  tiranve: 93,
  tiranwe: 93,
  tirranve: 93,
  तिरानवे: 93,
  chauraanve: 94,
  chauranve: 94,
  chauranwe: 94,
  चौरानवे: 94,
  pachaanve: 95,
  pachanve: 95,
  pachanwe: 95,
  picchyanve: 95,
  pachranve: 95,
  pichhanve: 95,
  पंचानवे: 95,
  chhiyaanve: 96,
  chhiyanve: 96,
  chhiyanwe: 96,
  छियानवे: 96,
  sattaanve: 97,
  sattanve: 97,
  sattanwe: 97,
  सत्तानवे: 97,
  atthaanve: 98,
  atthanve: 98,
  atthanwe: 98,
  अट्ठानवे: 98,
  nanyaanve: 99,
  ninyanve: 99,
  ninanwe: 99,
  निन्यानवे: 99,
  sau: 100,
  सौ: 100
}, la = {
  pehla: 1,
  pehli: 1,
  pahla: 1,
  pahli: 1,
  पहला: 1,
  पहली: 1,
  dusra: 2,
  dusri: 2,
  doosra: 2,
  doosri: 2,
  दूसरा: 2,
  दूसरी: 2,
  tisra: 3,
  tisri: 3,
  teesra: 3,
  teesri: 3,
  तीसरा: 3,
  तीसरी: 3,
  chautha: 4,
  chauthi: 4,
  चौथा: 4,
  चौथी: 4,
  panchva: 5,
  panchvi: 5,
  paanchva: 5,
  paanchvi: 5,
  पांचवां: 5,
  पांचवी: 5,
  chatha: 6,
  chathi: 6,
  chhattha: 6,
  chhati: 6,
  छठा: 6,
  छठी: 6,
  satva: 7,
  satvi: 7,
  saatva: 7,
  saatvi: 7,
  सातवां: 7,
  सातवीं: 7,
  athva: 8,
  athvi: 8,
  aathva: 8,
  aathvi: 8,
  आठवां: 8,
  आठवीं: 8,
  nauva: 9,
  nauvi: 9,
  नौवां: 9,
  नौवीं: 9,
  dasva: 10,
  dasvi: 10,
  दसवां: 10,
  दसवीं: 10,
  gyarahva: 11,
  gyarahvi: 11,
  gyaarahva: 11,
  ग्यारहवां: 11,
  barahva: 12,
  barahvi: 12,
  baarahva: 12,
  बारहवां: 12
}, Nt = {
  // English
  zero: 0,
  oh: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  // Comprehensive Hindi 0 - 100
  ...ca,
  ...la
}, jn = {
  // English
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  // Hindi / Hinglish Romanized
  bees: 20,
  pachees: 25,
  tees: 30,
  paintees: 35,
  chaalis: 40,
  chalis: 40,
  paitaalis: 45,
  pachaas: 50,
  pachas: 50,
  pachpan: 55,
  saath: 60,
  paunsath: 65,
  sattar: 70,
  pachattar: 75,
  assi: 80,
  pachasi: 85,
  nabbe: 90,
  pachanve: 95
}, Un = {
  // English
  hundred: 100,
  thousand: 1e3,
  million: 1e6,
  billion: 1e9,
  // Hindi / Indian numbering
  sau: 100,
  hazaar: 1e3,
  hazar: 1e3,
  lakh: 1e5,
  laakh: 1e5,
  crore: 1e7,
  karod: 1e7,
  सौ: 100,
  हजार: 1e3,
  हज़ार: 1e3,
  लाख: 1e5,
  करोड़: 1e7,
  करोड: 1e7
};
class ge {
  /**
   * Evaluates a list of consecutive number tokens into a number string.
   * If the tokens are single spoken digits (e.g., ["nine", "eight", "seven"]),
   * returns concatenated digits ("987").
   * If compound (e.g., ["twenty", "five"]), returns "25".
   * @param {string[]} words
   * @returns {string}
   */
  static parseNumberWords(e) {
    if (!e || e.length === 0) return "";
    if (e.length === 1 && e[0].toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, "") === "do")
      return e[0];
    let n = 0, t = 0, i = !0, r = "";
    for (const a of e) {
      const s = a.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, "");
      if (Nt[s] !== void 0 && Nt[s] < 10 ? r += Nt[s] : i = !1, Nt[s] !== void 0)
        t += Nt[s];
      else if (jn[s] !== void 0)
        t += jn[s];
      else if (Un[s] !== void 0) {
        const c = Un[s];
        t === 0 && (t = 1), t *= c, c >= 1e3 && (n += t, t = 0);
      }
    }
    return i && e.length > 1 ? r : String(n + t);
  }
  /**
   * Converts spoken number sequences in arbitrary text into numeric digits.
   * e.g. "I have twenty five apples" -> "I have 25 apples"
   * e.g. "nine eight seven six" -> "9876"
   * @param {string} text
   * @returns {string}
   */
  static convertNumbers(e) {
    if (!e || typeof e != "string") return "";
    const t = e.replace(/\b(?:double|डबल)\s+([a-zA-Z0-9\u0900-\u097F]+)/gi, "$1 $1").replace(/\b(?:triple|ट्रिपल)\s+([a-zA-Z0-9\u0900-\u097F]+)/gi, "$1 $1 $1").split(/(\s+)/), i = [];
    let r = [], a = "";
    for (let s = 0; s < t.length; s++) {
      const c = t[s];
      if (/^\s+$/.test(c)) {
        r.length > 0 ? a = c : i.push(c);
        continue;
      }
      const h = c.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, "");
      Nt[h] !== void 0 || jn[h] !== void 0 || Un[h] !== void 0 ? (r.push(c), a = "") : (r.length > 0 && (i.push(this.parseNumberWords(r)), a && i.push(a), r = [], a = ""), i.push(c));
    }
    return r.length > 0 && (i.push(this.parseNumberWords(r)), a && i.push(a)), i.join("");
  }
  /**
   * Intelligently restores punctuation (. , ? ! : ; -) in speech recognition transcripts.
   * Handles:
   * 1. Explicitly spoken punctuation cues in English, Hindi & Hinglish
   * 2. Implicit sentence boundaries (.): Triggered by transition phrases (after that, then, iske baad, fir, etc.)
   * 3. Implicit interrogative questions (?): Triggered by question words (why, what, where, kya, kyun, kaise, etc.)
   * 4. Implicit clause breaks (,): Triggered by coordinating conjunctions (lekin, kintu, parantu, although, while, etc.)
   * 5. Implicit exclamations (!): Triggered by distress/urgency words (help, danger, stop, bachao, pakdo, ruko, etc.)
   * 6. Automatic sentence capitalization & clean punctuation spacing
   * 
   * @param {string} text
   * @param {object} [options]
   * @param {boolean} [options.isLongForm=false] Whether input is multi-sentence / free-text
   * @param {string} [options.language='']
   * @returns {string}
   */
  static restorePunctuation(e, n = {}) {
    if (!e || typeof e != "string") return "";
    const { isLongForm: t = !1 } = n;
    let i = e;
    for (const { pattern: a, replacement: s } of oa)
      i = i.replace(a, s);
    if (i = i.replace(/\s+([,.?!:;)])/g, "$1"), i = i.replace(/([,.?!:;])(?=[A-Za-z\u0900-\u097F])/g, "$1 "), !!t) {
      i = i.replace(
        /(^|[.!?\n]\s*)(bachao|pakdo|ruko|khatra|sawdhan|help|stop|danger|fire|watch out|catch him|bhaago|alert|urgent|emergency|बचाओ|पकड़ो|रुको|सावधान|खतरा|भागो|आग|चोर)(\b)/gi,
        (y, d, f) => `${d}${f.charAt(0).toUpperCase() + f.slice(1)}!`
      );
      const a = [
        "although",
        "even though",
        "whereas",
        "while",
        "such as",
        "for example",
        "for instance",
        "because",
        "however",
        "therefore",
        "otherwise",
        "lekin",
        "kintu",
        "parantu",
        "jisme",
        "jisse",
        "jaise ki",
        "jabki",
        "joki",
        "halanki",
        "isliye",
        "warna",
        "anyatha",
        "लेकिन",
        "किंतु",
        "परंतु",
        "जिसमें",
        "जिससे",
        "जैसे कि",
        "जबकि",
        "हालाँकि",
        "इसलिए",
        "वरना",
        "अन्यथा"
      ];
      for (const y of a) {
        const d = y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), f = new RegExp(`([a-zA-Z0-9\\u0900-\\u097F]{2,}\\s+[a-zA-Z0-9\\u0900-\\u097F]{2,})\\s+(${d})\\b`, "gi");
        i = i.replace(f, (x, v, m) => /[,.?!:;]$/.test(v.trim()) ? x : `${v}, ${m}`);
      }
      const s = [
        "as follows",
        "the following",
        "details are as follows",
        "symptoms are as follows",
        "particulars are as follows",
        "following details",
        "following items",
        "following reasons",
        "nimnlikhit hai",
        "nimnlikhit",
        "nimnanusar hai",
        "nimnanusar",
        "is prakar hai",
        "vivaran nimnanusar",
        "निम्नलिखित हैं",
        "निम्नलिखित है",
        "निम्नलिखित",
        "निम्नानुसार हैं",
        "निम्नानुसार है",
        "निम्नानुसार",
        "विवरण निम्नानुसार"
      ];
      for (const y of s) {
        const d = y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), f = new RegExp(`(^|[.!?\\n]\\s*|[a-zA-Z0-9\\u0900-\\u097F]{2,}\\s+)(${d})\\b(?!\\s*[:])`, "gi");
        i = i.replace(f, (x, v, m) => `${v}${m}:`);
      }
      i = i.replace(
        /\b([01]?\d|2[0-3])\s+([0-5]\d)\s*(am|pm|baje|बजे|hours|hrs)\b/gi,
        "$1:$2 $3"
      ), i = i.replace(
        /\b(at|around|samay|lagbhag|समय|लगभग|वक्त)\s+([01]?\d|2[0-3])\s+([0-5]\d)\b/gi,
        "$1 $2:$3"
      ), i = i.replace(
        /\b(\d+)\s+(?:is\s+to|anupat|अनुपात)\s+(\d+)\b/gi,
        "$1:$2"
      ), i = i.replace(
        /(^|[.!?\n]\s*)(note|ps|subject|remark|remarks|reason|cause|diagnosis|symptoms|history|allegation|vishay|karan|lakshan|tippani|विषय|कारण|लक्षण|टिप्पणी)(?!\s*[:])(\s+)/gi,
        (y, d, f, x) => `${d}${f.charAt(0).toUpperCase() + f.slice(1)}: `
      );
      const c = [
        ["pre existing", "pre-existing"],
        ["follow up", "follow-up"],
        ["post mortem", "post-mortem"],
        ["non smoker", "non-smoker"],
        ["cross examination", "cross-examination"],
        ["on duty", "on-duty"],
        ["off duty", "off-duty"],
        ["day to day", "day-to-day"],
        ["full time", "full-time"],
        ["part time", "part-time"],
        ["first degree", "first-degree"],
        ["second degree", "second-degree"]
      ];
      for (const [y, d] of c) {
        const f = new RegExp(`\\b${y}\\b`, "gi");
        i = i.replace(f, d);
      }
      i = i.replace(
        /\b(\d+)\s*(?:to|se|tak|से|तक)\s*(\d+)\s*(days|years|months|weeks|hours|mins|minutes|kg|cm|percent|%|saal|mahine|hafte|ghante|din|साल|महीने|हफ्ते|घंटे|दिन|प्रतिशत)\b/gi,
        "$1-$2 $3"
      ), i = i.replace(
        /\b(19\d\d|20\d\d)\s*(?:to|-)\s*(19\d\d|20\d\d|\d{2})\b/gi,
        "$1-$2"
      );
      const h = [
        "after that",
        "subsequently",
        "furthermore",
        "meanwhile",
        "in addition",
        "thereafter",
        "finally",
        "next day",
        "at that time",
        "later on",
        "then",
        "iske baad",
        "is ke baad",
        "uske baad",
        "us ke baad",
        "fir",
        "phir",
        "tathapashchat",
        "tadanusaar",
        "is dauran",
        "agle din",
        "dusre din",
        "wahi par",
        "tabhi",
        "is karan",
        "tatkal",
        "fauran",
        "tatpaschat",
        "इसके बाद",
        "फिर",
        "उसके बाद",
        "तदुपरांत",
        "इस दौरान",
        "अगले दिन",
        "दूसरे दिन",
        "तभी",
        "तत्काल",
        "फ़ौरन",
        "तत्पश्चात"
      ];
      for (const y of h) {
        const d = y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), f = new RegExp(`([a-zA-Z0-9\\u0900-\\u097F]{2,}\\s+[a-zA-Z0-9\\u0900-\\u097F]{2,})\\s+(${d})\\b`, "gi");
        i = i.replace(f, (x, v, m) => /[.!?\n:]$/.test(v.trim()) ? x : `${v}. ${m.charAt(0).toUpperCase() + m.slice(1)}`);
      }
      const u = [
        "why",
        "what",
        "where",
        "when",
        "who",
        "whom",
        "which",
        "how",
        "did you",
        "was there",
        "is there",
        "kya",
        "kyun",
        "kaise",
        "kab",
        "kahan",
        "kisne",
        "kisko",
        "kiska",
        "क्या",
        "क्यों",
        "कैसे",
        "कब",
        "कहाँ",
        "किसने",
        "किसको"
      ], l = [
        "nobody",
        "no one",
        "someone",
        "everyone",
        "we",
        "they",
        "he",
        "she",
        "police",
        "victim",
        "witness",
        "accused",
        "usne",
        "unhone",
        "maine",
        "humne",
        "koi",
        "kisi ne",
        "prarthi",
        "aaropi",
        "gawah",
        "उसने",
        "उन्होंने",
        "मैंने",
        "गवाह",
        "प्रार्थी"
      ];
      for (const y of u) {
        const d = y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        for (const f of l) {
          const x = f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), v = new RegExp(`(^|[.!?\\n]\\s*|(?<=[a-zA-Z0-9\\u0900-\\u097F]{2,})\\s+)(${d}\\s+[^.!?\\n]+?)\\s+(${x}\\b)`, "gi");
          i = i.replace(v, (m, p, k, T) => {
            if (/[.!?:]$/.test(k.trim())) return m;
            if (k.trim().split(/\s+/).length >= 3) {
              const D = /^[.!?\n]\s*$/.test(p) ? p : p ? ". " : "", L = k.charAt(0).toUpperCase() + k.slice(1), C = T.charAt(0).toUpperCase() + T.slice(1);
              return `${D}${L}? ${C}`;
            }
            return m;
          });
        }
      }
      for (const y of u) {
        const d = y.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), f = new RegExp(`(^|[.!?\\n]\\s*)(${d}\\s+[^.!?\\n]+?)(?=\\s+[A-Z]|[.!?\\n]|$)`, "gi");
        i = i.replace(f, (x, v, m) => /[.!?:]$/.test(m.trim()) ? x : m.trim().split(/\s+/).length >= 3 ? `${v}${m.trim()}?` : x);
      }
      const b = i.trim();
      if (t && b.length > 0 && !/[.!?।:-]$/.test(b)) {
        const y = b.match(/(?:^|[.!?\n]\s*)([^.!?\n]+)$/), d = y ? y[1].trim() : b;
        u.some((x) => new RegExp(`^${x}\\b`, "i").test(d)) && d.split(/\s+/).length >= 3 ? i = `${b}?` : i = `${b}.`;
      }
    }
    return i = i.replace(/\s+([,.?!:;)])/g, "$1"), i = i.replace(/([,.?!:;])(?=[A-Za-z\u0900-\u097F])/g, "$1 "), i = i.replace(/[ \t]+\n/g, `
`), i = i.replace(/\n[ \t]+/g, `
`), i = i.replace(/(?:^|[.!?\n]\s*)([a-z])/g, (a, s) => a.slice(0, -1) + s.toUpperCase()), i = i.replace(/\b(fir|bns|ipc|bnss|bsa|crpc|cctns|cra|sho|dsp|sp|ssp|dgp|io|asi|hc|si)\b/gi, (a) => a.toUpperCase()), i;
  }
  /**
   * Converts spoken punctuation cues into actual punctuation marks and applies
   * grammatical spacing & sentence capitalization.
   * e.g. "hello comma how are you question mark" -> "Hello, how are you?"
   * @param {string} text
   * @returns {string}
   */
  static convertPunctuation(e) {
    return ge.restorePunctuation(e, { isLongForm: !1 });
  }
  /**
   * Converts spoken "BY" / "by" / "बाय" / "बाई" / "की" / "ki" / "bata" / "slash" into "/" 
   * especially for FIR numbers (e.g. "120 by 2024" -> "120/2024", "45 ki 2024" -> "45/2024", "223 by 2027" -> "223/2027"),
   * sections (e.g. "302 by 34" -> "302/34"), or standalone slash dictation.
   * @param {string} text
   * @returns {string}
   */
  static convertSpokenSlash(e) {
    if (!e || typeof e != "string") return "";
    let n = e.trim();
    if (n = n.replace(/[०-९]/g, (r) => String.fromCharCode(r.charCodeAt(0) - 2406 + 48)), /^(?:by|bye|byy|बाय|बाई|भाई|भाय|bata|बटा|bate|बटे|batte|बट्टे|बट्टा|slash|forward\s+slash|oblique)$/i.test(n))
      return "/";
    n = n.replace(/^(?:by|bye|बाय|बाई|भाई|भाय|slash|forward\s+slash|oblique|\/)\s+(?=\d|[a-zA-Z\u0900-\u097F])/i, "");
    const t = /(\d+[a-zA-Z]?)\s*(?:by|By|BY|bye|byy|bi|bai|bar|barr|बाय|बाई|भाई|भाय|bata|बटा|bate|बटे|batte|बट्टे|बट्टा|ki|की|कि|ke|के|ka|का|mein|me|में|मे|slash|स्लैश|oblique|ऑब्लिक|oblik|stroke)\s*(\d+[a-zA-Z]?)/gi;
    let i = "";
    for (; i !== n; )
      i = n, n = n.replace(t, "$1/$2");
    return n = n.replace(
      /\b(cr|crime|fir|case|ipc|bns|spl|cc|crl)\s+(\d+[a-zA-Z]?)\s*(?:by|By|BY|बाय|बाई|भाई|भाय|ki|की|कि|ke|के|ka|का|mein|me|में|मे|bata|बटा|bate|बटे)\s*(\d+[a-zA-Z]?)\b/gi,
      "$1 $2/$3"
    ), n = n.replace(/\s*\/\s*/g, "/"), n.length > 1 && (n = n.replace(/^\/+/, "").replace(/\/+$/, "")), n.trim();
  }
  /**
   * Full pipeline formatter: applies punctuation, smart numbers, and trims cleanly.
   * @param {string} text
   * @param {object} [options]
   * @param {boolean} [options.autoPunctuation=true]
   * @param {boolean} [options.smartNumbers=true]
   * @param {boolean} [options.isLongForm=false]
   * @param {string} [options.language='']
   * @returns {string}
   */
  static format(e, n = {}) {
    if (!e || typeof e != "string") return "";
    const { autoPunctuation: t = !0, smartNumbers: i = !0, isLongForm: r = !1, language: a = "" } = n;
    let s = e;
    return t && (s = this.restorePunctuation(s, { isLongForm: r, language: a })), i && (s = this.convertNumbers(s)), s = this.convertSpokenSlash(s), s.trim();
  }
}
const dn = [
  {
    canonical: "रायपुर",
    english: "Raipur",
    aliases: [
      "raipur",
      "raypur",
      "raepur",
      "taypur",
      "taipur",
      "tai pur",
      "tay pur",
      "raepoor",
      "raypoor",
      "raipoor",
      "reypur",
      "ryepur",
      "raapur",
      "rae pur",
      "ray pur",
      "rai pur",
      "rypur",
      "raipur city",
      "raipur dist",
      "रायपुर",
      "राय पुर"
    ]
  },
  {
    canonical: "बिलासपुर",
    english: "Bilaspur",
    aliases: [
      "bilaspur",
      "bilaaspur",
      "vilaspur",
      "bilas pur",
      "bilaas pur",
      "blaspur",
      "bilaspore",
      "बिलासपुर",
      "बिलास पुर"
    ]
  },
  {
    canonical: "दुर्ग",
    english: "Durg",
    aliases: [
      "durg",
      "doorg",
      "dhurg",
      "durga",
      "darg",
      "dark",
      "bhilai",
      "durg bhilai",
      "दुर्ग",
      "दूर्ग",
      "भिलाई"
    ]
  },
  {
    canonical: "राजनांदगांव",
    english: "Rajnandgaon",
    aliases: [
      "rajnandgaon",
      "rajnandgao",
      "raj nand gaon",
      "rajnand gao",
      "raj nangaon",
      "rajnand town",
      "राजनांदगांव",
      "राजनांदगाँव"
    ]
  },
  {
    canonical: "कबीरधाम",
    english: "Kabirdham",
    aliases: [
      "kabirdham",
      "kabeerdham",
      "kabeerdam",
      "kabirdam",
      "kawardha",
      "kavardha",
      "kwardha",
      "कबीरधाम",
      "कवर्धा"
    ]
  },
  {
    canonical: "बेमेतरा",
    english: "Bemetara",
    aliases: ["bemetara", "bemetra", "bemetaraa", "vemetara", "vemetra", "बेमेतरा"]
  },
  {
    canonical: "बालोद",
    english: "Balod",
    aliases: ["balod", "baalod", "balodh", "ballod", "बालोद"]
  },
  {
    canonical: "बलौदाबाजार",
    english: "Balodabazar-Bhatapara",
    aliases: [
      "balodabazar",
      "baloda bazar",
      "baloda bzr",
      "balodabazaar",
      "bhatapara",
      "bhata para",
      "बलौदाबाजार",
      "भाटापारा"
    ]
  },
  {
    canonical: "धमतरी",
    english: "Dhamtari",
    aliases: ["dhamtari", "dhamtri", "dhamtary", "dham tari", "धमतरी"]
  },
  {
    canonical: "महासमुंद",
    english: "Mahasamund",
    aliases: ["mahasamund", "maha samund", "mahasamundh", "mahasamand", "महासमुंद"]
  },
  {
    canonical: "गरियाबंद",
    english: "Gariaband",
    aliases: ["gariaband", "gariyaband", "gariya band", "गरियाबंद"]
  },
  {
    canonical: "जांजगीर-चांपा",
    english: "Janjgir-Champa",
    aliases: [
      "janjgir",
      "janjgeer",
      "zanzgir",
      "champa",
      "chaampa",
      "janjgir champa",
      "जांजगीर",
      "चांपा",
      "जांजगीर-चांपा"
    ]
  },
  {
    canonical: "सक्ती",
    english: "Sakti",
    aliases: ["sakti", "shakti", "shakthi", "suckti", "सक्ती", "शक्ति"]
  },
  {
    canonical: "कोरबा",
    english: "Korba",
    aliases: ["korba", "kobra", "gorba", "korva", "kor ba", "कोरबा"]
  },
  {
    canonical: "रायगढ़",
    english: "Raigarh",
    aliases: ["raigarh", "raygarh", "raigadh", "rygarh", "raigar", "रायगढ़"]
  },
  {
    canonical: "मुंगेली",
    english: "Mungeli",
    aliases: ["mungeli", "mungli", "munglee", "मुंगेली"]
  },
  {
    canonical: "गौरेला-पेंड्रा-मरवाही",
    english: "Gaurela-Pendra-Marwahi",
    aliases: [
      "gpm",
      "gaurela",
      "gorela",
      "pendra",
      "marwahi",
      "gaurela pendra",
      "pendra marwahi",
      "गौरेला",
      "पेंड्रा",
      "मरवाही",
      "गौरेला-पेंड्रा-मरवाही"
    ]
  },
  {
    canonical: "सरगुजा",
    english: "Surguja",
    aliases: ["surguja", "sarguja", "sirguja", "ambikapur", "ambika pur", "ambikapoor", "सरगुजा", "अंबिकापुर"]
  },
  {
    canonical: "सूरजपुर",
    english: "Surajpur",
    aliases: ["surajpur", "soorajpur", "suraj pur", "सूरजपुर"]
  },
  {
    canonical: "बलरामपुर",
    english: "Balrampur",
    aliases: ["balrampur", "balram pur", "balrampoor", "ramanujganj", "बलरामपुर", "रामानुजगंज"]
  },
  {
    canonical: "कोरिया",
    english: "Korea",
    aliases: ["korea", "koriya", "baikunthpur", "ko riya", "कोरिया", "बैकुंठपुर"]
  },
  {
    canonical: "मनेंद्रगढ़-चिरमिरी-भरतपुर",
    english: "Manendragarh-Chirmiri-Bharatpur",
    aliases: [
      "mcb",
      "manendragarh",
      "manendra garh",
      "chirmiri",
      "bharatpur",
      "मनेंद्रगढ़",
      "चिरमिरी",
      "भरतपुर",
      "मनेंद्रगढ़-चिरमिरी-भरतपुर"
    ]
  },
  {
    canonical: "जशपुर",
    english: "Jashpur",
    aliases: ["jashpur", "jashpurnagar", "jashpoor", "जशपुर"]
  },
  {
    canonical: "बस्तर",
    english: "Bastar",
    aliases: ["bastar", "baster", "jagdalpur", "jagdal pur", "jugdalpur", "बस्तर", "जगदलपुर"]
  },
  {
    canonical: "दंतेवाड़ा",
    english: "Dantewada",
    aliases: ["dantewada", "dantewara", "dantevada", "south bastar", "दंतेवाड़ा"]
  },
  {
    canonical: "उत्तर बस्तर कांकेर",
    english: "Kanker",
    aliases: ["kanker", "kankar", "uttar bastar", "north bastar", "कांकेर", "उत्तर बस्तर कांकेर"]
  },
  {
    canonical: "कोंडागांव",
    english: "Kondagaon",
    aliases: ["kondagaon", "konda gaon", "kondagao", "कोंडागांव"]
  },
  {
    canonical: "नारायणपुर",
    english: "Narayanpur",
    aliases: ["narayanpur", "narayan pur", "narainpur", "नारायणपुर"]
  },
  {
    canonical: "सुकमा",
    english: "Sukma",
    aliases: ["sukma", "shukma", "sukhmna", "सुकमा"]
  },
  {
    canonical: "बीजापुर",
    english: "Bijapur",
    aliases: ["bijapur", "bija pur", "veejapur", "beejapur", "बीजापुर"]
  },
  {
    canonical: "मोहला-मानपुर-अंबागढ़ चौकी",
    english: "Mohla-Manpur-Ambagarh Chowki",
    aliases: [
      "mohla",
      "manpur",
      "ambagarh chowki",
      "mma",
      "mohola",
      "मोहला-मानपुर",
      "अंबागढ़ चौकी",
      "मोहला-मानपुर-अंबागढ़ चौकी"
    ]
  },
  {
    canonical: "खैरागढ़-छुईखदान-गंडई",
    english: "Khairagarh-Chhuikhadan-Gandai",
    aliases: [
      "khairagarh",
      "chhuikhadan",
      "gandai",
      "kcg",
      "khaira garh",
      "खैरागढ़",
      "छुईखदान",
      "गंडई",
      "खैरागढ़-छुईखदान-गंडई"
    ]
  },
  {
    canonical: "सारंगढ़-बिलाईगढ़",
    english: "Sarangarh-Bilaigarh",
    aliases: ["sarangarh", "bilaigarh", "sarangadh", "bilaigadh", "सारंगढ़", "बिलाईगढ़", "सारंगढ़-बिलाईगढ़"]
  }
], ua = [
  {
    canonical: "साकिन",
    aliases: ["sakin", "saakin", "sa kin", "sa keem", "saakeen", "साकीन"]
  },
  {
    canonical: "मजरूब",
    aliases: ["majroob", "majrub", "mazroob", "mazrub", "मजरुब"]
  },
  {
    canonical: "जप्ती पत्रक",
    aliases: ["zapti patrak", "jabti patrak", "zapti", "jabti", "जब्ती पत्रक", "जप्ती"]
  },
  {
    canonical: "चालान",
    aliases: ["chalan", "challan", "chalaan"]
  },
  {
    canonical: "रोजनामचा",
    aliases: ["rojnamcha", "roznamcha", "roj namcha", "roz namcha", "रोज़नामचा"]
  },
  {
    canonical: "कायमी",
    aliases: ["kayami", "kaymi", "kaaymi"]
  },
  {
    canonical: "मर्ग",
    aliases: ["marg", "murg intimation", "murg"]
  },
  {
    canonical: "सुपुर्दनामा",
    aliases: ["supurdnama", "supurd nama", "supurd naama"]
  },
  {
    canonical: "दस्ती",
    aliases: ["dasti", "dastee"]
  },
  {
    canonical: "घटनास्थल",
    aliases: ["ghatnasthal", "ghatna sthal", "ghatnashthal", "mauka-e-wardat"]
  },
  {
    canonical: "आरोपी",
    aliases: ["aaropi", "aropi", "aaropee", "अभियुक्त"]
  },
  {
    canonical: "प्रार्थी",
    aliases: ["prarthi", "praarthi", "fariyadi", "fariyaadi", "फरियादी"]
  },
  {
    canonical: "गिरफ्तारी पंचनामा",
    aliases: ["giraftari panchnama", "arrest panchanama", "giraftaari panchnama"]
  },
  {
    canonical: "सुराग रसी",
    aliases: ["surag rasani", "surag rasi", "suraag rasee"]
  },
  {
    canonical: "केस डायरी",
    aliases: ["case diary", "case dairy", "cd parcha", "केस डायरी पर्चा"]
  }
], ha = {
  "teen sau do": "302",
  "teen sau teen": "303",
  "teen sau char": "304",
  "teen sau saat": "307",
  "teen sau chhah": "306",
  "teen sau chauranve": "394",
  "teen sau baayanve": "392",
  "teen sau pachyaanve": "395",
  "teen sau chhiyattar": "376",
  "char sau bees": "420",
  "char sau atharah": "418",
  "char sau unnees": "419",
  chautis: "34",
  chautees: "34",
  "ek sau teen": "103",
  "ek sau char": "104",
  "ek sau gyarah": "111",
  "teen sau gyarah": "311"
};
class qe {
  /**
   * Calculates Levenshtein edit distance between two strings.
   * @param {string} a
   * @param {string} b
   * @returns {number}
   */
  static levenshteinDistance(e = "", n = "") {
    const t = e.toLowerCase(), i = n.toLowerCase(), r = t.length, a = i.length, s = Array.from({ length: r + 1 }, () => new Array(a + 1).fill(0));
    for (let c = 0; c <= r; c++) s[c][0] = c;
    for (let c = 0; c <= a; c++) s[0][c] = c;
    for (let c = 1; c <= r; c++)
      for (let h = 1; h <= a; h++)
        t[c - 1] === i[h - 1] ? s[c][h] = s[c - 1][h - 1] : s[c][h] = 1 + Math.min(s[c - 1][h], s[c][h - 1], s[c - 1][h - 1]);
    return s[r][a];
  }
  /**
   * Calculates normalized string similarity ratio (0.0 to 1.0).
   * @param {string} a
   * @param {string} b
   * @returns {number}
   */
  static similarity(e = "", n = "") {
    if (!e && !n) return 1;
    if (!e || !n) return 0;
    const t = qe.levenshteinDistance(e, n), i = Math.max(e.length, n.length);
    return i === 0 ? 1 : 1 - t / i;
  }
  /**
   * Normalizes BNS / IPC section phrases in speech.
   * Converts:
   * - "the far 302" -> "धारा 302"
   * - "dafa 302" -> "धारा 302"
   * - "section 302" -> "धारा 302"
   * - "dafa teen sau do" -> "धारा 302"
   * - "section 103 bns" -> "धारा 103 (BNS)"
   * @param {string} text
   * @returns {string}
   */
  static normalizeSections(e = "") {
    if (!e || typeof e != "string") return "";
    let n = e;
    for (const [t, i] of Object.entries(ha)) {
      const r = new RegExp(`\\b(?:dafa|dhara|section|the far|दफा|धारा)\\s+${t}\\b`, "gi");
      n = n.replace(r, `धारा ${i}`);
    }
    return n = n.replace(
      /\b(?:dafa|dhara|section|the far|दफा|धारा)\s+(\d{1,4}[a-z]?)\s+(?:bns|बीएनएस)\b/gi,
      "धारा $1 (BNS)"
    ), n = n.replace(
      /\b(?:dafa|the far|dara|dhara|section|दफा|दफ़ा|दफा नंबर)\s+(\d{1,4}[a-z]?)\b/gi,
      "धारा $1"
    ), n = n.replace(/\b(?:bns|बीएनएस)\s+(\d{1,4}[a-z]?)\b/gi, "धारा $1 (BNS)"), n = n.replace(
      /(?:^|\s)(?:dafa|the far|dara|dhara|section|दफा|दफ़ा|दफा नंबर|धारा)\s+(\d{1,4}[a-z]?)\s*(?:by|बाय|बाई|ki|की|ke|के|बटे|bata|\/)\s*(\d{1,4}[a-z]?)(?=$|\s|[.,])/gi,
      (t, i, r) => " धारा " + i + "/" + r
    ), n = n.replace(/\b(ipc|bns|bnss|bsa|crpc|cctns)\b/gi, (t) => t.toUpperCase()), n;
  }
  /**
   * Normalizes police ranks and abbreviations (DGP, SP, DSP, SHO, IO, etc.)
   * @param {string} text
   * @returns {string}
   */
  static normalizeRanks(e = "") {
    return !e || typeof e != "string" ? "" : e.replace(/\b(fir|bns|ipc|bnss|bsa|crpc|cctns|cra|sho|dsp|sp|ssp|dgp|io|asi|hc|si)\b/gi, (n) => n.toUpperCase());
  }
  /**
   * Corrects police legal and administrative vocabulary.
   * @param {string} text
   * @returns {string}
   */
  static normalizePoliceVocabulary(e = "") {
    if (!e || typeof e != "string") return "";
    let n = qe.normalizeRanks(e);
    for (const t of ua)
      for (const i of t.aliases) {
        const r = new RegExp(`\\b${i}\\b`, "gi");
        n = n.replace(r, t.canonical);
      }
    return n;
  }
  /**
   * Matches spoken district name against Chhattisgarh 33 Districts.
   * Supports exact alias matching, acoustic confusion matching, and fuzzy phonetic Levenshtein matching.
   * @param {string} text
   * @param {string} [language=''] Optional target language ('en', 'hi')
   * @returns {string} Normalized canonical district name or original text
   */
  static normalizeDistrict(e = "", n = "") {
    if (!e || typeof e != "string") return "";
    const t = e.toLowerCase().trim().replace(/[.,!?;:]/g, ""), i = n === "en", r = (c) => i ? c.english : c.canonical;
    for (const c of dn) {
      if (c.canonical === t || c.english.toLowerCase() === t)
        return r(c);
      for (const h of c.aliases)
        if (t === h.toLowerCase())
          return r(c);
    }
    for (const c of dn)
      for (const h of c.aliases)
        if (h.length >= 4 && t.includes(h.toLowerCase()))
          return r(c);
    let a = null, s = 0;
    for (const c of dn)
      for (const h of c.aliases) {
        const u = h.toLowerCase(), l = qe.levenshteinDistance(t, u), b = Math.max(t.length, u.length), y = 1 - l / b;
        (l <= 1 && b >= 4 || /(?:pur|garh|gaon|bazar|nagar|wada)$/i.test(t) && /(?:pur|garh|gaon|bazar|nagar|wada)$/i.test(u) && l <= 2 || y >= 0.8) && y > s && (s = y, a = c);
      }
    return a ? r(a) : e.trim();
  }
  /**
   * Replaces acoustic slips and district distortions within freeform sentences.
   * e.g. "near taypur thana" -> "near Raipur thana"
   * @param {string} text
   * @param {string} [language='']
   * @returns {string}
   */
  static normalizeInSentence(e = "", n = "") {
    if (!e || typeof e != "string") return "";
    let t = e;
    for (const i of dn) {
      const r = n === "en" ? i.english : i.canonical;
      for (const a of i.aliases)
        if (!(a.toLowerCase() === i.english.toLowerCase() || a === i.canonical) && !(a.toLowerCase().includes("city") || a.toLowerCase().includes("district") || a.toLowerCase().includes("dist")) && a.length >= 4) {
          const s = new RegExp(`\\b${a}\\b`, "gi");
          t = t.replace(s, r);
        }
    }
    return t;
  }
  /**
   * Unified police domain normalizer facade.
   * @param {string} text
   * @param {string} [semanticType]
   * @param {object} [field]
   * @returns {string}
   */
  static normalize(e = "", n = "", t = {}) {
    if (!e || typeof e != "string") return "";
    let i = e;
    const r = (t == null ? void 0 : t._engineLang) || (t == null ? void 0 : t.language) || "", a = `${(t == null ? void 0 : t.id) || ""} ${(t == null ? void 0 : t.name) || ""} ${(t == null ? void 0 : t.rawLabel) || ""}`.toLowerCase();
    return a.includes("district") || a.includes("zila") || a.includes("zilla") || a.includes("ज़िला") || a.includes("जिला") ? (i = qe.normalizeDistrict(i, r), i) : n === "PERSON_NAME" || n === "FULL_NAME" || n === "FIRST_NAME" || n === "LAST_NAME" || n === "ORGANIZATION" || /(?:name|accused|court|judge|io|investigator|reason|remark|action|comment|desc|detail|notes|address|place|thana|ps)/i.test(a) ? (i = qe.normalizeInSentence(i, r), i) : (i = qe.normalizeSections(i), i = qe.normalizePoliceVocabulary(i), i = qe.normalizeInSentence(i, r), i);
  }
}
const pt = {
  // English
  zero: "0",
  oh: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  // Hindi / Hinglish Romanized
  shunya: "0",
  sunya: "0",
  ek: "1",
  do: "2",
  teen: "3",
  tin: "3",
  char: "4",
  chaar: "4",
  paanch: "5",
  panch: "5",
  chhah: "6",
  che: "6",
  chhe: "6",
  saat: "7",
  sat: "7",
  aath: "8",
  ath: "8",
  nau: "9",
  no: "9",
  // Devanagari numerals
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
  // Devanagari words
  शून्य: "0",
  एक: "1",
  दो: "2",
  तीन: "3",
  चार: "4",
  पांच: "5",
  पाँच: "5",
  छह: "6",
  सात: "7",
  आठ: "8",
  नौ: "9"
}, pn = {
  picchyanve: 95,
  pachranve: 95,
  pichhanve: 95,
  chauranve: 94,
  tirranve: 93,
  banve: 92,
  ikkyanve: 91,
  nabbe: 90,
  navasi: 89,
  assi: 80,
  unasi: 79,
  sattar: 70,
  unhattar: 69,
  saath: 60,
  unsath: 59,
  pachaas: 50,
  pachas: 50,
  unchaas: 49,
  chaalis: 40,
  chalis: 40,
  untaalis: 39,
  tees: 30,
  untees: 29,
  atthais: 28,
  sattais: 27,
  chhabees: 26,
  chhabis: 26,
  pachees: 25,
  pachis: 25,
  chaubees: 24,
  chaubis: 24,
  teis: 23,
  bais: 22,
  ikkis: 21,
  bees: 20,
  unnees: 19,
  unees: 19,
  unnis: 19,
  athaarah: 18,
  satrah: 17,
  solah: 16,
  pandrah: 15,
  chaudah: 14,
  terah: 13,
  baarah: 12,
  gyaarah: 11,
  das: 10,
  dus: 10
}, ri = {
  // January (1)
  january: "01",
  jan: "01",
  janvari: "01",
  जनवरी: "01",
  // February (2)
  february: "02",
  feb: "02",
  farvari: "02",
  फरवरी: "02",
  // March (3)
  march: "03",
  mar: "03",
  maarch: "03",
  मार्च: "03",
  // April (4)
  april: "04",
  apr: "04",
  aprail: "04",
  अप्रैल: "04",
  // May (5)
  may: "05",
  mai: "05",
  मई: "05",
  // June (6)
  june: "06",
  jun: "06",
  जून: "06",
  // July (7)
  july: "07",
  jul: "07",
  जुलाई: "07",
  // August (8)
  august: "08",
  aug: "08",
  agast: "08",
  अगस्त: "08",
  // September (9)
  september: "09",
  sep: "09",
  sept: "09",
  sitambar: "09",
  सितम्बर: "09",
  सितंबर: "09",
  // October (10)
  october: "10",
  oct: "10",
  aktubar: "10",
  अक्तूबर: "10",
  अक्टूबर: "10",
  // November (11)
  november: "11",
  nov: "11",
  navambar: "11",
  नवम्बर: "11",
  नवंबर: "11",
  // December (12)
  december: "12",
  dec: "12",
  disambar: "12",
  दिसम्बर: "12",
  दिसंबर: "12"
}, yi = {
  ...ri,
  // Ordinal and Cardinal names for isolated Month answers (Step 2)
  pehla: "01",
  pahla: "01",
  first: "01",
  "1st": "01",
  one: "01",
  ek: "01",
  ik: "01",
  एक: "01",
  doosra: "02",
  dusra: "02",
  second: "02",
  "2nd": "02",
  two: "02",
  too: "02",
  to: "02",
  do: "02",
  दो: "02",
  teesra: "03",
  tisra: "03",
  third: "03",
  "3rd": "03",
  three: "03",
  teen: "03",
  tin: "03",
  तीन: "03",
  chautha: "04",
  fourth: "04",
  "4th": "04",
  four: "04",
  chaar: "04",
  char: "04",
  चार: "04",
  paanchva: "05",
  panchva: "05",
  fifth: "05",
  "5th": "05",
  five: "05",
  paanch: "05",
  panch: "05",
  पांच: "05",
  पाँच: "05",
  chhattha: "06",
  chatha: "06",
  sixth: "06",
  "6th": "06",
  six: "06",
  chhe: "06",
  chhah: "06",
  che: "06",
  छह: "06",
  saatva: "07",
  satva: "07",
  seventh: "07",
  "7th": "07",
  seven: "07",
  saat: "07",
  sat: "07",
  सात: "07",
  aathva: "08",
  athva: "08",
  eighth: "08",
  "8th": "08",
  eight: "08",
  aath: "08",
  ath: "08",
  आठ: "08",
  nauva: "09",
  ninth: "09",
  "9th": "09",
  nine: "09",
  nau: "09",
  no: "09",
  नौ: "09",
  dasva: "10",
  tenth: "10",
  "10th": "10",
  ten: "10",
  das: "10",
  dus: "10",
  दस: "10",
  gyaarah: "11",
  gyarah: "11",
  gyrah: "11",
  gyara: "11",
  gyarahva: "11",
  gyaarahva: "11",
  eleven: "11",
  eleventh: "11",
  "11th": "11",
  ग्यारह: "11",
  baarah: "12",
  barah: "12",
  bara: "12",
  baara: "12",
  baarahva: "12",
  barahva: "12",
  twelve: "12",
  twelfth: "12",
  "12th": "12",
  बारह: "12"
}, De = {
  first: 1,
  "1st": 1,
  second: 2,
  "2nd": 2,
  third: 3,
  "3rd": 3,
  fourth: 4,
  "4th": 4,
  fifth: 5,
  "5th": 5,
  sixth: 6,
  "6th": 6,
  seventh: 7,
  "7th": 7,
  eighth: 8,
  "8th": 8,
  ninth: 9,
  "9th": 9,
  tenth: 10,
  "10th": 10,
  eleven: 11,
  "11th": 11,
  eleventh: 11,
  twelve: 12,
  "12th": 12,
  twelfth: 12,
  thirteen: 13,
  "13th": 13,
  thirteenth: 13,
  fourteen: 14,
  "14th": 14,
  fourteenth: 14,
  fifteen: 15,
  "15th": 15,
  fifteenth: 15,
  sixteen: 16,
  "16th": 16,
  sixteenth: 16,
  seventeen: 17,
  "17th": 17,
  seventeenth: 17,
  eighteen: 18,
  "18th": 18,
  eighteenth: 18,
  nineteen: 19,
  "19th": 19,
  nineteenth: 19,
  twenty: 20,
  "20th": 20,
  twentieth: 20,
  "21st": 21,
  "22nd": 22,
  "23rd": 23,
  "24th": 24,
  "25th": 25,
  "26th": 26,
  "27th": 27,
  "28th": 28,
  "29th": 29,
  thirty: 30,
  "30th": 30,
  "31st": 31,
  pehli: 1,
  pahli: 1,
  pehla: 1,
  pahla: 1,
  पहला: 1,
  पहली: 1,
  doosri: 2,
  dusri: 2,
  doosra: 2,
  dusra: 2,
  दूसरा: 2,
  दूसरी: 2,
  teesri: 3,
  tisri: 3,
  teesra: 3,
  tisra: 3,
  तीसरा: 3,
  तीसरी: 3,
  chauthi: 4,
  chautha: 4,
  चौथा: 4,
  चौथी: 4,
  paanchvi: 5,
  panchvi: 5,
  paanchva: 5,
  panchva: 5,
  पांचवां: 5,
  पांचवी: 5,
  chhati: 6,
  chhata: 6,
  छठा: 6,
  छठी: 6,
  saatvi: 7,
  saatva: 7,
  सातवां: 7,
  सातवीं: 7,
  aathvi: 8,
  aathva: 8,
  आठवां: 8,
  आठवीं: 8,
  nauvi: 9,
  nauva: 9,
  नौवां: 9,
  नौवीं: 9,
  dasvi: 10,
  dasva: 10,
  दसवां: 10,
  दसवीं: 10,
  ek: 1,
  एक: 1,
  do: 2,
  दो: 2,
  teen: 3,
  tin: 3,
  तीन: 3,
  chaar: 4,
  char: 4,
  चार: 4,
  paanch: 5,
  panch: 5,
  पांच: 5,
  पाँच: 5,
  chhah: 6,
  chhe: 6,
  che: 6,
  छह: 6,
  saat: 7,
  sat: 7,
  सात: 7,
  aath: 8,
  ath: 8,
  आठ: 8,
  nau: 9,
  no: 9,
  नौ: 9,
  das: 10,
  dus: 10,
  दस: 10,
  gyaarah: 11,
  gyarah: 11,
  gyrah: 11,
  gyara: 11,
  ग्यारह: 11,
  baarah: 12,
  barah: 12,
  bara: 12,
  baara: 12,
  बारह: 12,
  terah: 13,
  tera: 13,
  तेरह: 13,
  chaudah: 14,
  chauda: 14,
  choudah: 14,
  चौदह: 14,
  pandrah: 15,
  pandra: 15,
  पंद्रह: 15,
  solah: 16,
  sola: 16,
  सोलह: 16,
  satrah: 17,
  satra: 17,
  सत्रह: 17,
  athaarah: 18,
  atharah: 18,
  athara: 18,
  अठारह: 18,
  unnis: 19,
  unees: 19,
  unnees: 19,
  उन्नीस: 19,
  bees: 20,
  bis: 20,
  बीस: 20,
  ikkees: 21,
  ikkis: 21,
  ikis: 21,
  इक्कीस: 21,
  baees: 22,
  bais: 22,
  baies: 22,
  बाईस: 22,
  teis: 23,
  teees: 23,
  teies: 23,
  तेईस: 23,
  chaubees: 24,
  chaubis: 24,
  chobis: 24,
  चौबीस: 24,
  pachchees: 25,
  pachees: 25,
  pachis: 25,
  pachhis: 25,
  पच्चीस: 25,
  chhabees: 26,
  chhabbis: 26,
  chhabis: 26,
  छब्बीस: 26,
  sattaees: 27,
  sattais: 27,
  satais: 27,
  सत्ताईस: 27,
  atthaees: 28,
  atthais: 28,
  athais: 28,
  अट्ठाईस: 28,
  untees: 29,
  untis: 29,
  उनतीस: 29,
  tees: 30,
  tis: 30,
  तीस: 30,
  ikatees: 31,
  ikattis: 31,
  ikatis: 31,
  iktis: 31,
  इकतीस: 31
}, fn = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90
}, da = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }, pa = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 }, vi = (o) => {
  const e = o.match(/\b(1[89]\d{2}|20\d{2})\b/);
  if (e) return { year: parseInt(e[1], 10), matched: e[0] };
  const n = o.match(/\b(twenty|nineteen)[\s-]+(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|zero|[0-9]{1,2})(?:[\s-]+([a-z0-9]+))?\b/i);
  if (n) {
    const a = n[1].toLowerCase() === "twenty" ? 2e3 : 1900, s = n[2].toLowerCase(), c = n[3] ? n[3].toLowerCase() : null, h = {
      ten: 10,
      eleven: 11,
      twelve: 12,
      thirteen: 13,
      fourteen: 14,
      fifteen: 15,
      sixteen: 16,
      seventeen: 17,
      eighteen: 18,
      nineteen: 19,
      twenty: 20,
      thirty: 30,
      forty: 40,
      fifty: 50,
      sixty: 60,
      seventy: 70,
      eighty: 80,
      ninety: 90,
      zero: 0,
      0: 0
    }, u = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, zero: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 };
    let l = 0;
    if (/^\d+$/.test(s) ? l = parseInt(s, 10) : h[s] !== void 0 && (l = h[s], c && (/^\d+$/.test(c) ? l += parseInt(c, 10) : u[c] !== void 0 && (l += u[c]))), l > 0 || a === 2e3)
      return { year: a + l, matched: n[0] };
  }
  const t = o.match(/\b(?:do\s+hazaar|do\s+hazar|do\s+hajar)\s*([a-z0-9\u0900-\u097F]+)?\b/i);
  if (t) {
    let a = 2e3;
    const s = t[1] ? t[1].toLowerCase() : null;
    return s && (/^\d+$/.test(s) ? a += parseInt(s, 10) : pn[s] ? a += pn[s] : De[s] ? a += De[s] : fn[s] && (a += fn[s])), { year: a, matched: t[0] };
  }
  const i = o.match(/\b(?:unnis|unees|unnees)\s+sau\s*([a-z0-9\u0900-\u097F]+)?\b/i);
  if (i) {
    let a = 1900;
    const s = i[1] ? i[1].toLowerCase() : null;
    return s && (/^\d+$/.test(s) ? a += parseInt(s, 10) : pn[s] ? a += pn[s] : De[s] && (a += De[s])), { year: a, matched: i[0] };
  }
  const r = o.match(/\btwo\s+thousand(?:\s+and)?\s*([a-z0-9]+)?\b/i);
  if (r) {
    let a = 2e3;
    const s = r[1] ? r[1].toLowerCase() : null;
    return s && (/^\d+$/.test(s) ? a += parseInt(s, 10) : De[s] ? a += De[s] : fn[s] && (a += fn[s])), { year: a, matched: r[0] };
  }
  return null;
}, fa = {
  male: ["male", "mail", "mel", "mayle", "purush", "m", "aadmi", "man", "boy", "mard", "gentleman", "पुरुष", "मेल", "मर्द"],
  female: ["female", "femal", "mahila", "f", "aurat", "stri", "woman", "girl", "lady", "ladies", "ladki", "kanya", "महिला", "स्त्री", "फीमेल", "औरत"],
  other: ["other", "anya", "transgender", "kinnar", "teesra", "trans", "अन्य", "ट्रांसजेंडर"]
}, xi = {
  अ: "a",
  आ: "aa",
  इ: "i",
  ई: "ee",
  उ: "u",
  ऊ: "oo",
  ऋ: "ri",
  ए: "e",
  ऐ: "ai",
  ओ: "o",
  औ: "au",
  अं: "an",
  अः: "ah",
  क: "k",
  ख: "kh",
  ग: "g",
  घ: "gh",
  ङ: "ng",
  च: "ch",
  छ: "chh",
  ज: "j",
  झ: "jh",
  ञ: "ny",
  ट: "t",
  ठ: "th",
  ड: "d",
  ढ: "dh",
  ण: "n",
  त: "t",
  थ: "th",
  द: "d",
  ध: "dh",
  न: "n",
  प: "p",
  फ: "f",
  ब: "b",
  भ: "bh",
  म: "m",
  य: "y",
  र: "r",
  ल: "l",
  व: "v",
  श: "sh",
  ष: "sh",
  स: "s",
  ह: "h",
  "ा": "a",
  "ि": "i",
  "ी": "i",
  "ु": "u",
  "ू": "u",
  "ृ": "ri",
  "े": "e",
  "ै": "ai",
  "ो": "o",
  "ौ": "au",
  "ं": "n",
  "ँ": "n",
  "्": "",
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9"
};
function nt(o = "") {
  if (!o) return "";
  let e = "";
  for (const n of String(o))
    e += xi[n] !== void 0 ? xi[n] : n;
  return e.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function Vn(o = "") {
  return nt(o).replace(/[aeiouy\s]/g, "");
}
const ma = {
  // Police & Law Enforcement Classifications
  "निगरानी बदमाश": ["nigrani", "nigrani badmash", "surveillance", "surveillance badmash", "nigraani", "nigraani badmash", "surveilance"],
  "गुंडा बदमाश": ["gunda", "goonda", "gunda badmash", "goonda badmash", "gunde", "gundon", "goondaism"],
  "आदतन अपराधी": ["aadatan", "adatan", "apradhi", "habitual", "habitual offender", "adatan apradhi", "aadatana apradhi", "abhyast"],
  // Statuses
  ACTIVE: ["active", "सक्रिय", "sakriya", "chalu", "chalu hai", "एक्टिव", "active hai"],
  JAIL: ["jail", "in jail", "जेल", "जेल में", "jel", "bandi", "prisons", "jail me", "karavas", "andar hai"],
  ABSCONDING: ["absconding", "फरार", "farar", "bhagoda", "bhag gaya", "absconded", "gayab", "lapata"],
  // Common Genders & Homophones
  MALE: ["male", "mail", "mel", "mayle", "purush", "m", "aadmi", "man", "boy", "mard", "gentleman", "पुरुष", "मेल", "मर्द"],
  FEMALE: ["female", "femal", "mahila", "f", "aurat", "stri", "woman", "girl", "lady", "ladies", "ladki", "kanya", "महिला", "स्त्री", "फीमेल", "औरत"],
  TRANSGENDER: ["other", "anya", "transgender", "kinnar", "teesra", "trans", "अन्य", "ट्रांसजेंडर"],
  INTERSEX: ["intersex", "inter sex", "inter-sex"],
  male: ["male", "mail", "mel", "mayle", "purush", "m", "aadmi", "man", "boy", "mard", "gentleman", "पुरुष", "मेल", "मर्द"],
  female: ["female", "femal", "mahila", "f", "aurat", "stri", "woman", "girl", "lady", "ladies", "ladki", "kanya", "महिला", "स्त्री", "फीमेल", "औरत"],
  other: ["other", "anya", "transgender", "kinnar", "teesra", "trans", "अन्य", "ट्रांसजेंडर"],
  intersex: ["intersex", "inter sex", "inter-sex"],
  Male: ["male", "mail", "mel", "mayle", "purush", "m", "aadmi", "man", "boy", "mard", "gentleman", "पुरुष", "मेल", "मर्द"],
  Female: ["female", "femal", "mahila", "f", "aurat", "stri", "woman", "girl", "lady", "ladies", "ladki", "kanya", "महिला", "स्त्री", "फीमेल", "औरत"],
  Other: ["other", "anya", "transgender", "kinnar", "teesra", "trans", "अन्य", "ट्रांसजेंडर"],
  Intersex: ["intersex", "inter sex", "inter-sex"]
};
class V {
  /**
   * Rule BR-ANS-CORRECT: Conversational Voice Correction ("Nahi, Yeh Galat Hai").
   * Detects verbal self-corrections and in-flight updates in Hindi, English, and Hinglish.
   * e.g.
   * - "Nahi, Rajesh nahi Ramesh" -> "Ramesh"
   * - "Rajesh nahi Ramesh hai" -> "Ramesh"
   * - "Number 9826 nahi 9827 hai" -> "9827"
   * - "Nahi 9827" -> "9827"
   * - "Sorry Ramesh" -> "Ramesh"
   * - "Galat hai Ramesh" -> "Ramesh"
   * - "Ye galat hai Ramesh likho" -> "Ramesh"
   * - "Rajesh ke badle Ramesh" -> "Ramesh"
   * - "नहीं राजेश नहीं रमेश" -> "रमेश"
   * - "नंबर 9826 नहीं 9827 है" -> "9827"
   *
   * @param {string} transcript Raw utterance
   * @param {object} [field] Active field context
   * @returns {string} Extracted corrected value, or original transcript if no correction pattern matched
   */
  static extractCorrection(e = "", n = null) {
    var d, f;
    if (!e || typeof e != "string") return "";
    let t = e.trim();
    if (/^(?:nahi|nahin|no|nope|not|नहीं|ना)$/i.test(t))
      return t;
    const i = t.split(/\s+/);
    if ((((d = n == null ? void 0 : n.tagName) == null ? void 0 : d.toLowerCase()) === "textarea" || ((f = n == null ? void 0 : n.type) == null ? void 0 : f.toLowerCase()) === "textarea" || (n == null ? void 0 : n.inputType) === "textarea") && i.length >= 8 && !/^(?:nahi|nahin|नहीं|no|sorry|galat|galti\s+se|गलत|गलती|wrong|instead\s+of)/i.test(t))
      return t;
    const a = /(?:^|.*?\b)(?:nahi\s+|nahin\s+|नहीं\s+|sorry\s+|no\s+)?([a-zA-Z0-9\u0900-\u097F\s]+?)\s+(?:nahi|nahin|नहीं|ke\s+badle|ke\s+jagah|ke\s+sthan\s+par|के\s+बदले|के\s+जगह|के\s+स्थान\s+पर|instead\s+of|rather\s+than|not)\s+([a-zA-Z0-9\u0900-\u097F\s]+?)(?:\s+hai|\s+h|\s+likho|\s+karo|\s+rakho|\s+hai\s+ye|\s+kijiye|\s+hoga|\s+rakhiye|\s+है|\s+लिखो|\s+करो|\s+होगा)?$/i, s = t.match(a);
    if (s && s[2]) {
      const x = s[2].trim();
      if (x && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(x))
        return x;
    }
    const c = /(?:galti\s+se|by\s+mistake|mistakenly)\s+(?:I\s+|maine\s+)?(?:bola\s+|bol\s+diya\s+|said\s+)?([a-zA-Z0-9\u0900-\u097F]+)[,\s]*(?:bola|bol\s+diya|said)?[,\s]*(?:it\s+is\s+|ye\s+hai\s+|actual\s+is\s+|nahi\s+|,)?\s*([a-zA-Z0-9\u0900-\u097F]+)(?:\s+hai|\s+है)?$/i, h = t.match(c);
    if (h && h[2]) {
      const x = h[2].trim();
      if (x && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(x))
        return x;
    }
    const u = /^(?:nahi|nahin|नहीं|no|sorry|galat\s+hai|ye\s+galat\s+hai|yeh\s+galat\s+hai|galat\s+tha|गलत\s+है|यह\s+गलत\s+है|wrong|incorrect)\s*[,.]?\s*(?:likho\s+|darj\s+karo\s+|it\s+is\s+|mera\s+naam\s+|naam\s+|number\s+|actual\s+is\s+)?([a-zA-Z0-9\u0900-\u097F\s]+?)(?:\s+hai|\s+h|\s+likho|\s+rakho|\s+hai\s+ye|\s+है)?$/i, l = t.match(u);
    if (l && l[1]) {
      const x = l[1].trim();
      if (x && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(x))
        return x;
    }
    const b = /^(?:no\s+)?not\s+([a-zA-Z0-9\u0900-\u097F\s]+?)\s+(?:but\s+)?([a-zA-Z0-9\u0900-\u097F\s]+?)(?:\s+please|\s+instead|\s+hai)?$/i, y = t.match(b);
    if (y && y[2]) {
      const x = y[2].trim();
      if (x && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(x))
        return x;
    }
    return t;
  }
  /**
   * Rule BR-ANS-01: Strips conversational prefixes and suffixes in EN, HI, and Hinglish.
   * @param {string} transcript
   * @returns {string}
   */
  static stripFiller(e = "") {
    if (!e || typeof e != "string") return "";
    let n = e.trim();
    n = n.replace(/^(?:हां\s+जी|हाँ\s+जी|हांजी|हाँजी|haan\s*ji|हां|हाँ|haan|yes|ji\s+haan|जी\s+हाँ|जी\s+हां|जी|ji|ok|okay|theek\s+hai|ठीक\s+है)\s*[,|।.\-]?\s*/i, "");
    const t = n.match(/^(?:मैं|ham|hum|main)\s+(?:bhi\s+)?(.+?)\s+(?:में\s+रहता\s+(?:हूँ|हूं|हु)|में\s+रहती\s+(?:हूँ|हूं|हु)|में\s+रहते\s+हैं|me\s+rehta\s+(?:hoon|hu)|me\s+rehti\s+(?:hoon|hu)|se\s+(?:hoon|hu|hain)|se\s+hai|में\s+है|me\s+hai|ka\s+rehne\s+wala\s+hu|का\s+रहने\s+वाला\s+हूँ)$/i);
    t && t[1] && (n = t[1].trim());
    const i = n.match(/^(?:मेरा\s+जिला|जिला|mera\s+district|district)\s+(?:hai\s+)?(.+?)(?:\s+hai|\s+है)?$/i);
    i && i[1] && (n = i[1].trim());
    const r = n.match(/^(.+?)\s+(?:जिला|district)(?:\s+hai|\s+है)?$/i);
    r && r[1] && (n = r[1].trim());
    const a = n.match(/^(?:मेरा\s+थाना|थाना|mera\s+thana)\s+(?:hai\s+)?(.+?)(?:\s+hai|\s+है)?$/i);
    if (a && a[1]) {
      const s = a[1].trim();
      n = s.includes("थाना") || s.toLowerCase().includes("thana") ? s : `${s} थाना`;
    }
    return n = n.replace(
      /^(?:my\s+(?:full\s+)?(?:name|mobile(?:\s+number)?|phone(?:\s+number)?|contact(?:\s+number)?|email(?:\s+address)?|address|dob|date\s+of\s+birth)\s+is|it\s+is|this\s+is|write\s+down|enter|please\s+enter|my\s+answer\s+is|i\s+am)\s+/i,
      ""
    ), n = n.replace(
      /^(?:mera\s+(?:poora\s+)?(?:naam|mobile(?:\s+number)?|phone(?:\s+number)?|number|dob|janam\s+tithi|janam\s+din|pata|address)(?:\s+hai)?|likho|darj\s+karo|yeh\s+hai|kripya\s+likhein|mera\s+hai)\s+/i,
      ""
    ), n = n.replace(
      /^(?:अपराध\s*(?:क्रमांक|संख्या|नंबर)?|crime\s*(?:number|no|num)?|fir\s*(?:number|no|num)?|केस\s*(?:नंबर|क्रमांक)?|case\s*(?:number|no|num)?|प्रकरण\s*(?:क्रमांक|संख्या)?)\s*(?:hai|है)?\s*[:\-]?\s*/i,
      ""
    ), n = n.replace(/\s+(?:hai|h|please|tha|the|thi|ji|sir|madam|है|हूँ|हूं)$/i, ""), n.trim();
  }
  /**
   * Identifies verbal skip commands in English, Hindi, and Hinglish.
   * @param {string} text
   * @param {object} [field]
   * @returns {boolean}
   */
  static isSkipCommand(e = "", n = null) {
    if (!e || typeof e != "string") return !1;
    const t = e.toLowerCase().trim().replace(/[.,!?;:]/g, "");
    return n && Array.isArray(n.options) && n.options.length > 0 && n.options.some((a) => {
      const s = String(a.value || "").toLowerCase().trim(), c = String(a.label || "").toLowerCase().trim();
      return t === s || t === c || t.includes(s) || t.includes(c);
    }) ? !1 : [
      "skip",
      "skip it",
      "leave it",
      "next",
      "pass",
      "nothing",
      "none",
      "nahi",
      "nahin",
      "no",
      "nahi chahiye",
      "chhod do",
      "chod do",
      "aage badho",
      "kuch nahi",
      "kuch nahin",
      "na",
      "not required",
      "dont want",
      "i dont know",
      "नहीं",
      "छोड़ दो",
      "आगे बढ़ो",
      "कुछ नहीं"
    ].some(
      (r) => t === r || t.startsWith(r + " ")
    );
  }
  /**
   * Rule BR-ANS-02: Converts spoken digit words and repetition multipliers to numeric strings.
   * @param {string} text
   * @returns {string}
   */
  static spokenToDigits(e = "") {
    if (!e || typeof e != "string") return "";
    let n = e.toLowerCase();
    return n = n.replace(/\b(?:double|dabal)\s+([a-z0-9\u0900-\u097F]+)\b/gi, (r, a) => {
      const s = pt[a] || a;
      return `${s}${s}`;
    }), n = n.replace(/\b(?:triple|tribal)\s+([a-z0-9\u0900-\u097F]+)\b/gi, (r, a) => {
      const s = pt[a] || a;
      return `${s}${s}${s}`;
    }), n = n.split(/\s+/).map((r) => pt[r] || r).join(" "), /^[\d\s]+$/.test(n) ? n.replace(/\s+/g, "") : n.replace(/(\d)\s+(\d)/g, "$1$2").replace(/(\d)\s+(\d)/g, "$1$2");
  }
  /**
   * Rule BR-ANS-03: Normalizes spoken dates to standard ISO YYYY-MM-DD.
   * Universal Date Resolution supporting EN, HI, Hinglish, ordinals,
   * numeric tokens, day-words, and natural conversational phrasing.
   * @param {string} text
   * @returns {string}
   */
  static normalizeDate(e = "") {
    if (!e || typeof e != "string") return "";
    let n = e.toLowerCase().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(n))
      return n;
    const t = n.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
    if (t) {
      const b = t[1].padStart(2, "0"), y = t[2].padStart(2, "0");
      return `${t[3]}-${y}-${b}`;
    }
    n = n.replace(
      /^(?:it\s+is|my\s+date\s+of\s+birth\s+is|my\s+dob\s+is|mera\s+dob\s+hai|meri\s+janam\s+tithi\s+hai|janam\s+tithi|janam\s+din|born\s+on|date\s+is)\s+/i,
      ""
    ), n = n.replace(/\b0\s+to\b/g, "0 2").replace(/\bzero\s+to\b/g, "0 2").replace(/\bto\s+to\b/g, "2 2").replace(/\bto\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/g, "2 $1"), n = n.replace(/\b(?:of\s+the|of|the|tarikh|tareekh|tithi|date|mahina|month|saal|year|ko)\b/g, " ").replace(/[\/\-\.,]/g, " ").replace(/\s+/g, " ").trim();
    let i = null;
    const r = vi(n);
    r && (i = r.year, n = n.replace(r.matched, " ").replace(/\s+/g, " ").trim());
    let a = null;
    const s = Object.entries(ri).sort((b, y) => y[0].length - b[0].length);
    for (const [b, y] of s) {
      const d = /[\u0900-\u097F]/.test(b) ? new RegExp(`(?:^|[^a-zA-Z0-9\\u0900-\\u097F])${b}(?=[^a-zA-Z0-9\\u0900-\\u097F]|$)`, "i") : new RegExp(`\\b${b}\\b`, "i");
      if (d.test(n)) {
        a = y, n = n.replace(d, " ").replace(/\s+/g, " ").trim();
        break;
      }
    }
    n = n.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, "$1"), n = n.split(/\s+/).filter(Boolean).map((b) => De[b] !== void 0 ? String(De[b]) : pt[b] !== void 0 ? String(pt[b]) : b).join(" ");
    const u = (n.match(/\d+/g) || []).map(Number);
    let l = null;
    if (a !== null && i !== null)
      u.length > 0 && (l = u[0]);
    else if (a !== null && i === null)
      u.length >= 2 ? u[1] >= 1e3 ? (l = u[0], i = u[1]) : u[0] >= 1e3 ? (i = u[0], l = u[1]) : (l = u[0], i = u[1] <= 30 ? 2e3 + u[1] : 1900 + u[1]) : u.length === 1 && (l = u[0]);
    else if (a === null && i !== null) {
      if (u.length >= 2) {
        const [b, y] = u;
        b > 12 && y <= 12 ? (l = b, a = String(y).padStart(2, "0")) : y > 12 && b <= 12 ? (l = y, a = String(b).padStart(2, "0")) : (l = b, a = String(y).padStart(2, "0"));
      }
    } else if (u.length >= 3)
      if (u[0] >= 1e3)
        i = u[0], a = String(u[1]).padStart(2, "0"), l = u[2];
      else if (u[2] >= 1e3) {
        i = u[2];
        const [b, y] = u;
        b > 12 && y <= 12 ? (l = b, a = String(y).padStart(2, "0")) : y > 12 && b <= 12 ? (l = y, a = String(b).padStart(2, "0")) : (l = b, a = String(y).padStart(2, "0"));
      } else {
        const b = u[2];
        i = b <= 30 ? 2e3 + b : 1900 + b, l = u[0], a = String(u[1]).padStart(2, "0");
      }
    if (l !== null && a !== null && i !== null) {
      const b = parseInt(l, 10), y = parseInt(a, 10), d = parseInt(i, 10);
      if (b >= 1 && b <= 31 && y >= 1 && y <= 12 && d >= 1800 && d <= 2100)
        return `${d}-${String(y).padStart(2, "0")}-${String(b).padStart(2, "0")}`;
    }
    if (n.length >= 6 && /\b(19\d{2}|20\d{2})\b/.test(n)) {
      const b = Date.parse(e);
      if (!Number.isNaN(b))
        return new Date(b).toISOString().split("T")[0];
    }
    return e.trim();
  }
  /**
   * Extracts a single date component (day, month, or year) from spoken answer.
   * Enables conversational multi-step date gathering (Day in num -> Month in num -> Year in num).
   * Supports digit words ("one two" -> 12, "two zero zero four" -> 2004), single words ("two"), and names ("feb").
   * @param {string} text
   * @param {'day' | 'month' | 'year'} type
   * @returns {string | number | null}
   */
  static extractDateComponent(e, n) {
    if (!e || typeof e != "string") return null;
    let t = e.toLowerCase().trim();
    if (n === "year") {
      const r = vi(t);
      if (r) return r.year;
    }
    let i = ge.convertNumbers(t);
    if (i = V.spokenToDigits(i), n === "day") {
      i = i.replace(/^(?:my\s+day\s+is|tareekh\s+hai|tarikh\s+hai|day\s+is|din\s+hai|date\s+is)\s+/i, ""), i = i.replace(/\b(?:tarikh|tareekh|din|day|date|janam|tithi|ko)\b/g, " ").trim(), i = i.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, "$1");
      const r = i.match(/\b([1-9]|[0-2]\d|3[01])\b/);
      if (r) {
        const s = parseInt(r[1], 10);
        if (s >= 1 && s <= 31) return String(s).padStart(2, "0");
      }
      const a = i.split(/\s+/).filter(Boolean);
      for (const s of a)
        if (De[s] !== void 0 && De[s] <= 31)
          return String(De[s]).padStart(2, "0");
      return null;
    }
    if (n === "month") {
      i = i.replace(/^(?:my\s+month\s+is|mahina\s+hai|month\s+is)\s+/i, ""), i = i.replace(/\b(?:mahina|month|ka)\b/g, " ").trim();
      for (const [s, c] of Object.entries(yi))
        if ((/[\u0900-\u097F]/.test(s) ? new RegExp(`(?:^|[^a-zA-Z0-9\\u0900-\\u097F])${s}(?=[^a-zA-Z0-9\\u0900-\\u097F]|$)`, "i") : new RegExp(`\\b${s}\\b`, "i")).test(i)) return c;
      i = i.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, "$1");
      const r = i.match(/\b([1-9]|0[1-9]|1[0-2])\b/);
      if (r) {
        const s = parseInt(r[1], 10);
        if (s >= 1 && s <= 12) return String(s).padStart(2, "0");
      }
      const a = i.split(/\s+/).filter(Boolean);
      for (const s of a)
        if (De[s] !== void 0 && De[s] <= 12)
          return String(De[s]).padStart(2, "0");
      return null;
    }
    if (n === "year") {
      const r = i.match(/\b(1[89]\d{2}|20\d{2})\b/);
      if (r) return parseInt(r[1], 10);
      if (Object.keys(yi).some((s) => new RegExp(`\\b${s}\\b`, "i").test(t))) {
        const s = i.match(/\b\d{1,2}\b/g);
        if (s && s.length >= 2) {
          const c = parseInt(s[s.length - 1], 10);
          return c <= 35 ? 2e3 + c : 1900 + c;
        }
      } else {
        const s = i.match(/\b(\d{2})\b/);
        if (s) {
          const c = parseInt(s[1], 10);
          return c <= 35 ? 2e3 + c : 1900 + c;
        }
      }
      return null;
    }
    return null;
  }
  /**
   * Fuzzy matches spoken text against a candidate list of options.
   * Supports:
   * - Ordinal and numeric selection (Devanagari, Hindi Roman, English digits)
   * - Command prefix stripping ("choose", "select", "chuno", "opt for")
   * - Bilingual synonym dictionaries (Police & enterprise terminology)
   * - Automatic Devanagari <-> Latin phonetic transliteration & consonant fingerprinting
   * - Substring, token overlap, and Levenshtein similarity
   * @param {string} text
   * @param {Array<object>} options
   * @returns {string | null}
   */
  static fuzzyMatchOption(e = "", n = []) {
    if (!e || !Array.isArray(n) || n.length === 0) return null;
    const t = String(e).toLowerCase().trim();
    if (!t) return null;
    const i = {
      // 1st
      1: 0,
      "1st": 0,
      first: 0,
      pehla: 0,
      pahla: 0,
      pehli: 0,
      pahli: 0,
      पहला: 0,
      पहली: 0,
      ek: 0,
      एक: 0,
      // 2nd
      2: 1,
      "2nd": 1,
      second: 1,
      doosra: 1,
      dusra: 1,
      doosri: 1,
      dusri: 1,
      दूसरा: 1,
      दूसरी: 1,
      do: 1,
      दो: 1,
      // 3rd
      3: 2,
      "3rd": 2,
      third: 2,
      teesra: 2,
      tisra: 2,
      teesri: 2,
      tisri: 2,
      तीसरा: 2,
      तीसरी: 2,
      teen: 2,
      tin: 2,
      तीन: 2,
      // 4th
      4: 3,
      "4th": 3,
      fourth: 3,
      chautha: 3,
      chauthi: 3,
      चौथा: 3,
      चौथी: 3,
      chaar: 3,
      char: 3,
      चार: 3,
      // 5th
      5: 4,
      "5th": 4,
      fifth: 4,
      paanchva: 4,
      panchva: 4,
      paanchvi: 4,
      पांचवां: 4,
      पांचवी: 4,
      paanch: 4,
      panch: 4,
      पांच: 4,
      // 6th
      6: 5,
      "6th": 5,
      sixth: 5,
      chhattha: 5,
      chatha: 5,
      छठा: 5,
      chhe: 5,
      chhah: 5,
      छह: 5,
      // 7th
      7: 6,
      "7th": 6,
      seventh: 6,
      saatva: 6,
      saat: 6,
      सातवां: 6,
      सात: 6,
      // 8th
      8: 7,
      "8th": 7,
      eighth: 7,
      aathva: 7,
      aath: 7,
      आठवां: 7,
      आठ: 7,
      // 9th
      9: 8,
      "9th": 8,
      ninth: 8,
      nauva: 8,
      nau: 8,
      नौवां: 8,
      नौ: 8,
      // 10th
      10: 9,
      "10th": 9,
      tenth: 9,
      dasva: 9,
      das: 9,
      dus: 9,
      दसवां: 9,
      दस: 9,
      // Last
      last: n.length - 1,
      aakhiri: n.length - 1,
      akhiri: n.length - 1,
      antim: n.length - 1,
      आखिरी: n.length - 1,
      अंतिम: n.length - 1
    };
    if (i[t] !== void 0 && n[i[t]])
      return n[i[t]].value;
    const r = t.split(/\s+/);
    for (const d of r)
      if (i[d] !== void 0 && n[i[d]])
        return n[i[d]].value;
    const a = t.match(/(?:option|vikalp|number|no\.?|choice|point)\s*([0-9]+)/i);
    if (a) {
      const d = parseInt(a[1], 10) - 1;
      if (n[d]) return n[d].value;
    }
    const s = t.replace(/^(?:please\s+)?(?:select|choose|chuno|opt\s+for|i\s+choose|mera\s+hai|mujhe\s+chahiye|write\s+down|daalo|bharo)\s+/i, "").trim();
    for (const d of n) {
      const f = String(d.value || "").toLowerCase(), x = String(d.label || "").toLowerCase();
      if (t === f || t === x || s === f || s === x) return d.value;
    }
    for (const d of n) {
      const f = String(d.value || ""), x = String(d.label || ""), v = [f, x, f.toUpperCase(), x.toUpperCase()];
      for (const m of v) {
        const p = ma[m];
        if (Array.isArray(p))
          for (const k of p) {
            const T = k.toLowerCase();
            if (t === T || s === T || t.includes(T) || s.includes(T))
              return d.value;
          }
      }
    }
    const c = qe.normalizeDistrict(t, "hi"), h = qe.normalizeDistrict(t, "en"), u = [c, h].filter((d) => !!d && d !== t);
    for (const d of u) {
      const f = d.toLowerCase();
      for (const x of n) {
        const v = String(x.value || "").toLowerCase(), m = String(x.label || "").toLowerCase();
        if (v === f || m === f || m.includes(f) || v.includes(f))
          return x.value;
      }
    }
    const l = nt(s), b = Vn(s);
    for (const d of n) {
      const f = nt(d.value || ""), x = nt(d.label || "");
      if (l === f || l === x) return d.value;
      if (b.length >= 3) {
        const v = Vn(d.value || ""), m = Vn(d.label || "");
        if (v && (b === v || v.includes(b) || b.includes(v)) || m && (b === m || m.includes(b) || b.includes(m)))
          return d.value;
      }
    }
    for (const d of n) {
      const f = String(d.value || "").toLowerCase(), x = String(d.label || "").toLowerCase(), v = nt(d.value || ""), m = nt(d.label || "");
      if (f && (t.includes(f) || s.includes(f)) || x && (t.includes(x) || s.includes(x)) || v && (l.includes(v) || v.includes(l)) || m && (l.includes(m) || m.includes(l)))
        return d.value;
    }
    const y = l.split(/\s+/).filter((d) => d.length > 2);
    for (const d of n) {
      const f = nt(d.label || "").split(/\s+/).filter((m) => m.length > 2), x = nt(d.value || "").split(/\s+/).filter((m) => m.length > 2);
      if (y.some((m) => f.includes(m) || x.includes(m)))
        return d.value;
    }
    return null;
  }
  /**
   * Normalizes categorical or gender responses to matching option value.
   * @param {string} text
   * @param {Array<object>} [options]
   * @returns {string}
   */
  static normalizeGender(e = "", n = null) {
    const t = e.toLowerCase().trim();
    let i = null;
    for (const [r, a] of Object.entries(fa)) {
      for (const s of a)
        if (s.length === 1) {
          if (t === s) {
            i = r;
            break;
          }
        } else if (t === s || new RegExp(`\\b${s}\\b`, "i").test(t)) {
          i = r;
          break;
        }
      if (i) break;
    }
    if (!i) return e.trim();
    if (Array.isArray(n) && n.length > 0)
      for (const r of n) {
        const a = (r.value || "").toLowerCase(), s = (r.label || "").toLowerCase();
        if (a === i || s.includes(i) || i === "male" && (a === "m" || a === "male") || i === "female" && (a === "f" || a === "female"))
          return r.value;
      }
    return i;
  }
  /**
   * Deduplicates adjacent identical spoken tokens (e.g. "sen sen" -> "sen", "Singh Singh" -> "Singh").
   * Prevents speech recognition stutter and double-entry when user repeats a word.
   * @param {string} text
   * @returns {string}
   */
  static deduplicateAdjacentTokens(e = "") {
    if (!e || typeof e != "string") return "";
    const n = e.trim().split(/\s+/);
    if (n.length <= 1) return e.trim();
    const t = [];
    for (let i = 0; i < n.length; i++)
      (i === 0 || n[i].toLowerCase() !== n[i - 1].toLowerCase()) && t.push(n[i]);
    return t.join(" ");
  }
  /**
   * Normalizes boolean/confirmation utterances.
   * @param {string} text
   * @returns {boolean}
   */
  static normalizeBoolean(e = "") {
    const n = e.toLowerCase().trim();
    return ["yes", "agree", "accept", "true", "haan", "ha", "sahi", "sure", "theek", "ok"].some((i) => n.includes(i));
  }
  /**
   * Normalizes spoken email addresses into valid standard lowercase emails.
   * Eliminates whitespace, converts symbols ("at the rate" -> "@", "dot" -> "."),
   * converts spoken numbers ("22", "twenty two" -> "22"), and fixes capital letters.
   * @param {string} text
   * @returns {string}
   */
  static normalizeEmail(e = "") {
    if (!e || typeof e != "string") return "";
    let n = e.toLowerCase().trim();
    n = n.replace(
      /^(?:my\s+email(?:\s+address)?\s+is|email(?:\s+address)?\s+is|mera\s+email\s+hai|email\s+hai|write\s+down)\s+/i,
      ""
    );
    for (const [r, a] of Object.entries(da))
      for (const [s, c] of Object.entries(pa))
        n = n.replace(new RegExp(`\\b${r}\\s+${s}\\b`, "gi"), String(a + c));
    return n = n.replace(/(?:^|\s+)(?:at\s+the\s+rate|at\s+rate|add\s+the\s+rate|attherate|add\s+rate|एट\s+द\s+रेट|एट\s+रेट|ऐट\s+द\s+रेट|एट|ऐट)(?:\s+|$)/gi, " @ "), n = n.replace(/(?:^|\s+)(?:underscore|under\s+score|अंडरस्कोर)(?:\s+|$)/gi, " _ "), n = n.replace(/(?:^|\s+)(?:dash|hyphen|डैश)(?:\s+|$)/gi, " - "), n = n.replace(/(?:^|\s+)(?:dot|point|डॉट|डाट|पॉइंट|बिंदु)(?:\s+|$)/gi, " . "), n = n.replace(/(?:^|\s+)(?:जीमेल|जी\s*मेल)(?:\s+|$)/gi, " gmail "), n = n.replace(/(?:^|\s+)(?:याहू)(?:\s+|$)/gi, " yahoo "), n = n.replace(/(?:^|\s+)(?:आउटलुक)(?:\s+|$)/gi, " outlook "), n = n.replace(/(?:^|\s+)(?:हॉटमेल)(?:\s+|$)/gi, " hotmail "), n = n.replace(/(?:^|\s+)(?:कॉम)(?:\s+|$)/gi, " com "), n = n.replace(/\bat\s+([a-z0-9\-]+\s*(?:\.))/gi, "@$1"), n = n.replace(/\bat\s+(gmail|yahoo|outlook|hotmail|icloud|protonmail|rediffmail)\b/gi, "@$1"), n = n.replace(/\bg\s+mail\b/gi, "gmail"), n = n.replace(/\bya\s+hoo\b/gi, "yahoo"), n = n.replace(/\b(?:double|dabal)\s+([a-z0-9]+)\b/gi, (r, a) => {
      const s = pt[a] || a;
      return `${s}${s}`;
    }), n = n.split(/\s+/).map((r) => pt[r] !== void 0 ? pt[r] : r).join(" "), /[\u0900-\u097F]/.test(n) && (n = n.split("@").map((r) => r.split(".").map((a) => /[\u0900-\u097F]/.test(a) ? nt(a) : a).join(".")).join("@")), n = n.replace(/\s+/g, ""), n;
  }
  /**
   * Primary facade: processes raw speech transcript based on field semantic type.
   * @param {string} rawTranscript
   * @param {string} semanticType
   * @param {object} [field]
   * @returns {any}
   */
  static process(e = "", n = "", t = {}) {
    var p, k, T, I, D, L;
    if (!e) return "";
    const i = (n === E.MULTI_SELECT_TAGS || (t == null ? void 0 : t.type) === "checkbox-group") && n !== E.GENERIC_CONFIRMATION;
    if (n === E.GENERIC_CONFIRMATION || !i && ((t == null ? void 0 : t.inputType) === "checkbox" || (t == null ? void 0 : t.type) === "checkbox" || ((p = t == null ? void 0 : t.element) == null ? void 0 : p.type) === "checkbox"))
      return V.normalizeBoolean(e);
    if (n === E.FREEFORM_NOTES || (t == null ? void 0 : t.inputType) === "textarea") {
      let C = e.trim();
      const q = C.replace(/[|।.,!?\s]+$/g, "").trim();
      return /^(?:हां\s+जी|हाँ\s+जी|हांजी|हाँजी|haan\s*ji|हां|हाँ|haan|yes|ji|ok|okay|जी)$/i.test(q) ? "" : (C = C.replace(/^(?:हां\s+जी|हाँ\s+जी|हांजी|हाँजी|haan\s*ji|हां|हाँ|haan|yes|ji\s+haan|जी\s+हाँ|जी\s+हां|जी|ji|ok|okay|theek\s+hai|ठीक\s+है)\s*[,|।.\-]?\s*/i, ""), C = C.replace(/^(?:write\s+down|likho|notes\s+are|feedback\s+is)\s+/i, ""), ge.format(C, { autoPunctuation: !0, smartNumbers: !0 }).trim());
    }
    const r = V.extractCorrection(e, t);
    let a = V.stripFiller(r);
    switch (a = ge.convertSpokenSlash(a), n) {
      case E.PHONE_MOBILE:
      case E.POSTAL_PINCODE:
      case E.GOVT_ID_AADHAAR:
      case E.AGE:
        a = V.spokenToDigits(a), n !== E.AGE && (a = a.replace(/\D/g, ""));
        break;
      case E.GOVT_ID_PAN:
        a = V.spokenToDigits(a).toUpperCase().replace(/\s+/g, "");
        break;
      case E.DATE_OF_BIRTH:
        a = V.normalizeDate(a);
        break;
      case E.EMAIL_ADDRESS:
        a = V.normalizeEmail(a);
        break;
      case E.GENDER:
        return a = V.normalizeGender(a, t == null ? void 0 : t.options), a;
      case E.GENERIC_CONFIRMATION:
        return V.normalizeBoolean(a);
      case E.MULTI_SELECT_TAGS:
        if (Array.isArray(t == null ? void 0 : t.options) && t.options.length > 0) {
          const C = /^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(a.trim()), q = t.options.find((M) => /^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(String(M.value || M.label).trim()));
          if (C && q)
            return [q.value];
          const K = a.split(/(?:\s+and\s+|\s+aur\s+|,\s*|\s*;\s*|\s+tatha\s+)/i).filter(Boolean);
          if (K.length > 1) {
            const M = [];
            for (const pe of K) {
              const Q = V.fuzzyMatchOption(pe.trim(), t.options);
              Q !== null && !M.includes(Q) && M.push(Q);
            }
            if (M.length > 0)
              return M.some((Q) => !/^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(String(Q))) ? M.filter((Q) => !/^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(String(Q))) : M;
          }
          const ne = V.fuzzyMatchOption(a, t.options);
          if (ne !== null) return [ne];
        }
        break;
      case E.GENERIC_SELECT:
        if (Array.isArray(t == null ? void 0 : t.options) && t.options.length > 0) {
          const C = V.fuzzyMatchOption(a, t.options);
          if (C !== null) return C;
        }
        break;
      default:
        if ((t == null ? void 0 : t.inputType) === "checkbox" || (t == null ? void 0 : t.type) === "checkbox" || ((k = t == null ? void 0 : t.element) == null ? void 0 : k.type) === "checkbox")
          return V.normalizeBoolean(a);
        if (Array.isArray(t == null ? void 0 : t.options) && t.options.length > 0) {
          const C = V.fuzzyMatchOption(a, t.options);
          if (C !== null) return C;
        }
        if ((t == null ? void 0 : t.inputType) === "number" || (t == null ? void 0 : t.inputType) === "tel" || (t == null ? void 0 : t.type) === "range")
          a = V.spokenToDigits(a), (t == null ? void 0 : t.inputType) === "tel" ? a = a.replace(/\D/g, "") : a = a.replace(/[^\d.]/g, "");
        else if ((t == null ? void 0 : t.inputType) === "date" || (t == null ? void 0 : t.type) === "date")
          a = V.normalizeDate(a);
        else if ((t == null ? void 0 : t.inputType) === "datetime-local" || (t == null ? void 0 : t.type) === "datetime-local") {
          let C = V.normalizeDate(a);
          const q = a.match(/(\d{1,2}):(\d{2})/);
          if (q) {
            const K = q[1].padStart(2, "0"), ne = q[2];
            a = C ? `${C}T${K}:${ne}` : `${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}T${K}:${ne}`;
          } else C && (a = `${C}T09:00`);
        } else ((t == null ? void 0 : t.inputType) === "email" || (t == null ? void 0 : t.type) === "email") && (a = V.normalizeEmail(a));
        break;
    }
    n !== E.EMAIL_ADDRESS && n !== E.PHONE_MOBILE && n !== E.GOVT_ID_AADHAAR && n !== E.GOVT_ID_PAN && n !== E.DATE_OF_BIRTH && (a = qe.normalize(a, n, t));
    const s = !!(t != null && t.id && /(?:fir|case|crime|court|challan|warrant|act|section)/i.test(t.id)) || !!(t != null && t.name && /(?:fir|case|crime|court|challan|warrant|act|section)/i.test(t.name)) || !!(t != null && t.rawLabel && /(?:fir|अपराध|प्रकरण|धारा|क्रमांक|केस)/i.test(t.rawLabel));
    s && (a = a.replace(/^(?:by|bye|बाय|बाई|भाई|भाय|slash|forward\s+slash|oblique|\/)\s+(?=\d|[a-zA-Z\u0900-\u097F])/i, ""), a = a.replace(/^(?:अपराध\s*(?:क्रमांक|संख्या|नंबर)?|crime\s*(?:number|no|num)?|fir\s*(?:number|no|num)?|केस\s*(?:नंबर|क्रमांक)?|case\s*(?:number|no|num)?|प्रकरण\s*(?:क्रमांक|संख्या)?)\s*(?:hai|है)?\s*[:\-]?\s*/i, ""), a = ge.convertSpokenSlash(a), a.length > 1 && (a = a.replace(/^\/+/, "").replace(/\/+$/, "")));
    const c = (t == null ? void 0 : t._engineLang) || (t == null ? void 0 : t.language) || "", h = /[\u0900-\u097F]/.test(a), u = /[\u0900-\u097F]/.test((t == null ? void 0 : t.rawLabel) || (t == null ? void 0 : t.label) || ""), l = t != null && t.rawLabel || t != null && t.label ? !u : c === "en", b = c === "en" || n === E.EMAIL_ADDRESS || n === E.PHONE_MOBILE || n === E.GOVT_ID_AADHAAR || n === E.GOVT_ID_PAN || n === E.DATE_OF_BIRTH || (t == null ? void 0 : t.inputType) === "email" || (t == null ? void 0 : t.inputType) === "tel" || (t == null ? void 0 : t.inputType) === "number" || (t == null ? void 0 : t.inputType) === "date" || (t == null ? void 0 : t.type) === "email" || l;
    if (h && b)
      if (n === E.EMAIL_ADDRESS || (t == null ? void 0 : t.inputType) === "email" || (t == null ? void 0 : t.type) === "email")
        a = V.normalizeEmail(a);
      else if (n === E.PHONE_MOBILE || n === E.GOVT_ID_AADHAAR || (t == null ? void 0 : t.inputType) === "tel" || (t == null ? void 0 : t.inputType) === "number")
        a = V.spokenToDigits(a).replace(/\D/g, "");
      else if (n === E.DATE_OF_BIRTH || (t == null ? void 0 : t.inputType) === "date")
        a = V.normalizeDate(a);
      else {
        const C = nt(a);
        n === E.PERSON_FULL_NAME || n === E.PERSON_FIRST_NAME || n === E.PERSON_LAST_NAME || (t == null ? void 0 : t.name) === "firstName" || (t == null ? void 0 : t.name) === "middleName" || (t == null ? void 0 : t.name) === "lastName" || (t == null ? void 0 : t.name) === "name" || /name/i.test((t == null ? void 0 : t.name) || "") ? a = C.replace(/\b\w/g, (K) => K.toUpperCase()) : a = C;
      }
    const y = n === E.PERSON_FULL_NAME || n === E.PERSON_FIRST_NAME || n === E.PERSON_LAST_NAME || (t == null ? void 0 : t.name) === "firstName" || (t == null ? void 0 : t.name) === "middleName" || (t == null ? void 0 : t.name) === "lastName" || (t == null ? void 0 : t.name) === "name" || /name/i.test((t == null ? void 0 : t.name) || "");
    y && typeof a == "string" && (a = V.deduplicateAdjacentTokens(a), a = a.replace(/\b\w/g, (C) => C.toUpperCase()));
    const d = y || s || n === E.EMAIL_ADDRESS || n === E.PHONE_MOBILE || n === E.GOVT_ID_AADHAAR || n === E.GOVT_ID_PAN || n === E.DATE_OF_BIRTH || (t == null ? void 0 : t.inputType) === "email" || (t == null ? void 0 : t.inputType) === "tel" || (t == null ? void 0 : t.inputType) === "number" || (t == null ? void 0 : t.inputType) === "date" || (t == null ? void 0 : t.inputType) === "datetime-local" || (t == null ? void 0 : t.type) === "email" || (t == null ? void 0 : t.type) === "number" || (t == null ? void 0 : t.type) === "range" || /email/i.test((t == null ? void 0 : t.name) || (t == null ? void 0 : t.id) || ""), f = (((T = t == null ? void 0 : t.element) == null ? void 0 : T.tagName) || (t == null ? void 0 : t.tagName) || "").toLowerCase(), x = ((t == null ? void 0 : t.type) || (t == null ? void 0 : t.inputType) || ((I = t == null ? void 0 : t.element) == null ? void 0 : I.type) || "").toLowerCase(), m = f === "textarea" || x === "textarea" || n === E.FREEFORM_NOTES || ((L = (D = t == null ? void 0 : t.element) == null ? void 0 : D.getAttribute) == null ? void 0 : L.call(D, "contenteditable")) === "true" || f !== "input" && f !== "select" && /(?:complaint|incident|narrative|statement|remark|summary|notes|description|freeform|modus)/i.test(
      `${(t == null ? void 0 : t.id) || ""} ${(t == null ? void 0 : t.name) || ""} ${(t == null ? void 0 : t.rawLabel) || ""} ${(t == null ? void 0 : t.label) || ""} ${(t == null ? void 0 : t.placeholder) || ""}`
    );
    return typeof a == "string" && !d && m && (a = ge.restorePunctuation(a, { isLongForm: !0, language: c })), a;
  }
}
const Re = Object.freeze({
  REQUIRED: {
    errorCode: "REQUIRED_FIELD_EMPTY",
    errorMessage: {
      en: "This field is required. Please provide a value.",
      hi: "यह फ़ील्ड अनिवार्य है। कृपया एक मान बताएं।",
      hinglish: "Yeh field zaroori hai. Kripya value batayein."
    }
  },
  INVALID_PHONE: {
    errorCode: "INVALID_PHONE_NUMBER",
    errorMessage: {
      en: "Please provide a valid 10-digit mobile number.",
      hi: "कृपया 10 अंकों का मान्य मोबाइल नंबर बताएं।",
      hinglish: "Kripya 10 ankon ka valid mobile number batayein."
    }
  },
  INVALID_EMAIL: {
    errorCode: "INVALID_EMAIL_ADDRESS",
    errorMessage: {
      en: "Please provide a valid email address.",
      hi: "कृपया एक मान्य ईमेल पता बताएं।",
      hinglish: "Kripya valid email address batayein."
    }
  },
  INVALID_DATE: {
    errorCode: "INVALID_DATE",
    errorMessage: {
      en: "Please provide a valid date in the past.",
      hi: "कृपया एक मान्य जन्म तिथि बताएं।",
      hinglish: "Kripya valid date batayein."
    }
  },
  INVALID_PINCODE: {
    errorCode: "INVALID_PINCODE",
    errorMessage: {
      en: "Please provide a valid 6-digit postal PIN code.",
      hi: "कृपया 6 अंकों का मान्य पिन कोड बताएं।",
      hinglish: "Kripya 6 ankon ka valid PIN code batayein."
    }
  },
  INVALID_AADHAAR: {
    errorCode: "INVALID_AADHAAR",
    errorMessage: {
      en: "Please provide a valid 12-digit Aadhaar number.",
      hi: "कृपया 12 अंकों का मान्य आधार नंबर बताएं।",
      hinglish: "Kripya 12 ankon ka valid Aadhaar number batayein."
    }
  },
  INVALID_PAN: {
    errorCode: "INVALID_PAN",
    errorMessage: {
      en: "Please provide a valid 10-character PAN number.",
      hi: "कृपया 10 अक्षरों का मान्य पैन नंबर बताएं।",
      hinglish: "Kripya valid 10-character PAN number batayein."
    }
  },
  PATTERN_MISMATCH: {
    errorCode: "PATTERN_MISMATCH",
    errorMessage: {
      en: "The provided value does not match the required format.",
      hi: "दिया गया मान आवश्यक प्रारूप से मेल नहीं खाता है।",
      hinglish: "Diya gaya value format se match nahi karta."
    }
  },
  INVALID_OPTION: {
    errorCode: "INVALID_OPTION",
    errorMessage: {
      en: "Please select one of the valid options.",
      hi: "कृपया दिए गए विकल्पों में से एक का चयन करें।",
      hinglish: "Kripya diye gaye options mein se chunein."
    }
  },
  OUT_OF_BOUNDS: {
    errorCode: "OUT_OF_BOUNDS",
    errorMessage: {
      en: "Value is outside the allowed range.",
      hi: "मान अनुमत सीमा से बाहर है।",
      hinglish: "Value allowed range se bahar hai."
    }
  }
}), ga = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, ba = /^[6-9]\d{9}$/, ya = /^\d{6}$/, va = /^\d{12}$/, xa = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
class Ht {
  /**
   * Validates a normalized value against field validation rules and semantic type.
   * @param {any} value
   * @param {object} [rules={}]
   * @param {object} [field={}]
   * @returns {{ isValid: boolean, errorCode?: string, errorMessage?: { en: string, hi: string, hinglish: string } }}
   */
  static validate(e, n = {}, t = {}) {
    const i = !!(n.required || t.required), r = t.semanticType, a = t.inputType || "text", s = e === !0 || typeof e == "string" && /^(true|yes|agree|accept|haan|ha|1|ok)$/i.test(e.trim());
    if (e == null || typeof e == "string" && e.trim() === "" || Array.isArray(e) && e.length === 0 || a === "checkbox" && i && !s)
      return i ? { isValid: !1, ...Re.REQUIRED } : { isValid: !0 };
    const h = String(e).trim();
    if ((r === E.PHONE_MOBILE || a === "tel") && !ba.test(h))
      return { isValid: !1, ...Re.INVALID_PHONE };
    if ((r === E.EMAIL_ADDRESS || a === "email") && !ga.test(h))
      return { isValid: !1, ...Re.INVALID_EMAIL };
    if (r === E.POSTAL_PINCODE && !ya.test(h))
      return { isValid: !1, ...Re.INVALID_PINCODE };
    if (r === E.GOVT_ID_AADHAAR && !va.test(h))
      return { isValid: !1, ...Re.INVALID_AADHAAR };
    if (r === E.GOVT_ID_PAN && !xa.test(h.toUpperCase()))
      return { isValid: !1, ...Re.INVALID_PAN };
    if (r === E.DATE_OF_BIRTH || a === "date" || a === "datetime-local") {
      const l = h.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/);
      if (!l)
        return { isValid: !1, ...Re.INVALID_DATE };
      const [b, y, d, f] = l.map(Number), x = new Date(y, d - 1, f);
      if (x.getFullYear() !== y || x.getMonth() !== d - 1 || x.getDate() !== f)
        return { isValid: !1, ...Re.INVALID_DATE };
      if (r === E.DATE_OF_BIRTH) {
        const m = (/* @__PURE__ */ new Date()).getFullYear() + 2, p = /* @__PURE__ */ new Date("1900-01-01");
        if (x.getFullYear() > m || x < p)
          return { isValid: !1, ...Re.INVALID_DATE };
      }
    }
    if (Array.isArray(t.options) && t.options.length > 0) {
      const l = t.options.map((b) => String(b.value).toLowerCase()).filter((b) => b !== "");
      if (l.length > 0) {
        if (Array.isArray(e))
          return e.every((f) => {
            const x = String(f).toLowerCase();
            return l.includes(x) || t.options.some((v) => (v.label || "").toLowerCase() === x) || V.fuzzyMatchOption(String(f), t.options) !== null;
          }) ? { isValid: !0 } : { isValid: !1, ...Re.INVALID_OPTION };
        const b = h.toLowerCase();
        let y = l.includes(b) || t.options.some((d) => (d.label || "").toLowerCase() === b);
        if (y || V.fuzzyMatchOption(h, t.options) !== null && (y = !0), !y)
          return { isValid: !1, ...Re.INVALID_OPTION };
      }
    }
    const u = n.pattern || n.regex;
    if (u)
      try {
        if (!new RegExp(u).test(h))
          return { isValid: !1, ...Re.PATTERN_MISMATCH };
      } catch {
      }
    if (n.min !== void 0 || n.max !== void 0) {
      const l = parseFloat(h);
      if (!Number.isNaN(l)) {
        if (n.min !== void 0 && l < parseFloat(n.min))
          return { isValid: !1, ...Re.OUT_OF_BOUNDS };
        if (n.max !== void 0 && l > parseFloat(n.max))
          return { isValid: !1, ...Re.OUT_OF_BOUNDS };
      }
    }
    return n.minLength !== void 0 && h.length < n.minLength ? { isValid: !1, ...Re.PATTERN_MISMATCH } : n.maxLength !== void 0 && h.length > n.maxLength ? { isValid: !1, ...Re.PATTERN_MISMATCH } : { isValid: !0 };
  }
}
class Ae {
  /**
   * Sets value on an HTMLInputElement using native prototype descriptor.
   * @param {HTMLInputElement} element
   * @param {any} value
   */
  static setInputValue(e, n) {
    var h;
    let t = n != null ? String(n) : "";
    (e.getAttribute && e.getAttribute("type") || "").toLowerCase() === "datetime-local" && /^\d{4}-\d{2}-\d{2}$/.test(t) && (t = `${t}T09:00`);
    const r = e._valueTracker;
    r && r.setValue(t + "_prev");
    let a = Object.getPrototypeOf(e), s = (h = Object.getOwnPropertyDescriptor(e, "value")) == null ? void 0 : h.set, c = null;
    for (; a; ) {
      const u = Object.getOwnPropertyDescriptor(a, "value");
      if (u && u.set) {
        c = u.set;
        break;
      }
      a = Object.getPrototypeOf(a);
    }
    c && s !== c ? c.call(e, t) : s ? s.call(e, t) : e.value = t, e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 })), e.dispatchEvent(new Event("blur", { bubbles: !0 }));
  }
  /**
   * Sets checked state on a checkbox using native prototype descriptor.
   * @param {HTMLInputElement} element
   * @param {boolean} checked
   */
  static setCheckboxValue(e, n) {
    const t = !!n;
    if (e.checked !== t)
      try {
        e.click();
      } catch {
      }
    if (e.checked !== t) {
      let i = Object.getPrototypeOf(e), r = null;
      for (; i; ) {
        const a = Object.getOwnPropertyDescriptor(i, "checked");
        if (a && a.set) {
          r = a.set;
          break;
        }
        i = Object.getPrototypeOf(i);
      }
      r ? r.call(e, t) : e.checked = t, e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
    }
  }
  /**
   * Sets checked state on a group of checkboxes sharing the same name.
   * @param {HTMLInputElement} element
   * @param {string | Array<string>} value
   * @param {object} [field]
   */
  static setCheckboxGroupValue(e, n, t = {}) {
    const i = e.name, r = e.form, a = r ? Array.from(r.elements).filter(
      (u) => u.tagName === "INPUT" && u.type === "checkbox" && u.name === i
    ) : Array.from(document.querySelectorAll(`input[type="checkbox"][name="${i}"]`));
    let s = Array.isArray(n) ? n.map((u) => String(u).toLowerCase().trim()) : [String(n).toLowerCase().trim()];
    const c = s.some((u) => /^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(u)), h = s.some((u) => !/^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(u) && u !== "");
    h ? s = s.filter((u) => !/^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(u)) : c && (s = ["none"]), a.forEach((u) => {
      var f;
      const l = String(u.value || "").toLowerCase().trim(), b = (((f = u.closest("label")) == null ? void 0 : f.textContent) || "").toLowerCase().trim(), y = /^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(l) || /^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(b);
      let d = !1;
      if (h && y || c && !y ? d = !1 : d = s.some(
        (x) => x === l || x === b || l.includes(x) || x.includes(l) || b.includes(x)
      ), u.checked !== d) {
        try {
          u.click();
        } catch {
        }
        u.checked !== d && Ae.setCheckboxValue(u, d);
      }
    });
  }
  /**
   * Selects radio button matching the target value.
   * @param {HTMLInputElement} element
   * @param {string} value
   */
  static setRadioValue(e, n) {
    const t = e.name, i = e.form, s = (i ? Array.from(i.elements).filter(
      (c) => c.tagName === "INPUT" && c.type === "radio" && c.name === t
    ) : Array.from(document.querySelectorAll(`input[type="radio"][name="${t}"]`))).find(
      (c) => String(c.value).toLowerCase() === String(n).toLowerCase()
    ) || e;
    if (s) {
      try {
        s.click();
      } catch {
      }
      Ae.setCheckboxValue(s, !0);
    }
  }
  /**
   * Sets value on a HTMLSelectElement using native prototype descriptor.
   * @param {HTMLSelectElement} element
   * @param {string} value
   */
  static setSelectValue(e, n) {
    const t = String(n), i = e._valueTracker;
    i && i.setValue(t + "_prev");
    let r = Object.getPrototypeOf(e), a = null;
    for (; r; ) {
      const s = Object.getOwnPropertyDescriptor(r, "value");
      if (s && s.set) {
        a = s.set;
        break;
      }
      r = Object.getPrototypeOf(r);
    }
    a ? a.call(e, t) : e.value = t, e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 })), e.dispatchEvent(new Event("blur", { bubbles: !0 }));
  }
  /**
   * Sets value on a HTMLTextAreaElement using native prototype descriptor.
   * @param {HTMLTextAreaElement} element
   * @param {string} value
   */
  static setTextAreaValue(e, n) {
    const t = n != null ? String(n) : "", i = e._valueTracker;
    i && i.setValue(t + "_prev");
    let r = Object.getPrototypeOf(e), a = null;
    for (; r; ) {
      const s = Object.getOwnPropertyDescriptor(r, "value");
      if (s && s.set) {
        a = s.set;
        break;
      }
      r = Object.getPrototypeOf(r);
    }
    a ? a.call(e, t) : e.value = t, e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 })), e.dispatchEvent(new Event("blur", { bubbles: !0 }));
  }
  /**
   * Mutates the target form control based on its tagName and type.
   * Strictly enforces BR-MUT-01 & BR-MUT-02 (never submits form).
   * @param {HTMLElement} element
   * @param {any} value
   * @param {object} [field]
   */
  static fill(e, n, t = {}) {
    if (!e || typeof e != "object") return;
    if (e.getAttribute && e.getAttribute("contenteditable") === "true") {
      e.textContent = n != null ? String(n) : "", e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 })), e.dispatchEvent(new Event("blur", { bubbles: !0 }));
      return;
    }
    const i = e.tagName ? e.tagName.toLowerCase() : "", r = (e.getAttribute && e.getAttribute("type") || "").toLowerCase();
    if (i === "select")
      Ae.setSelectValue(e, n);
    else if (i === "textarea")
      Ae.setTextAreaValue(e, n);
    else if (i === "input")
      r === "checkbox" || (t == null ? void 0 : t.type) === "checkbox-group" ? (t == null ? void 0 : t.type) === "checkbox-group" || Array.isArray(t == null ? void 0 : t.options) && t.options.length > 1 ? Ae.setCheckboxGroupValue(e, n, t) : Ae.setCheckboxValue(e, n) : r === "radio" ? Ae.setRadioValue(e, n) : Ae.setInputValue(e, n);
    else {
      const a = Array.from(
        e.querySelectorAll('[role="option"], li, .tag-item, .pill-item, .chip, .option')
      );
      if (a.length > 0) {
        const s = String(n).toLowerCase(), c = a.find((h) => {
          const u = (h.getAttribute("data-value") || "").toLowerCase(), l = (h.textContent || "").trim().toLowerCase();
          return u === s || l === s || l.includes(s);
        });
        c && c.dispatchEvent(new MouseEvent("click", { bubbles: !0, cancelable: !0 }));
      }
      if ("value" in e)
        try {
          e.value = n;
        } catch {
        }
      e.dispatchEvent(new Event("input", { bubbles: !0 })), e.dispatchEvent(new Event("change", { bubbles: !0 }));
    }
  }
}
const Ti = () => typeof window < "u" ? window.SpeechRecognition || window.webkitSpeechRecognition || null : typeof globalThis < "u" && (globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition) || null;
class at {
  constructor(e = {}) {
    this.options = e, this.defaultLang = e.lang || "en-IN", this.recognition = null, this.isListening = !1, this.shouldListen = !1, this.restartTimer = null, this.accumulatedFinalText = "", this.currentSessionFinal = "", this._sessionToken = 0;
  }
  /**
   * Checks if browser supports Speech Recognition.
   * @returns {boolean}
   */
  static isSupported() {
    return Ti() !== null;
  }
  /**
   * Resets accumulated speech history for a fresh question/field turn.
   */
  reset() {
    this.accumulatedFinalText = "", this.currentSessionFinal = "";
  }
  /**
   * Starts capturing microphone audio.
   * @param {object} config
   * @param {string} [config.lang]
   * @param {boolean} [config.continuous]
   * @param {boolean} [config.interimResults]
   * @param {boolean} [config.autoPunctuation]
   * @param {boolean} [config.smartNumbers]
   * @param {boolean} [config.autoRestart]
   * @param {boolean} [config.isLongForm]
   * @param {() => void} [config.onStart]
   * @param {(text: string) => void} [config.onInterimResult]
   * @param {(text: string) => void} [config.onFinalResult]
   * @param {(error: object) => void} [config.onError]
   * @param {() => void} [config.onEnd]
   */
  start(e = {}) {
    var b, y, d;
    const n = { ...this.options, ...e }, t = Ti();
    if (!t) {
      (y = e.onError || ((b = this.options) == null ? void 0 : b.onError)) == null || y({
        code: "SPEECH_RECOGNITION_UNSUPPORTED",
        message: "SpeechRecognition API is not supported in this browser environment."
      });
      return;
    }
    const i = ++this._sessionToken, r = typeof n.initialText == "string" ? n.initialText.trim() : "";
    if (this.shouldListen = !0, this.accumulatedFinalText = r, this.currentSessionFinal = "", this.restartTimer && (clearTimeout(this.restartTimer), this.restartTimer = null), this.recognition) {
      const f = this.recognition;
      this.recognition = null;
      try {
        f.onstart = null, f.onresult = null, f.onerror = null, f.onend = null, f.abort();
      } catch {
      }
      this.isListening = !1;
    }
    const a = new t();
    this.recognition = a, a.lang = n.lang || this.defaultLang, a.continuous = n.continuous || !1, a.interimResults = n.interimResults !== void 0 ? n.interimResults : !0;
    let s = !1, c = null, h = Date.now(), u = 0, l = "";
    a.onstart = () => {
      var f;
      this._sessionToken !== i || this.recognition !== a || (h = Date.now(), this.isListening = !0, (f = n.onStart) == null || f.call(n));
    }, a.onresult = (f) => {
      var T;
      if (this._sessionToken !== i || this.recognition !== a) return;
      s = !0, c = null;
      let x = "", v = "";
      for (let I = 0; I < f.results.length; ++I) {
        const D = f.results[I], L = (((T = D[0]) == null ? void 0 : T.transcript) || "").trim();
        L && (D.isFinal === !1 ? v += (v ? " " : "") + L : x += (x ? " " : "") + L);
      }
      this.currentSessionFinal = x, l = v;
      const m = this.accumulatedFinalText ? x ? `${this.accumulatedFinalText} ${x}` : this.accumulatedFinalText : x, p = m ? v ? `${m} ${v}` : m : v, k = n.autoPunctuation || n.smartNumbers;
      if ((v || x) && n.onInterimResult) {
        let I = p.trim();
        k && (I = ge.format(I, {
          autoPunctuation: n.autoPunctuation,
          smartNumbers: n.smartNumbers,
          isLongForm: n.isLongForm,
          language: n.lang
        })), n.onInterimResult(I);
      }
      if (x && n.onFinalResult) {
        let I = m.trim();
        k && (I = ge.format(I, {
          autoPunctuation: n.autoPunctuation,
          smartNumbers: n.smartNumbers,
          isLongForm: n.isLongForm,
          language: n.lang
        })), n.onFinalResult(I);
      }
    }, a.onerror = (f) => {
      var m;
      if (this._sessionToken !== i || this.recognition !== a) return;
      const x = f.error || "unknown";
      c = x;
      let v = "SPEECH_RECOGNITION_ERROR";
      x === "not-allowed" || x === "service-not-allowed" ? v = "MIC_PERMISSION_DENIED" : x === "no-speech" ? v = "NO_SPEECH_DETECTED" : x === "network" && (v = "NETWORK_ERROR"), ["not-allowed", "service-not-allowed", "aborted", "audio-capture", "network", "no-speech"].includes(x) && (this.shouldListen = !1), (m = n.onError) == null || m.call(n, {
        code: v,
        originalError: x,
        message: f.message || `Speech recognition error: ${x}`
      });
    }, a.onend = () => {
      var v, m;
      if (this._sessionToken !== i || this.recognition !== a) return;
      this.isListening = !1;
      const f = Date.now() - h;
      if (this.shouldListen && n.autoRestart && !c && s && u < 5 && f >= 400) {
        const p = (this.currentSessionFinal || l || "").trim();
        p && (this.accumulatedFinalText = this.accumulatedFinalText ? `${this.accumulatedFinalText} ${p}` : p, this.currentSessionFinal = "", l = ""), s = !1, u++, (v = n.onEnd) == null || v.call(n), this.restartTimer = setTimeout(() => {
          if (!(this._sessionToken !== i || this.recognition !== a || !this.shouldListen)) {
            h = Date.now();
            try {
              a.start();
            } catch {
              this.shouldListen = !1, this.isListening = !1;
            }
          }
        }, 350);
        return;
      }
      this.shouldListen = !1, (m = n.onEnd) == null || m.call(n);
    };
    try {
      a.start();
    } catch (f) {
      this.isListening = !1, (d = n.onError) == null || d.call(n, {
        code: "START_FAILED",
        message: f.message
      });
    }
  }
  /**
   * Stops recognition cleanly.
   */
  stop() {
    if (this._sessionToken++, this.shouldListen = !1, this.accumulatedFinalText = "", this.currentSessionFinal = "", this.restartTimer && (clearTimeout(this.restartTimer), this.restartTimer = null), this.recognition) {
      const e = this.recognition;
      this.recognition = null;
      try {
        e.onstart = null, e.onresult = null, e.onerror = null, e.onend = null, e.stop();
      } catch {
      }
      this.isListening = !1;
    }
  }
  /**
   * Immediately aborts recognition session.
   */
  abort() {
    if (this._sessionToken++, this.shouldListen = !1, this.accumulatedFinalText = "", this.currentSessionFinal = "", this.restartTimer && (clearTimeout(this.restartTimer), this.restartTimer = null), this.recognition) {
      const e = this.recognition;
      this.recognition = null;
      try {
        e.onstart = null, e.onresult = null, e.onerror = null, e.onend = null, e.abort();
      } catch {
      }
      this.isListening = !1;
    }
  }
}
const At = () => typeof window < "u" && window.speechSynthesis ? window.speechSynthesis : typeof globalThis < "u" && globalThis.speechSynthesis ? globalThis.speechSynthesis : null, Si = () => typeof window < "u" && window.SpeechSynthesisUtterance ? window.SpeechSynthesisUtterance : typeof globalThis < "u" && globalThis.SpeechSynthesisUtterance ? globalThis.SpeechSynthesisUtterance : null;
class Sn {
  constructor(e = "en-IN") {
    if (this._speakTimeout = null, this.defaultLang = e, this.isSpeaking = !1, this._voices = [], typeof window < "u" && window.speechSynthesis) {
      this._voices = window.speechSynthesis.getVoices() || [];
      const n = () => {
        try {
          const t = window.speechSynthesis.getVoices();
          t && t.length > 0 && (this._voices = t);
        } catch {
        }
      };
      typeof window.speechSynthesis.addEventListener == "function" ? window.speechSynthesis.addEventListener("voiceschanged", n) : window.speechSynthesis.onvoiceschanged = n;
    }
  }
  /**
   * Checks if browser supports SpeechSynthesis.
   * @returns {boolean}
   */
  static isSupported() {
    return At() !== null && Si() !== null;
  }
  /**
   * Retrieves available synthesizer voices.
   * @returns {Array<SpeechSynthesisVoice>}
   */
  getVoices() {
    const e = At();
    if (!e || typeof e.getVoices != "function") return this._voices || [];
    try {
      const n = e.getVoices();
      n && n.length > 0 && (this._voices = n);
    } catch {
    }
    return this._voices || [];
  }
  /**
   * Finds the highest quality, most natural sounding voice for the target locale.
   * Prioritizes natural neural Indian voices (Google Hindi, Google Indian English,
   * Swara, Madhur, Neerja) over low-grade robotic fallbacks.
   * @param {string} langCode e.g. 'en-IN' or 'hi-IN'
   * @returns {SpeechSynthesisVoice | null}
   */
  findVoice(e = this.defaultLang) {
    const n = this.getVoices();
    if (!n || n.length === 0) return null;
    const t = (e || "hi-IN").toLowerCase();
    if (t.startsWith("hi")) {
      const h = n.find(
        (d) => /Google/i.test(d.name) && (/hi[-_]in/i.test(d.lang) || /हिन्दी|hindi/i.test(d.name))
      );
      if (h) return h;
      const u = n.find(
        (d) => /Swara|Madhur|Kalpana|Hemant|Neerja|Lekha|Natural|Neural/i.test(d.name) && (/hi/i.test(d.lang) || /hindi/i.test(d.name))
      );
      if (u) return u;
      const l = n.find((d) => /hi[-_]in/i.test(d.lang));
      if (l) return l;
      const b = n.find((d) => d.lang && d.lang.toLowerCase().startsWith("hi"));
      if (b) return b;
      const y = n.find((d) => /en[-_]in/i.test(d.lang) || /India/i.test(d.name));
      return y || null;
    }
    const r = n.find((h) => /en[-_]in/i.test(h.lang) || /India/i.test(h.name));
    if (r) return r;
    const a = n.find((h) => h.lang && h.lang.toLowerCase() === t);
    if (a) return a;
    const s = t.slice(0, 2), c = n.find((h) => h.lang && h.lang.toLowerCase().startsWith(s));
    return c || n.find((h) => h.default) || null;
  }
  /**
   * Vocalizes the given text string.
   * @param {string} text
   * @param {object} [options]
   * @param {string} [options.lang]
   * @param {number} [options.rate]
   * @param {number} [options.pitch]
   * @param {number} [options.volume]
   * @param {() => void} [options.onStart]
   * @param {() => void} [options.onEnd]
   * @param {(error: any) => void} [options.onError]
   * @returns {SpeechSynthesisUtterance | null}
   */
  speak(e = "", n = {}) {
    var h, u;
    const t = At(), i = Si();
    if (!t || !i)
      return (h = n.onError) == null || h.call(n, {
        code: "SPEECH_SYNTHESIS_UNSUPPORTED",
        message: "SpeechSynthesis is not supported in this environment."
      }), null;
    if (!e || !e.trim())
      return (u = n.onEnd) == null || u.call(n), null;
    if ((t.speaking || t.pending || this.isSpeaking) && this.stop(), t.paused && typeof t.resume == "function")
      try {
        t.resume();
      } catch {
      }
    const r = new i(e);
    this._currentUtterance = r, typeof window < "u" && (window._activeSpeechUtterance = r);
    const a = n.lang || this.defaultLang;
    r.lang = a, r.rate = n.rate !== void 0 ? n.rate : 1, r.pitch = n.pitch !== void 0 ? n.pitch : 1, r.volume = n.volume !== void 0 ? n.volume : 1;
    const s = this.findVoice(a);
    return s && (r.voice = s), r.onstart = () => {
      var l;
      this.isSpeaking = !0, (l = n.onStart) == null || l.call(n);
    }, r.onend = () => {
      var l;
      this.isSpeaking = !1, this._currentUtterance = null, typeof window < "u" && window._activeSpeechUtterance === r && (window._activeSpeechUtterance = null), (l = n.onEnd) == null || l.call(n);
    }, r.onerror = (l) => {
      var b;
      this.isSpeaking = !1, this._currentUtterance = null, typeof window < "u" && window._activeSpeechUtterance === r && (window._activeSpeechUtterance = null), (b = n.onError) == null || b.call(n, l);
    }, (() => {
      var l;
      try {
        t.paused && typeof t.resume == "function" && t.resume(), t.speak(r), t.paused && typeof t.resume == "function" && t.resume();
      } catch (b) {
        this.isSpeaking = !1, this._currentUtterance = null, typeof window < "u" && window._activeSpeechUtterance === r && (window._activeSpeechUtterance = null), (l = n.onError) == null || l.call(n, b);
      }
    })(), r;
  }
  /**
   * Stops active speech immediately.
   */
  stop() {
    this._speakTimeout && (clearTimeout(this._speakTimeout), this._speakTimeout = null);
    const e = At();
    if (e && typeof e.cancel == "function") {
      try {
        e.cancel();
      } catch {
      }
      this.isSpeaking = !1;
    }
  }
  /**
   * Pauses active speech.
   */
  pause() {
    const e = At();
    if (e && typeof e.pause == "function")
      try {
        e.pause();
      } catch {
      }
  }
  /**
   * Resumes paused speech.
   */
  resume() {
    const e = At();
    if (e && typeof e.resume == "function")
      try {
        e.resume();
      } catch {
      }
  }
}
class Ta {
  constructor(e = {}) {
    this.stt = new at(e), this.tts = new Sn(e.lang || "en-IN");
  }
  /**
   * Checks if browser supports required voice capabilities.
   * @returns {{ stt: boolean, tts: boolean, fullySupported: boolean }}
   */
  static isSupported() {
    const e = at.isSupported(), n = Sn.isSupported();
    return {
      stt: e,
      tts: n,
      fullySupported: e && n
    };
  }
  /**
   * Vocalizes text, ensuring microphone is stopped while speaking.
   * @param {string} text
   * @param {object} options
   */
  speak(e, n = {}) {
    return this.stt.abort(), this.tts.speak(e, n);
  }
  /**
   * Activates microphone for input, guaranteeing TTS is silent first.
   * @param {object} options
   */
  listen(e = {}) {
    if (this.tts.stop(), typeof window < "u" && window.speechSynthesis)
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
    return this.stt.start(e);
  }
  /**
   * Halts both speech synthesis and speech recognition.
   */
  stop() {
    this.tts.stop(), this.stt.stop();
  }
  /**
   * Immediate resource teardown and abort (08_SECURITY.md).
   */
  destroy() {
    this.tts.stop(), this.stt.abort(), this.stt.recognition = null;
  }
}
const Ar = Object.freeze(["en", "hi", "hinglish", "auto"]), En = Object.freeze({
  en: "en-IN",
  hi: "hi-IN",
  hinglish: "hi-IN"
});
class Sa {
  /**
   * @param {'en' | 'hi' | 'hinglish' | 'auto'} initialLanguage
   */
  constructor(e = "hinglish") {
    this._listeners = /* @__PURE__ */ new Set(), this._language = this._resolveLanguage(e);
  }
  /**
   * Resolves language code, handling 'auto' detection from browser environment.
   * @param {string} lang
   * @returns {'en' | 'hi' | 'hinglish'}
   */
  _resolveLanguage(e) {
    return e === "auto" ? typeof navigator < "u" && navigator.language && navigator.language.toLowerCase().startsWith("hi") ? "hi" : "en" : ["en", "hi", "hinglish"].includes(e) ? e : "hinglish";
  }
  /**
   * Gets the active language code.
   * @returns {'en' | 'hi' | 'hinglish'}
   */
  getLanguage() {
    return this._language;
  }
  /**
   * Sets active language and notifies subscribers.
   * @param {'en' | 'hi' | 'hinglish' | 'auto'} newLang
   */
  setLanguage(e) {
    const n = this._resolveLanguage(e);
    n !== this._language && (this._language = n, this._notifyListeners(this._language));
  }
  /**
   * Returns standard BCP 47 locale tag for Web Speech Recognition.
   * @param {'en' | 'hi' | 'hinglish'} [lang]
   * @returns {string}
   */
  getSpeechRecognitionLocale(e = this._language) {
    return En[e] || En.hinglish;
  }
  /**
   * Returns BCP 47 locale tag for Web SpeechSynthesis.
   * @param {'en' | 'hi' | 'hinglish'} [lang]
   * @returns {string}
   */
  getSpeechSynthesisLocale(e = this._language) {
    return e === "en" ? "en-IN" : "hi-IN";
  }
  /**
   * Subscribes a listener to language change events.
   * @param {(newLang: string) => void} callback
   * @returns {() => void} Unsubscribe function
   */
  subscribe(e) {
    return typeof e == "function" && this._listeners.add(e), () => this._listeners.delete(e);
  }
  _notifyListeners(e) {
    for (const n of this._listeners)
      try {
        n(e);
      } catch (t) {
        console.error("Error in LanguageManager listener:", t);
      }
  }
}
class Hn {
  /**
   * @param {object} params
   * @param {string} [params.formId='form_default']
   * @param {'html' | 'json'} [params.sourceType='html']
   * @param {'en' | 'hi' | 'hinglish'} [params.language='hinglish']
   * @param {Array<object>} [params.fields=[]] Canonical AST field nodes
   */
  constructor({ formId: e = "voice_form", sourceType: n = "html", language: t = "hinglish", fields: i = [], preserveOrder: r = !1 } = {}) {
    this.formId = e, this.sourceType = n, this.language = t, this.status = "idle", this.preserveOrder = !!r;
    const a = i.map((s) => ({
      ...s,
      status: s.status === "skipped" ? "skipped" : s.status === "completed" ? "completed" : "pending",
      value: s.value !== void 0 ? s.value : null
    }));
    this.fields = this.preserveOrder ? a : Me.prioritizeFields(a), this.currentFieldIndex = 0, this.answers = {}, this.fields.forEach((s) => {
      s.value !== null && s.value !== void 0 && s.value !== "" && (this.answers[s.name || s.id] = s.value);
    }), this.errors = [], this.createdAt = (/* @__PURE__ */ new Date()).toISOString();
  }
  /**
   * Retrieves the current active field in the conversational queue.
   * @returns {object | null}
   */
  getActiveField() {
    return this.currentFieldIndex < 0 || this.currentFieldIndex >= this.fields.length ? null : this.fields[this.currentFieldIndex];
  }
  /**
   * Sets the active field index directly, by field object reference, or by field identifier.
   * @param {number | string | object} fieldRef
   */
  setActiveField(e) {
    if (typeof e == "number")
      e >= 0 && e < this.fields.length && (this.currentFieldIndex = e);
    else if (typeof e == "object" && e !== null) {
      const n = this.fields.indexOf(e);
      n !== -1 && (this.currentFieldIndex = n);
    } else if (typeof e == "string" && e) {
      const n = this.fields.findIndex((t) => t.id === e || t.name === e);
      n !== -1 && (this.currentFieldIndex = n);
    }
  }
  /**
   * Stores a validated value for a field and marks it completed.
   * @param {string | object} fieldRef
   * @param {any} value
   */
  setFieldValue(e, n) {
    const t = this.fields.find(
      (i) => i === e || e && (i.id === e || i.name === e)
    );
    t && (t.value = n, t.status = "completed", this.answers[t.name || t.id] = n);
  }
  /**
   * Marks a field as skipped. If force is true, allows skipping even if required.
   * @param {string | object} fieldRef
   * @param {boolean} [force=false]
   */
  setFieldSkipped(e, n = !1) {
    const t = this.fields.find(
      (i) => i === e || e && (i.id === e || i.name === e)
    );
    t && (n || !t.required) && (t.status = "skipped");
  }
  /**
   * Advances active pointer to the next pending field.
   * @returns {object | null}
   */
  nextField() {
    if (this.preserveOrder) {
      for (let t = this.currentFieldIndex + 1; t < this.fields.length; t++)
        if (this.fields[t].status !== "completed" && this.fields[t].status !== "skipped")
          return this.currentFieldIndex = t, this.fields[t];
      for (let t = 0; t <= this.currentFieldIndex; t++)
        if (this.fields[t].status !== "completed" && this.fields[t].status !== "skipped")
          return this.currentFieldIndex = t, this.fields[t];
      return this.currentFieldIndex = -1, null;
    }
    const e = Me.getNextPendingField(this.fields);
    if (!e)
      return this.currentFieldIndex = -1, null;
    const n = this.fields.indexOf(e);
    return n !== -1 ? (this.currentFieldIndex = n, this.fields[this.currentFieldIndex]) : null;
  }
  /**
   * Moves active pointer backward to the preceding field.
   * Resets target field to pending so it can be re-filled or re-reviewed.
   * @returns {object | null}
   */
  previousField() {
    if (this.currentFieldIndex > 0) {
      this.currentFieldIndex--;
      const e = this.fields[this.currentFieldIndex];
      return e && (e.status = "pending"), e;
    }
    return this.getActiveField();
  }
  /**
   * Checks whether all required fields have valid answers.
   * @returns {boolean}
   */
  isComplete() {
    const e = this.fields.filter((n) => n.required);
    return e.length === 0 ? this.fields.every((n) => n.status === "completed" || n.status === "skipped") : e.every((n) => n.status === "completed" && n.value !== null && n.value !== "");
  }
  /**
   * Appends newly discovered fields (e.g. from a newly activated tab or dynamic sub-form).
   * Prevents duplicates by checking existing DOM element identity and explicit id/name,
   * while keeping newly mounted controls with synthetic field_N IDs unique across tabs.
   * @param {Array<object>} newFields
   */
  appendFields(e = []) {
    if (!Array.isArray(e) || e.length === 0) return;
    const n = new Set(this.fields.map((a) => a.element).filter(Boolean)), t = new Set(this.fields.map((a) => a.id || a.name).filter(Boolean));
    let i = this.fields.length;
    const r = [];
    for (const a of e) {
      if (a.element && n.has(a.element) || !(typeof a.id == "string" && /^field_\d+$/.test(a.id) && (!a.name || a.name === a.id)) && (t.has(a.id) || a.name && t.has(a.name)))
        continue;
      let c = a.id, h = a.name;
      if (!c || t.has(c)) {
        do
          i++, c = `field_${i}`;
        while (t.has(c));
        (!a.name || a.name === a.id) && (h = c);
      }
      t.add(c), h && t.add(h), a.element && n.add(a.element), r.push({
        ...a,
        id: c,
        name: h,
        status: a.status === "skipped" ? "skipped" : a.status === "completed" ? "completed" : "pending",
        value: a.value !== void 0 ? a.value : null
      });
    }
    if (r.length > 0) {
      const a = this.preserveOrder ? r : Me.prioritizeFields(r);
      this.fields = [...this.fields, ...a];
    }
  }
  /**
   * Exports completed form payload strictly conforming to 06_API_AND_INTEGRATION.md Section 4.
   * @returns {object}
   */
  exportJSON() {
    const e = this.fields.filter((t) => t.status === "completed").length, n = this.fields.filter((t) => t.status === "skipped").length;
    return {
      formId: this.formId,
      sourceType: this.sourceType,
      completedAt: (/* @__PURE__ */ new Date()).toISOString(),
      languageUsed: this.language,
      summary: {
        totalFields: this.fields.length,
        completedFields: e,
        skippedFields: n
      },
      data: { ...this.answers }
    };
  }
}
const oe = {
  PREVIOUS: "PREVIOUS",
  NEXT: "NEXT",
  CLEAR: "CLEAR",
  SKIP: "SKIP",
  SUBMIT: "SUBMIT",
  REPEAT: "REPEAT",
  NEXT_TAB: "NEXT_TAB",
  PREVIOUS_TAB: "PREVIOUS_TAB"
}, Ea = [
  // 0a. NEXT_TAB (Advance to next tab / part)
  {
    type: oe.NEXT_TAB,
    regex: /^(?:kripya\s+|please\s+)?(?:अगला\s+टैब|अगले\s+टैब|अगला\s+फॉर्म|अगला\s+भाग|agla\s+tab|agle\s+tab(?:\s+par\s+jao|\s+me|\s+par)?|aage\s+ka\s+tab|next\s+tab(?:\s+please)?|next\s+form|next\s+step|next\s+part)$/i
  },
  // 0b. PREVIOUS_TAB (Go back to preceding tab / part)
  {
    type: oe.PREVIOUS_TAB,
    regex: /^(?:kripya\s+|please\s+)?(?:पिछला\s+टैब|पिछले\s+टैब|पिछला\s+फॉर्म|पिछला\s+भाग|pichla\s+tab|pichhle\s+tab(?:\s+par\s+jao|\s+me|\s+par)?|previous\s+tab|prev\s+tab|previous\s+form|previous\s+step|previous\s+part)$/i
  },
  // 1. PREVIOUS (Go back)
  {
    type: oe.PREVIOUS,
    regex: /^(?:kripya\s+|please\s+)?(?:वापस(?:\s+जाओ|\s+जाइए)?|पीछे(?:\s+जाओ|\s+जाइए)?|पिछला(?:\s+फ़ील्ड|\s+फील्ड)?|पिछला|पिछले|wapas(?:\s+jao)?|peeche(?:\s+jao)?|pichhla|pichla|go\s+back|previous(?:\s+field)?|back(?:\s+field)?|backward)$/i
  },
  // 1b. NEXT (Go forward)
  {
    type: oe.NEXT,
    regex: /^(?:kripya\s+|please\s+)?(?:अगला(?:\s+फ़ील्ड|\s+फील्ड)?|आगे\s+बढ़ो|आगे|agla|aage(?:\s+badho)?|next(?:\s+field)?|forward)$/i
  },
  // 2. CLEAR (Delete / Erase active field)
  {
    type: oe.CLEAR,
    regex: /^(?:kripya\s+|please\s+)?(?:हटाओ|हटा\s+दो|हटाएं|मिटाओ|मिटा\s+दो|साफ\s+करो|साफ़\s+करो|खाली\s+करो|डिलीट(?:\s+करो)?|डिलीट|hatao|hata\s+do|mitao|mita\s+do|saaf\s+karo|saf\s+karo|khali\s+karo|delete(?:\s+karo)?|clear(?:\s+field|\s+input|\s+this)?|erase|remove|wipe)$/i
  },
  // 3. SKIP (Next / Pass optional field)
  {
    type: oe.SKIP,
    regex: /^(?:kripya\s+|please\s+)?(?:छोड़ो|छोड़\s+दो|छोड़िये|स्किप(?:\s+करो)?|स्किप|chhodo|chhod\s+do|skip(?:\s+it|\s+field)?|leave\s+it|pass)$/i
  },
  // 4. SUBMIT (Save & finish form)
  {
    type: oe.SUBMIT,
    regex: /^(?:kripya\s+|please\s+)?(?:फॉर्म\s+सेव\s+करो|फॉर्म\s+जमा\s+करो|सबमिट\s+करो|सबमिट|सेव\s+करो|सेव\s+कर\s+दो|जमा\s+करो|जमा\s+कर\s+दो|पूर्ण\s+करो|form\s+save(?:\s+karo|\s+kar\s+do)?|form\s+jama(?:\s+karo|\s+kar\s+do)?|submit(?:\s+karo|\s+kar\s+do|\s+form)?|save(?:\s+karo|\s+kar\s+do|\s+form)?|jama(?:\s+karo|\s+kar\s+do)?|finish(?:\s+form)?|complete\s+form)$/i
  },
  // 5. REPEAT (Hear prompt again)
  {
    type: oe.REPEAT,
    regex: /^(?:kripya\s+|please\s+)?(?:दोबारा\s+बोलो|फिर\s+से\s+बोलो|दोबारा|फिर\s+से|fir\s+se\s+bolo|phir\s+se\s+bolo|dobara\s+bolo|fir\s+se|phir\s+se|repeat(?:\s+karo|\s+question)?|say\s+again|again)$/i
  }
];
class kt {
  /**
   * Sanitizes speech text and tests against registered voice command patterns.
   * @param {string} text Raw speech transcript
   * @returns {string | null} Recognized command key or null
   */
  static detectCommand(e = "") {
    if (!e || typeof e != "string") return null;
    const n = e.trim().replace(/[।,!?;:.।]+/g, "").replace(/\s+/g, " ");
    if (!n) return null;
    for (const { type: t, regex: i } of Ea)
      if (i.test(n))
        return t;
    return null;
  }
  /**
   * Quick boolean check if utterance is a voice control trigger.
   * @param {string} text
   * @returns {boolean}
   */
  static isCommand(e = "") {
    return !!kt.detectCommand(e);
  }
  /**
   * Returns a friendly visual label for the triggered command.
   * @param {string} command
   * @param {'hi' | 'en' | 'hinglish'} [lang='hi']
   * @returns {string}
   */
  static getCommandLabel(e, n = "hi") {
    switch (e) {
      case oe.PREVIOUS:
        return n === "hi" ? "वापस जाएं (Previous)" : "Go Back (Previous)";
      case oe.CLEAR:
        return n === "hi" ? "फ़ील्ड साफ़ किया गया (Clear)" : "Field Cleared";
      case oe.SKIP:
        return n === "hi" ? "फ़ील्ड छोड़ा गया (Skip)" : "Field Skipped";
      case oe.SUBMIT:
        return n === "hi" ? "फ़ॉर्म सबमिट हो रहा है (Submit)" : "Submitting Form";
      case oe.REPEAT:
        return n === "hi" ? "सवाल दोबारा बोला जा रहा है" : "Repeating Question";
      case oe.NEXT_TAB:
        return n === "hi" ? "अगला टैब" : "Next Tab";
      case oe.PREVIOUS_TAB:
        return n === "hi" ? "पिछला टैब" : "Previous Tab";
      default:
        return e;
    }
  }
}
const mn = (o = "") => o.replace(/[\n\r\t]+/g, " ").replace(/\s+/g, " ").trim(), ka = /^(?:cancel|close|save|submit|reset|ok|done|back|next|prev|previous|delete|remove|add|refresh|print|export|रद्द|बंद|सबमिट|सहेज|सुरक्षित|अद्यतित|रिफ्रेश|हटाएं|जोड़ें|प्रिंट|वापस)$/i, wa = /\b(?:tab|tabs|tablist|step|steps|stepper|wizard|nav-tabs|nav-pills|segmented|grid-cols-[2-8]|border-b)\b/i;
class _a {
  /**
   * @param {HTMLElement | string} container Target form or modal container
   * @param {object} [config={}] Configuration options
   * @param {Array<string | object>} [config.tabs] Explicit list of tab selectors or tab definitions
   * @param {string} [config.tabSelector] Custom selector for tab buttons
   * @param {string} [config.panelSelector] Custom selector for tab panels
   * @param {Function} [config.onTabChange] Callback when tab switches: (nextIndex, tab) => void
   * @param {Function} [config.onManualTabClick] Callback when user clicks a tab manually: (nextIndex, tab) => void
   */
  constructor(e, n = {}) {
    this.container = typeof e == "string" && typeof document < "u" ? document.querySelector(e) : e, this.config = n, this.tabs = [], this.currentTabIndex = 0, this.hasTabs = !1, this._clickCleanups = [], this._initTabs();
  }
  _filterValidTabs(e) {
    return (e || []).filter((n) => {
      if (!n || n.disabled) return !1;
      const t = (n.getAttribute("type") || "").toLowerCase();
      if (t === "submit" || t === "reset") return !1;
      const i = mn(n.textContent || "");
      return !(!i || i.length > 80 || ka.test(i));
    });
  }
  _findSemanticTabsInRoot(e) {
    if (!e) return [];
    let n = Array.from(
      e.querySelectorAll('[role="tablist"] [role="tab"], [role="tab"]')
    );
    if (n.length <= 1) {
      const t = this.config.tabSelector || ".tab-item, .tab-btn, .tab-button, .nav-tabs button, .nav-pills button, [data-tab]";
      n = Array.from(e.querySelectorAll(t));
    }
    return n.length <= 1 && (n = Array.from(e.querySelectorAll("[data-step], .step-item, .wizard-step"))), this._filterValidTabs(n);
  }
  _findUtilityTabRow(e) {
    if (!e) return [];
    if (e.querySelector("input, select, textarea, form, h1, h2")) return [];
    const n = [e, ...Array.from(e.querySelectorAll("div, nav, ul"))];
    for (const t of n) {
      if (t.querySelector("input, select, textarea, h1, h2")) continue;
      const i = Array.from(t.children).filter(
        (l) => l.tagName && l.tagName.toUpperCase() === "BUTTON"
      ), r = this._filterValidTabs(i);
      if (r.length < 2 || r.length > 8) continue;
      const a = typeof t.className == "string" ? t.className : "", s = t.getAttribute("role") === "tablist" || wa.test(a), c = r.some((l) => {
        const b = typeof l.className == "string" ? l.className : "";
        return l.getAttribute("role") === "tab" || l.hasAttribute("aria-selected") || l.hasAttribute("data-tab") || l.hasAttribute("data-step") || /\b(?:active|selected|current|border-b-2)\b/i.test(b);
      }), u = new Set(r.map((l) => typeof l.className == "string" ? l.className.trim() : "")).size > 1;
      if (s || c || u)
        return r;
    }
    return [];
  }
  _bindTabClickListeners() {
    this._clearClickListeners(), this.tabs.forEach((e, n) => {
      if (!e.element || typeof e.element.addEventListener != "function") return;
      const t = () => {
        if (this.currentTabIndex !== n && (this.currentTabIndex = n, typeof this.config.onManualTabClick == "function"))
          try {
            this.config.onManualTabClick(n, e);
          } catch {
          }
      };
      e.element.addEventListener("click", t), this._clickCleanups.push(() => {
        try {
          e.element.removeEventListener("click", t);
        } catch {
        }
      });
    });
  }
  _clearClickListeners() {
    this._clickCleanups.forEach((e) => e()), this._clickCleanups = [];
  }
  destroy() {
    this._clearClickListeners();
  }
  /**
   * Discovers and indexes tabs in the target container or its preceding sibling header.
   * @private
   */
  _initTabs() {
    if (!this.container || typeof document > "u")
      return;
    if (Array.isArray(this.config.tabs) && this.config.tabs.length > 1) {
      this.tabs = this.config.tabs.map((n, t) => {
        if (typeof n == "string") {
          const i = this.container.querySelector(n) || document.querySelector(n), r = (i == null ? void 0 : i.getAttribute("data-tab-label")) || (i == null ? void 0 : i.getAttribute("aria-label")) || (i == null ? void 0 : i.textContent) || `Tab ${t + 1}`;
          return {
            index: t,
            selector: n,
            element: i,
            label: mn(r),
            panelId: (i == null ? void 0 : i.getAttribute("aria-controls")) || null
          };
        }
        return {
          index: t,
          selector: n.selector || null,
          element: n.element || (n.selector ? this.container.querySelector(n.selector) || document.querySelector(n.selector) : null),
          label: mn(n.label || `Tab ${t + 1}`),
          panelId: n.panelId || null
        };
      }), this.hasTabs = this.tabs.length > 1, this._resolveInitialActiveIndex(), this._bindTabClickListeners();
      return;
    }
    let e = this._findSemanticTabsInRoot(this.container);
    if (e.length <= 1 && (e = this._findUtilityTabRow(this.container)), e.length <= 1 && this.container.parentElement) {
      let n = this.container.previousElementSibling, t = 0;
      for (; n && t < 5 && !(n.tagName && n.tagName.toUpperCase() === "FORM"); ) {
        const i = this._findSemanticTabsInRoot(n);
        if (i.length > 1) {
          e = i;
          break;
        }
        const r = this._findUtilityTabRow(n);
        if (r.length > 1) {
          e = r;
          break;
        }
        n = n.previousElementSibling, t++;
      }
    }
    e.length > 1 && (this.tabs = e.map((n, t) => {
      const i = n.getAttribute("aria-label") || n.getAttribute("data-tab-label") || n.textContent || `Tab ${t + 1}`, r = n.getAttribute("aria-controls") || n.getAttribute("data-target") || null;
      return {
        index: t,
        element: n,
        label: mn(i),
        panelId: r
      };
    }), this.hasTabs = !0, this._resolveInitialActiveIndex(), this._bindTabClickListeners());
  }
  /**
   * Determines which tab is currently selected/active.
   * @private
   */
  _resolveInitialActiveIndex() {
    var n, t, i;
    if (!this.hasTabs) return;
    for (let r = 0; r < this.tabs.length; r++) {
      const a = this.tabs[r].element;
      if (!a) continue;
      const s = a.getAttribute("aria-selected") === "true" || a.getAttribute("aria-current") && a.getAttribute("aria-current") !== "false", c = ((n = a.classList) == null ? void 0 : n.contains("active")) || ((t = a.classList) == null ? void 0 : t.contains("selected")) || ((i = a.classList) == null ? void 0 : i.contains("current")) || a.getAttribute("data-active") === "true";
      if (s || c) {
        this.currentTabIndex = r;
        return;
      }
    }
    if (this.tabs.filter(
      (r) => {
        var a;
        return typeof ((a = r.element) == null ? void 0 : a.className) == "string" && r.element.className.includes("border-transparent");
      }
    ).length === this.tabs.length - 1) {
      const r = this.tabs.findIndex(
        (a) => {
          var s;
          return typeof ((s = a.element) == null ? void 0 : s.className) == "string" && !a.element.className.includes("border-transparent");
        }
      );
      if (r !== -1) {
        this.currentTabIndex = r;
        return;
      }
    }
    this.currentTabIndex = 0;
  }
  /**
   * Checks if another tab follows the active tab.
   * @returns {boolean}
   */
  hasNextTab() {
    return this.hasTabs && this.currentTabIndex < this.tabs.length - 1;
  }
  /**
   * Checks if a previous tab precedes the active tab.
   * @returns {boolean}
   */
  hasPreviousTab() {
    return this.hasTabs && this.currentTabIndex > 0;
  }
  /**
   * Returns current tab descriptor.
   * @returns {object | null}
   */
  getCurrentTab() {
    return this.hasTabs ? this.tabs[this.currentTabIndex] : null;
  }
  /**
   * Returns next tab descriptor if available.
   * @returns {object | null}
   */
  getNextTab() {
    return this.hasNextTab() ? this.tabs[this.currentTabIndex + 1] : null;
  }
  /**
   * Returns previous tab descriptor if available.
   * @returns {object | null}
   */
  getPreviousTab() {
    return this.hasPreviousTab() ? this.tabs[this.currentTabIndex - 1] : null;
  }
  /**
   * Serializes current tab state for Bridge and UI components.
   * @returns {{ hasTabs: boolean, current: number, total: number, title: string, tabList: string[] }}
   */
  getTabInfo() {
    var e;
    return {
      hasTabs: this.hasTabs,
      current: this.hasTabs ? this.currentTabIndex + 1 : 1,
      total: this.hasTabs ? this.tabs.length : 1,
      title: ((e = this.getCurrentTab()) == null ? void 0 : e.label) || "",
      tabList: this.tabs.map((n) => n.label)
    };
  }
  /**
   * Switches to a specific tab by index or matching tab name.
   * Dispatches synthetic click events to trigger framework / React state handlers.
   * @param {number | string} targetIndexOrName
   * @returns {boolean} Whether tab switch was successfully triggered
   */
  switchToTab(e) {
    if (!this.hasTabs) return !1;
    let n = -1;
    if (typeof e == "number")
      n = e;
    else if (typeof e == "string") {
      const i = e.trim().toLowerCase();
      n = this.tabs.findIndex((r) => r.label.toLowerCase().includes(i));
    }
    if (n < 0 || n >= this.tabs.length)
      return !1;
    const t = this.tabs[n];
    if (this.currentTabIndex = n, typeof this.config.onTabChange == "function")
      try {
        this.config.onTabChange(n, t);
      } catch (i) {
        console.warn("MultiTabManager onTabChange callback error:", i);
      }
    if (t.element)
      try {
        t.element.click(), t.element.dispatchEvent(new MouseEvent("click", { bubbles: !0, cancelable: !0 }));
      } catch (i) {
        console.warn("MultiTabManager tab click dispatch error:", i);
      }
    return !0;
  }
  /**
   * Transitions forward to the next tab in sequence.
   * @returns {boolean}
   */
  switchToNextTab() {
    return this.hasNextTab() ? this.switchToTab(this.currentTabIndex + 1) : !1;
  }
  /**
   * Transitions backward to the preceding tab in sequence.
   * @returns {boolean}
   */
  switchToPreviousTab() {
    return this.hasPreviousTab() ? this.switchToTab(this.currentTabIndex - 1) : !1;
  }
  /**
   * Returns the DOM element representing the active tab's content panel.
   * @param {HTMLElement} [fallbackContainer]
   * @returns {HTMLElement | null}
   */
  getActivePanel(e = null) {
    const n = this.getCurrentTab();
    if (n != null && n.panelId && typeof document < "u") {
      const t = document.getElementById(n.panelId.replace(/^#/, ""));
      if (t) return t;
    }
    if (this.container) {
      const t = Array.from(
        this.container.querySelectorAll(
          '[role="tabpanel"], .tab-pane, .tab-content > div, [data-panel], [data-tab-panel]'
        )
      );
      for (const i of t) {
        const r = i.style && (i.style.display === "none" || i.style.visibility === "hidden"), a = i.hasAttribute("hidden") || i.getAttribute("aria-hidden") === "true";
        if (!r && !a)
          return i;
      }
    }
    return e || this.container;
  }
}
const P = Object.freeze({
  IDLE: "IDLE",
  INITIALIZING: "INITIALIZING",
  ANALYZING_FORM: "ANALYZING_FORM",
  QUESTION_LOOP: "QUESTION_LOOP",
  SPEAKING: "SPEAKING",
  LISTENING: "LISTENING",
  PROCESSING: "PROCESSING",
  FILLING_FIELD: "FILLING_FIELD",
  RETRY_PROMPT: "RETRY_PROMPT",
  CONFIRMING: "CONFIRMING",
  COMPLETED: "COMPLETED",
  PAUSED: "PAUSED",
  ERROR: "ERROR"
}), Ei = (o) => !o || typeof o != "string" ? "" : o.replace(/[&<>"']/g, (e) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;"
})[e]);
class Ai {
  constructor(e = {}) {
    var t;
    this.config = e, this.state = P.IDLE, this.session = null, this.languageManager = new Sa(e.language || "hinglish"), this.speechAdapter = e.speechAdapter || new Ta({
      lang: this.languageManager.getSpeechRecognitionLocale()
    }), this.mode = e.mode || "interview", this.isRemotePaired = !!e.isRemotePaired, this._listeners = /* @__PURE__ */ new Map(), this._isPaused = !1, this._activeUtterance = null, this._silenceTimer = null, this._silenceTimeoutMs = 1e4, this._turnTransitionTimer = null;
    const n = typeof process < "u" && ((t = process.env) == null ? void 0 : t.NODE_ENV) === "test";
    this._turnTransitionDelayMs = e.turnTransitionDelayMs !== void 0 ? e.turnTransitionDelayMs : n ? 0 : 300, this.tabManager = null, this._isTransitioningTab = !1, this._hasStarted = !1, this._pendingManualTabRefresh = !1, this._isRefillSession = !1, this._clearedTabIndicesOnRefill = /* @__PURE__ */ new Set();
  }
  /**
   * Sets whether a remote microphone (Mobile smartphone) is actively paired.
   * When paired, desktop TTS and desktop microphone are muted/disabled so audio never overlaps.
   * @param {boolean} isPaired
   */
  setRemotePaired(e) {
    var n, t;
    if (this.isRemotePaired = !!e, this.isRemotePaired) {
      this.stopSpeaking(), this._clearSilenceTimer();
      try {
        (t = (n = this.speechAdapter) == null ? void 0 : n.stop) == null || t.call(n);
      } catch {
      }
    }
  }
  /**
   * Clears any active turn transition timer.
   */
  _clearTurnTransitionTimer() {
    this._turnTransitionTimer && (clearTimeout(this._turnTransitionTimer), this._turnTransitionTimer = null);
  }
  /**
   * Clears any active 10-second silence / re-ask timer.
   */
  _clearSilenceTimer() {
    this._silenceTimer && (clearTimeout(this._silenceTimer), this._silenceTimer = null);
  }
  /**
   * Keeps idle silence wait clean without restarting STT or wiping existing text.
   * Disabled so silence pauses during dictation (especially paragraphs) never force a new input reset.
   * @param {object} field
   */
  _armSilenceTimer(e) {
    this._clearSilenceTimer();
  }
  /**
   * Immediately halts all ongoing TTS speech synthesis (background question vocalization).
   */
  stopSpeaking() {
    if (this._clearSilenceTimer(), this.speechAdapter)
      try {
        this.speechAdapter.stop();
      } catch {
      }
    if (typeof window < "u" && window.speechSynthesis)
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
  }
  /**
   * Switches dialogue mode between Option 1 ('interview') and Option 2 ('rapid').
   * - 'interview' (Option 1): Conversational question vocalization via TTS + auto-listen.
   * - 'rapid' (Option 2): Fast dictation mode. Active field is visually highlighted,
   *   spoken questions are skipped, and mic continuously captures input for rapid form filling.
   * @param {'interview' | 'rapid'} newMode
   */
  setMode(e) {
    var n;
    if ((e === "rapid" || e === "interview") && (this.mode = e, this.emit("modeChange", e), e === "rapid")) {
      this.stopSpeaking();
      const t = (n = this.session) == null ? void 0 : n.getActiveField();
      t && (this.state === P.SPEAKING || this.state === P.QUESTION_LOOP) && this._startListening(t);
    }
  }
  /**
   * Event emitter registration.
   * @param {string} event
   * @param {Function} callback
   * @returns {() => void} Unsubscribe function
   */
  on(e, n) {
    return this._listeners.has(e) || this._listeners.set(e, /* @__PURE__ */ new Set()), this._listeners.get(e).add(n), () => this.off(e, n);
  }
  /**
   * Remove event listener.
   * @param {string} event
   * @param {Function} callback
   */
  off(e, n) {
    this._listeners.has(e) && this._listeners.get(e).delete(n);
  }
  /**
   * Emit internal event.
   * @param {string} event
   * @param {any} data
   */
  emit(e, n) {
    if (this._listeners.has(e))
      for (const t of this._listeners.get(e))
        try {
          t(n);
        } catch (i) {
          console.error(`Error in FormEngine listener for [${e}]:`, i);
        }
  }
  /**
   * Sets FSM state and emits stateChange event.
   * @param {string} newState
   */
  _setState(e) {
    this.state = e, this.session && (this.session.status = e), this.emit("stateChange", e);
  }
  /**
   * Initializes FormEngine by inspecting source and compiling AST into FormSession.
   * @param {{ type: 'html' | 'json', element?: HTMLElement | string, schema?: object }} source
   * @param {object} [options={}]
   */
  initialize(e, n = {}) {
    var a;
    this._setState(P.INITIALIZING);
    let t = e;
    (typeof t == "string" || t && (t.nodeType === 1 || typeof t.querySelectorAll == "function")) && (t = { type: "html", element: t }), n.language && this.languageManager.setLanguage(n.language), this._setState(P.ANALYZING_FORM);
    let i = [], r = "voice_form";
    try {
      if (t.type === "html") {
        const c = typeof t.element == "string" ? typeof document < "u" ? document.querySelector(t.element) : null : t.element;
        c && (this.tabManager = new _a(c, {
          ...this.config,
          onManualTabClick: () => {
            this._hasStarted || (this._pendingManualTabRefresh = !0);
          }
        }));
        const h = !!((a = this.tabManager) != null && a.hasTabs || this.config.onlyVisible);
        c && h ? i = Ze.detect(c, { onlyVisible: !0 }) : i = gi.detect(t), typeof t.element == "string" ? r = t.element.replace(/^#/, "") : t.element && t.element.id && (r = t.element.id);
      } else if (t.type === "json" && t.schema)
        r = t.schema.formId || "json_form", i = (t.schema.fields || []).map((c, h) => ({
          ...c,
          rawLabel: c.label || c.name,
          type: c.type || "text",
          tagName: c.type === "select" ? "select" : "input"
        }));
      else
        throw new Error(`Unsupported source type: "${t == null ? void 0 : t.type}"`);
      if (!i || i.length === 0)
        throw new Error("NO_FIELDS_DETECTED: Target source contains no detectable input fields.");
      const s = this._prepareFields(i);
      return this.session = new Hn({
        formId: r,
        sourceType: t.type,
        language: this.languageManager.getLanguage(),
        fields: s,
        preserveOrder: !!n.preserveOrder
      }), this._hasStarted = !1, this._pendingManualTabRefresh = !1, this._setState(P.IDLE), this.session;
    } catch (s) {
      throw this._setState(P.ERROR), this.emit("error", {
        code: "INITIALIZATION_FAILED",
        message: s.message
      }), s;
    }
  }
  _prepareFields(e = []) {
    var a, s, c, h, u;
    const n = ai.classifyAll(e), t = [], i = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
    for (const l of n) {
      if ((l.inputType === "radio" || l.type === "radio" || ((a = l.element) == null ? void 0 : a.type) === "radio") && l.name) {
        if (i.has(l.name)) continue;
        i.add(l.name);
      }
      if ((l.inputType === "checkbox" || l.type === "checkbox" || ((s = l.element) == null ? void 0 : s.type) === "checkbox" || l.type === "checkbox-group") && l.name) {
        const d = e.filter(
          (f) => {
            var x;
            return (f.type === "checkbox" || ((x = f.element) == null ? void 0 : x.type) === "checkbox") && f.name === l.name;
          }
        );
        if (d.length > 1) {
          if (r.has(l.name)) continue;
          r.add(l.name), l.type = "checkbox-group", l.semanticType = E.MULTI_SELECT_TAGS, l.options = d.map((x) => {
            var p;
            const v = ((p = x.element) == null ? void 0 : p.value) || x.value || "";
            return { label: x.rawLabel || v, value: v };
          });
          const f = ((c = l.element) == null ? void 0 : c.closest('.form-group, fieldset, .form-row, .field, [role="group"]')) || ((u = (h = l.element) == null ? void 0 : h.parentElement) == null ? void 0 : u.parentElement);
          if (f) {
            const x = f.querySelector(".form-label, legend, label:not(.checkbox-card):not(.checkbox-label):not(.checkbox-item)");
            x && x.textContent && (l.rawLabel = x.textContent.trim());
          }
        }
      }
      t.push(l);
    }
    for (const l of t)
      l._initialDomValue = l.element ? l.element.value : null;
    return t;
  }
  /**
   * Starts the conversational form-filling loop.
   */
  start() {
    var e;
    if (!this.session) {
      this.emit("error", {
        code: "NOT_INITIALIZED",
        message: "FormEngine must be initialized before calling start()."
      });
      return;
    }
    if (this._pendingManualTabRefresh && ((e = this.tabManager) != null && e.hasTabs)) {
      this._pendingManualTabRefresh = !1;
      const n = this.tabManager.getActivePanel(this.config.form) || this.config.form;
      if (n)
        try {
          const t = Ze.detect(n, { onlyVisible: !0 });
          if (t.length > 0) {
            const i = this._prepareFields(t);
            this.session = new Hn({
              formId: this.session.formId,
              sourceType: this.session.sourceType,
              language: this.languageManager.getLanguage(),
              fields: i,
              preserveOrder: this.session.preserveOrder
            });
          }
        } catch {
        }
    }
    this._hasStarted = !0, this._isPaused = !1, this._setState(P.QUESTION_LOOP), this._runTurn();
  }
  /**
   * Retrieves the next pending field respecting preserveOrder.
   * @returns {object | null}
   */
  _getNextPending() {
    return this.session ? this.session.preserveOrder ? this.session.fields.find((e) => e.status !== "completed" && e.status !== "skipped") : Me.getNextPendingField(this.session.fields || []) : null;
  }
  /**
   * Executes a single turn of the dialogue cycle.
   */
  _runTurn() {
    var t, i, r, a;
    if (this._isPaused) return;
    const e = this._getNextPending();
    if (!e) {
      if (this.tabManager && this.tabManager.hasNextTab()) {
        this._transitionToNextTab();
        return;
      }
      this._enterConfirmation();
      return;
    }
    if ((!!((t = e.element) != null && t.readOnly || (i = e.element) != null && i.disabled) || e.semanticType === E.AGE && !!((r = this.session) != null && r.answers && (this.session.answers.dob || this.session.answers.date_of_birth)) || e.semanticType === E.BMI && !!((a = this.session) != null && a.answers && (this.session.answers.heightCm || this.session.answers.height))) && e.element && typeof e.element.value == "string") {
      const s = e.element.value.trim(), c = (e._initialDomValue || "").trim(), h = e.value === null || e.value === void 0 || e.value === "";
      if (s !== "" && s !== c && h && Ht.validate(s, e.validationRules || {}, e).isValid)
        return e.value = s, e.status = "completed", this.session.answers[e.name || e.id] = s, e.element.classList && e.element.classList.remove("uvf-active-field"), typeof e.element.blur == "function" && e.element.blur(), this.emit("fieldCompleted", { field: e, value: s }), this._runTurn();
    }
    this.session.setActiveField(e), this._speakFieldQuestion(e);
  }
  /**
   * Vocalizes question prompt for target field via TTS.
   * Supports multi-step date questions (Day in num -> Month in num -> Year in num).
   * @param {object} field
   */
  _speakFieldQuestion(e) {
    if (this._isPaused) return;
    if (this._clearSilenceTimer(), this._setState(P.SPEAKING), e.element && e.element.tagName === "SELECT") {
      const a = Array.from(e.element.querySelectorAll("option")).map((s) => ({
        label: (s.textContent || s.value || "").trim(),
        value: s.value
      })).filter((s) => s.value !== "");
      a.length > 0 && (e.options = a);
    }
    if (typeof document < "u")
      try {
        document.activeElement && typeof document.activeElement.blur == "function" && document.activeElement.blur(), document.querySelectorAll("input:focus, select:focus, textarea:focus").forEach((a) => {
          try {
            a.blur();
          } catch {
          }
        }), document.querySelectorAll(".uvf-active-field").forEach((a) => {
          a.classList.remove("uvf-active-field");
        });
      } catch {
      }
    if (e.element)
      try {
        const a = e.type === "radio" || e.type === "checkbox" || e.inputType === "radio" || e.inputType === "checkbox" || e.element.type === "radio" || e.element.type === "checkbox", s = a && e.element.closest(".radio-pill-group, .radio-card-grid, .radio-group, .checkbox-grid, fieldset, .form-group") || e.element;
        typeof e.element.focus == "function" && !a && e.element.focus(), s && typeof s.scrollIntoView == "function" && s.scrollIntoView({ behavior: "smooth", block: "nearest" }), s && s.classList && s.classList.add("uvf-active-field");
      } catch {
      }
    const n = this.languageManager.getLanguage(), t = e.semanticType === E.DATE_OF_BIRTH || e.inputType === "date";
    let i;
    if (t ? (e._dateState || (e._dateState = { step: "day", day: null, month: null, year: null }), i = Me.generateDateStepPrompt(
      e,
      e._dateState.step,
      n,
      e._dateState
    )) : i = Me.generate(e, n), this.emit("question", {
      field: e,
      question: i
    }), this.isRemotePaired) {
      this._clearSilenceTimer(), this._setState(P.LISTENING);
      return;
    }
    if (this.mode === "rapid") {
      this._startListening(e);
      return;
    }
    const r = i.speechLocale || Et.detectSpeechLocale(i.spokenPrompt, n);
    this.speechAdapter.speak(i.spokenPrompt, {
      lang: r,
      onEnd: () => {
        !this._isPaused && this.state === P.SPEAKING && this._startListening(e);
      },
      onError: (a) => {
        !this._isPaused && this.state === P.SPEAKING && this._startListening(e);
      }
    });
  }
  /**
   * Activates microphone via STT to capture user answer.
   * Uses continuous listening with generous paragraph pause retention
   * so brief silences never erase previously dictated text.
   * @param {object} field
   */
  _startListening(e) {
    var u, l, b, y;
    if (this._isPaused) return;
    if (this.stopSpeaking(), this._setState(P.LISTENING), this.isRemotePaired) {
      this._clearSilenceTimer();
      return;
    }
    this._clearSilenceTimer();
    const n = (((u = e == null ? void 0 : e.element) == null ? void 0 : u.tagName) || (e == null ? void 0 : e.tagName) || "").toLowerCase(), t = ((e == null ? void 0 : e.type) || (e == null ? void 0 : e.inputType) || "").toLowerCase(), i = `${(e == null ? void 0 : e.id) || ""} ${(e == null ? void 0 : e.name) || ""} ${(e == null ? void 0 : e.rawLabel) || ""} ${(e == null ? void 0 : e.placeholder) || ""}`, r = n === "textarea" || t === "textarea" || (e == null ? void 0 : e.semanticType) === E.FREEFORM_NOTES || ((b = (l = e == null ? void 0 : e.element) == null ? void 0 : l.getAttribute) == null ? void 0 : b.call(l, "contenteditable")) === "true" || n !== "input" && n !== "select" && /(?:complaint|incident|narrative|statement|remark|summary|notes|description|freeform|modus)/i.test(i), a = typeof process < "u" && ((y = process.env) == null ? void 0 : y.NODE_ENV) === "test";
    let s = typeof (e == null ? void 0 : e._turnSpokenText) == "string" ? e._turnSpokenText : "", c = null;
    const h = (d) => {
      if (this._isPaused || this.state !== P.LISTENING) return;
      c && (clearTimeout(c), c = null), this._clearSilenceTimer();
      const f = Ei(d || s).trim();
      if (f) {
        e && delete e._turnSpokenText, this.emit("transcript", {
          interim: "",
          final: f
        });
        try {
          this.speechAdapter.stop();
        } catch {
        }
        this.processTranscript(f, e);
      }
    };
    this.speechAdapter.listen({
      lang: this.languageManager.getSpeechRecognitionLocale(),
      continuous: !0,
      autoRestart: r,
      initialText: s,
      interimResults: !0,
      isLongForm: r,
      onStart: () => {
        this.stopSpeaking();
      },
      onInterimResult: (d) => {
        this._clearSilenceTimer(), s = d, e && (e._turnSpokenText = d), this.processInterim(d, e);
        const f = d.trim().split(/\s+/).length >= 4, x = r ? 8e3 : f ? 3500 : 2200;
        c && clearTimeout(c), c = setTimeout(() => {
          h(s);
        }, x);
      },
      onFinalResult: (d) => {
        if (this._clearSilenceTimer(), s = d, e && (e._turnSpokenText = d), r && !a) {
          this.processInterim(d, e), c && clearTimeout(c), c = setTimeout(() => {
            h(s);
          }, 8e3);
          return;
        }
        c && (clearTimeout(c), c = null), h(d);
      },
      onError: (d) => {
        d.code !== "NO_SPEECH_DETECTED" && this.emit("error", d);
      }
    });
  }
  /**
   * Live streams interim transcript directly into the target form input in real-time.
   * Formats on the fly with smart punctuation, smart numbers, email normalization, or digits.
   * @param {string} rawInterim
   * @param {object} [targetField]
   */
  processInterim(e, n) {
    var r, a, s;
    if (this._isPaused || this.state === P.CONFIRMING || this.state === P.COMPLETED)
      return;
    const t = n || ((r = this.session) == null ? void 0 : r.getActiveField());
    if (!t || !e) return;
    const i = Ei(e);
    if (this.emit("transcript", {
      interim: i,
      final: ""
    }), t.element && i)
      try {
        const c = t.element.tagName ? t.element.tagName.toLowerCase() : "", h = t.element.type ? t.element.type.toLowerCase() : "";
        if (c === "textarea" || c === "input" && ["text", "search", "tel", "email", "url", "date", ""].includes(h)) {
          let u = i;
          if (t.semanticType === E.EMAIL_ADDRESS || h === "email")
            u = V.normalizeEmail(i);
          else if (t.semanticType === E.PHONE_MOBILE || h === "tel")
            u = V.spokenToDigits(i).replace(/\D/g, "");
          else if (t.semanticType === E.DATE_OF_BIRTH || h === "date") {
            const l = V.normalizeDate(i);
            l && (u = l);
          } else {
            const l = c === "textarea" || h === "textarea" || (t == null ? void 0 : t.type) === "textarea" || (t == null ? void 0 : t.semanticType) === E.FREEFORM_NOTES || ((s = (a = t.element).getAttribute) == null ? void 0 : s.call(a, "contenteditable")) === "true";
            u = ge.format(i, {
              autoPunctuation: l,
              smartNumbers: !0,
              isLongForm: l,
              language: this.languageManager.getLanguage()
            });
          }
          try {
            Ae.setInputValue(t.element, u);
          } catch {
            t.element.value = u, t.element.dispatchEvent(new Event("input", { bubbles: !0 }));
          }
        }
      } catch {
      }
  }
  /**
   * Normalizes raw spoken transcript and validates against constraints.
   * Handles multi-step Date sub-dialogue (Day -> Month -> Year) and full-date shortcuts.
   * @param {string} rawTranscript
   * @param {object} [targetField]
   */
  processTranscript(e, n) {
    if (this._isPaused) return;
    if (this.state === P.CONFIRMING || this.state === P.COMPLETED) {
      kt.detectCommand(e) === oe.SUBMIT && this.confirmAndFinalize();
      return;
    }
    const t = n || this.session.getActiveField();
    if (!t) return;
    const i = kt.detectCommand(e);
    if (i) {
      this._executeVoiceCommand(i, t, e);
      return;
    }
    if (t.required === !1 && V.isSkipCommand(e, t)) {
      if (t._dateState && delete t._dateState, t.element && t.element.classList && t.element.classList.remove("uvf-active-field"), this.session.setFieldSkipped(t), this.session.nextField(), !this._getNextPending()) {
        if (this.tabManager && this.tabManager.hasNextTab()) {
          this._transitionToNextTab();
          return;
        }
        this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this.stopSpeaking(), this._enterConfirmation();
        return;
      }
      this._setState(P.QUESTION_LOOP), this._runTurn();
      return;
    }
    if ((t.semanticType === E.DATE_OF_BIRTH || t.inputType === "date") && t._dateState) {
      const s = V.normalizeDate(e);
      if (/^\d{4}-\d{2}-\d{2}$/.test(s) && Ht.validate(s, t.validationRules, t).isValid) {
        delete t._dateState, this._finalizeField(t, s);
        return;
      }
      const c = Object.keys(ri).some((d) => new RegExp(`\\b${d}\\b`, "i").test(e)), h = /\b(19\d{2}|20\d{2})\b/.test(e), u = (e.match(/\b\d+\b/g) || []).length;
      let l = null, b = null, y = null;
      if (t._dateState.step === "day" ? (l = V.extractDateComponent(e, "day"), (c || u >= 2) && (b = V.extractDateComponent(e, "month")), (h || u >= 3) && (y = V.extractDateComponent(e, "year"))) : t._dateState.step === "month" ? (b = V.extractDateComponent(e, "month"), (u >= 2 || c && u >= 1) && (l = V.extractDateComponent(e, "day")), (h || u >= 2) && (y = V.extractDateComponent(e, "year"))) : t._dateState.step === "year" && (y = V.extractDateComponent(e, "year"), c && (b = V.extractDateComponent(e, "month")), u >= 2 && (l = V.extractDateComponent(e, "day"))), l && (t._dateState.day = l), b && (t._dateState.month = b), y && (t._dateState.year = y), t._dateState.day && t._dateState.month && t._dateState.year) {
        const d = `${t._dateState.year}-${t._dateState.month}-${t._dateState.day}`;
        if (Ht.validate(d, t.validationRules, t).isValid) {
          delete t._dateState, this._finalizeField(t, d);
          return;
        }
      }
      if (t._dateState.day && t._dateState.month && !t._dateState.year) {
        t._dateState.step = "year", this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
        return;
      }
      if (t._dateState.month && t._dateState.year && !t._dateState.day) {
        t._dateState.step = "day", this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
        return;
      }
      if (t._dateState.day && t._dateState.year && !t._dateState.month) {
        t._dateState.step = "month", this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
        return;
      }
      if (!t._dateState.day) {
        t._dateState.step = "day", this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
        return;
      }
      if (!t._dateState.month) {
        t._dateState.step = "month", this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
        return;
      }
      if (!t._dateState.year) {
        t._dateState.step = "year", this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
        return;
      }
    }
    t._dateState && delete t._dateState, t._engineLang = this.languageManager.getLanguage();
    const a = V.process(
      e,
      t.semanticType,
      t
    );
    this._finalizeField(t, a);
  }
  /**
   * Finalizes field value, performs validation, updates DOM element, and advances queue.
   * @param {object} field
   * @param {any} normalizedValue
   */
  _finalizeField(e, n) {
    var i;
    e != null && e._turnSpokenText && delete e._turnSpokenText, this._clearSilenceTimer(), this._setState(P.PROCESSING);
    const t = Ht.validate(
      n,
      e.validationRules,
      e
    );
    if (t.isValid) {
      if (this._setState(P.FILLING_FIELD), e.element) {
        const h = (e.type === "radio" || e.type === "checkbox" || e.inputType === "radio" || e.inputType === "checkbox" || e.element.type === "radio" || e.element.type === "checkbox") && e.element.closest(".radio-pill-group, .radio-card-grid, .radio-group, .checkbox-grid, fieldset, .form-group") || e.element;
        h && h.classList && (h.classList.remove("uvf-active-field"), h.classList.add("uvf-field-success"), setTimeout(() => {
          var u;
          try {
            (u = h == null ? void 0 : h.classList) == null || u.remove("uvf-field-success");
          } catch {
          }
        }, 800));
        try {
          Ae.fill(e.element, n, e);
        } catch (u) {
          console.warn("FormFiller error:", u);
        }
      }
      if (this.session.setFieldValue(e, n), this.emit("fieldCompleted", {
        field: e,
        value: n
      }), this.session.nextField(), !this._getNextPending()) {
        if (this.tabManager && this.tabManager.hasNextTab()) {
          this._transitionToNextTab();
          return;
        }
        this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this.stopSpeaking(), this._enterConfirmation();
        return;
      }
      const a = () => {
        !this._isPaused && this.state !== P.CONFIRMING && this.state !== P.COMPLETED && (this._setState(P.QUESTION_LOOP), this._runTurn());
      }, s = this.mode === "rapid" ? 40 : this._turnTransitionDelayMs;
      s > 0 ? (this._clearTurnTransitionTimer(), this._turnTransitionTimer = setTimeout(a, s)) : a();
    } else {
      const r = this.languageManager.getLanguage(), a = ((i = t.errorMessage) == null ? void 0 : i[r]) || un.retry[r];
      this._speakRetry(e, a);
    }
  }
  /**
   * Speaks retry guidance and restarts turn listening.
   * @param {object} field
   * @param {string} retryMessage
   */
  _speakRetry(e, n) {
    this._clearSilenceTimer(), this._setState(P.RETRY_PROMPT), this.speechAdapter.speak(n, {
      lang: this.languageManager.getSpeechSynthesisLocale(),
      onEnd: () => {
        this._isPaused || this._speakFieldQuestion(e);
      },
      onError: () => {
        this._isPaused || this._speakFieldQuestion(e);
      }
    });
  }
  /**
   * Manual keyboard input fallback.
   * Directly validates value and synchronizes state bypassing voice.
   * @param {string} fieldId
   * @param {any} rawValue
   * @returns {{ isValid: boolean, error?: object }}
   */
  manualInputFallback(e, n) {
    if (!this.session)
      return { isValid: !1, error: { message: "Session not initialized" } };
    const t = this.session.fields.find(
      (r) => r.id === e || r.name === e
    );
    if (!t)
      return { isValid: !1, error: { message: "Field not found" } };
    t._dateState && delete t._dateState;
    const i = Ht.validate(n, t.validationRules, t);
    return i.isValid ? (t.element && (t.element.classList && t.element.classList.remove("uvf-active-field"), Ae.fill(t.element, n, t)), this.session.setFieldValue(t.id, n), this.emit("fieldCompleted", {
      field: t,
      value: n
    }), this.session.isComplete() && (this.tabManager && this.tabManager.hasNextTab() ? this._transitionToNextTab() : this._enterConfirmation()), { isValid: !0 }) : { isValid: !1, error: i };
  }
  /**
   * Automatically transitions to the next tab or wizard step when current tab is finished.
   */
  _transitionToNextTab() {
    var c, h;
    if (!this.tabManager || !this.tabManager.hasNextTab() || this._isTransitioningTab) return;
    if (this._isTransitioningTab = !0, this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this.stopSpeaking(), (c = this.speechAdapter) != null && c.stt)
      try {
        this.speechAdapter.stt.abort();
      } catch {
      }
    const e = this.tabManager.getNextTab(), n = this.tabManager.currentTabIndex + 2, t = this.tabManager.tabs.length, i = (e == null ? void 0 : e.label) || "", r = this.languageManager.getLanguage(), a = typeof ((h = un.tabTransition) == null ? void 0 : h[r]) == "function" ? un.tabTransition[r](i, n, t) : r === "hi" ? `भाग ${n}: ${i} शुरू कर रहे हैं।` : `Moving to Part ${n}: ${i}.`;
    this._setState(P.SPEAKING);
    const s = () => {
      this.tabManager.switchToNextTab(), setTimeout(() => {
        if (this._isTransitioningTab = !1, this._isPaused) return;
        const u = this.tabManager.getActivePanel(this.config.form) || this.config.form || (typeof document < "u" ? document : null);
        let l = [];
        if (u)
          try {
            l = Ze.detect(u, { onlyVisible: !0 });
          } catch (y) {
            console.warn("Tab transition field detection warning:", y);
          }
        if (l.length > 0) {
          const y = this._prepareFields(l), d = this.tabManager.currentTabIndex;
          this._isRefillSession && !this._clearedTabIndicesOnRefill.has(d) && (this._clearedTabIndicesOnRefill.add(d), y.forEach((f) => {
            var x;
            if (f.value = null, f._initialDomValue = "", f.element)
              try {
                Ae.fill(f.element, "", f), (x = f.element.classList) == null || x.remove("uvf-active-field", "uvf-field-success");
              } catch {
                try {
                  f.element.value = "";
                } catch {
                }
              }
          })), this.session.appendFields(y);
        }
        this.emit("tabChanged", {
          tab: this.tabManager.getCurrentTab(),
          tabInfo: this.tabManager.getTabInfo()
        });
        const b = this._getNextPending();
        b ? (this.session.setActiveField(b), this._setState(P.QUESTION_LOOP), this._runTurn()) : this.tabManager.hasNextTab() ? this._transitionToNextTab() : this._enterConfirmation();
      }, 350);
    };
    this.isRemotePaired ? (this.emit("tabTransition", {
      message: a,
      tabInfo: this.tabManager.getTabInfo()
    }), s()) : this.speechAdapter.speak(a, {
      lang: this.languageManager.getSpeechSynthesisLocale(),
      onEnd: s,
      onError: s
    });
  }
  /**
   * Transitions backward to the preceding tab or wizard step.
   */
  _transitionToPreviousTab() {
    if (!this.tabManager || !this.tabManager.hasPreviousTab() || this._isTransitioningTab) return;
    this._isTransitioningTab = !0, this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer();
    const e = this.tabManager.getPreviousTab(), n = this.tabManager.currentTabIndex, t = (e == null ? void 0 : e.label) || "", r = this.languageManager.getLanguage() === "hi" ? `भाग ${n}: ${t} पर वापस जा रहे हैं।` : `Going back to Part ${n}: ${t}.`, a = () => {
      this.tabManager.switchToPreviousTab(), setTimeout(() => {
        if (this._isTransitioningTab = !1, this._isPaused) return;
        this.emit("tabChanged", {
          tab: this.tabManager.getCurrentTab(),
          tabInfo: this.tabManager.getTabInfo()
        });
        const s = this.tabManager.getActivePanel(this.config.form) || this.config.form;
        let c = [];
        if (s)
          try {
            c = Ze.detect(s, { onlyVisible: !0 });
          } catch {
          }
        if (c.length > 0) {
          const h = c[0].id || c[0].name, u = this.session.fields.find(
            (l) => l.id === h || l.name === h
          );
          if (u) {
            u.status = "pending", this.session.setActiveField(u), this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(u);
            return;
          }
        }
        this._setState(P.QUESTION_LOOP), this._runTurn();
      }, 350);
    };
    this.isRemotePaired ? (this.emit("tabTransition", {
      message: r,
      tabInfo: this.tabManager.getTabInfo()
    }), a()) : this.speechAdapter.speak(r, {
      lang: this.languageManager.getSpeechSynthesisLocale(),
      onEnd: a,
      onError: a
    });
  }
  /**
   * Transitions engine into the CONFIRMING state (Review Screen).
   */
  _enterConfirmation() {
    var t;
    if (this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this.stopSpeaking(), (t = this.speechAdapter) != null && t.stt && this.speechAdapter.stt.abort(), typeof document < "u")
      try {
        document.querySelectorAll(".uvf-active-field").forEach((i) => {
          i.classList.remove("uvf-active-field");
        });
      } catch {
      }
    this._setState(P.CONFIRMING);
    const e = this.languageManager.getLanguage(), n = un.completed[e];
    this.speechAdapter.speak(n, {
      lang: this.languageManager.getSpeechSynthesisLocale()
    });
  }
  /**
   * Called when user confirms review on the Review Screen.
   * Prepares and emits the canonical output payload.
   * @returns {object} Canonical output JSON
   */
  confirmAndFinalize() {
    this._setState(P.COMPLETED);
    const e = this.session.exportJSON();
    return this.emit("complete", e), e;
  }
  /**
   * Executes recognized hands-free voice navigation and correction commands.
   * @param {string} command
   * @param {object} field
   * @param {string} rawTranscript
   */
  _executeVoiceCommand(e, n, t) {
    const i = this.languageManager.getLanguage(), r = kt.getCommandLabel(e, i);
    switch (this.emit("voiceCommand", {
      command: e,
      text: t,
      label: r,
      field: n
    }), e) {
      case oe.CLEAR: {
        this.clearCurrentField(n);
        break;
      }
      case oe.PREVIOUS: {
        this.previousField();
        break;
      }
      case oe.NEXT: {
        this.nextField();
        break;
      }
      case oe.SKIP: {
        this.skip(n);
        break;
      }
      case oe.SUBMIT: {
        this._enterConfirmation();
        break;
      }
      case oe.REPEAT: {
        this.repeatPrompt();
        break;
      }
      case oe.NEXT_TAB: {
        this.tabManager && this.tabManager.hasNextTab() && this._transitionToNextTab();
        break;
      }
      case oe.PREVIOUS_TAB: {
        this.tabManager && this.tabManager.hasPreviousTab() && this._transitionToPreviousTab();
        break;
      }
    }
  }
  /**
   * Clears active field value in DOM and session, and continues listening.
   * @param {object} [targetField]
   */
  clearCurrentField(e) {
    var t;
    const n = e || ((t = this.session) == null ? void 0 : t.getActiveField());
    if (n) {
      if (n._dateState && delete n._dateState, n._turnSpokenText && delete n._turnSpokenText, n.element)
        try {
          n.element.value = "", n.element.dispatchEvent(new Event("input", { bubbles: !0 })), n.element.dispatchEvent(new Event("change", { bubbles: !0 })), n.element.classList.add("uvf-field-cleared"), setTimeout(() => {
            var i;
            (i = n.element) != null && i.classList && n.element.classList.remove("uvf-field-cleared");
          }, 800);
        } catch {
        }
      if (this.session.setFieldValue(n.id, ""), n.status = "pending", this.emit("fieldCleared", { field: n }), this.mode === "rapid")
        this._startListening(n);
      else {
        const i = this.languageManager.getLanguage(), r = i === "hi" ? "फ़ील्ड हटा दिया गया है। कृपया दोबारा बोलें।" : i === "hinglish" ? "Field hata diya gaya hai. Kripya dobara bole." : "Field cleared. Please speak again.";
        this.speechAdapter.speak(r, {
          lang: this.languageManager.getSpeechSynthesisLocale(),
          onEnd: () => this._startListening(n),
          onError: () => this._startListening(n)
        });
      }
    }
  }
  /**
   * Resets entire session and all DOM form elements, switches back to Tab 1 if multi-tab,
   * re-binds live DOM controls, and restarts dialogue from Field 1.
   */
  restart() {
    var i;
    if (!this.session) return;
    this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this._isTransitioningTab = !1, this._isPaused = !1, this._hasStarted = !0, this._pendingManualTabRefresh = !1;
    const e = (r) => {
      var a;
      if (r.value = null, r.status = "pending", r._dateState && delete r._dateState, r._turnSpokenText && delete r._turnSpokenText, r._initialDomValue = "", r.element && (typeof document > "u" || document.contains(r.element)))
        try {
          Ae.fill(r.element, "", r), (a = r.element.classList) == null || a.remove("uvf-active-field", "uvf-field-success");
        } catch {
          try {
            r.element.value = "";
          } catch {
          }
        }
    };
    this.session.fields.forEach(e);
    const n = (r) => {
      r.forEach(e), this.session = new Hn({
        formId: this.session.formId,
        sourceType: this.session.sourceType,
        language: this.languageManager.getLanguage(),
        fields: r,
        preserveOrder: this.session.preserveOrder
      });
      const a = this.session.fields[0] || null;
      a && this.session.setActiveField(a), this._setState(P.QUESTION_LOOP), a && this._speakFieldQuestion(a);
    };
    if ((i = this.tabManager) != null && i.hasTabs) {
      this._isRefillSession = !0, this._clearedTabIndicesOnRefill = /* @__PURE__ */ new Set([0]);
      const r = this.tabManager.currentTabIndex !== 0, a = () => {
        const s = this.tabManager.getActivePanel(this.config.form) || this.config.form || (typeof document < "u" ? document : null);
        let c = null;
        if (s)
          try {
            const u = Ze.detect(s, { onlyVisible: !0 });
            u.length > 0 && (c = this._prepareFields(u));
          } catch {
          }
        const h = c && c.length > 0 ? c : this.session.fields;
        n(h), this.emit("tabChanged", {
          tab: this.tabManager.getCurrentTab(),
          tabInfo: this.tabManager.getTabInfo()
        });
      };
      if (r) {
        this.tabManager.switchToTab(0), setTimeout(a, 350);
        return;
      }
      a();
      return;
    }
    if (typeof document < "u" && this.session.fields.some((r) => r.element && !document.contains(r.element)) && this.config.form)
      try {
        const r = gi.detect({ type: "html", element: this.config.form });
        if (r.length > 0) {
          n(this._prepareFields(r));
          return;
        }
      } catch {
      }
    n(this.session.fields);
  }
  /**
   * Moves conversational pointer backward to preceding field.
   * @returns {object | null}
   */
  previousField() {
    var t;
    if (!this.session) return null;
    this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer();
    const e = this.session.getActiveField();
    e != null && e._dateState && delete e._dateState, e != null && e._turnSpokenText && delete e._turnSpokenText, (t = e == null ? void 0 : e.element) != null && t.classList && e.element.classList.remove("uvf-active-field");
    const n = this.session.previousField();
    return n ? (this.session.setActiveField(n), this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(n), n) : null;
  }
  /**
   * Advances conversational pointer forward to next field and speaks question.
   * @returns {object | null}
   */
  nextField() {
    var t;
    if (!this.session) return null;
    this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer();
    const e = this.session.getActiveField();
    e != null && e._dateState && delete e._dateState, e != null && e._turnSpokenText && delete e._turnSpokenText, (t = e == null ? void 0 : e.element) != null && t.classList && e.element.classList.remove("uvf-active-field");
    let n = null;
    return this.session.preserveOrder && this.session.currentFieldIndex < this.session.fields.length - 1 ? (this.session.currentFieldIndex++, n = this.session.fields[this.session.currentFieldIndex]) : n = this.session.nextField(), n ? (this.session.setActiveField(n), this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(n), n) : this.tabManager && this.tabManager.hasNextTab() ? (this._transitionToNextTab(), null) : (this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this._enterConfirmation(), null);
  }
  /**
   * Skips target field and proceeds to next pending field.
   * @param {object} [targetField]
   */
  skip(e) {
    var i, r;
    if (!this.session) return;
    this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer();
    const n = e || ((i = this.session) == null ? void 0 : i.getActiveField());
    if (!n) return;
    n._dateState && delete n._dateState, n._turnSpokenText && delete n._turnSpokenText, (r = n.element) != null && r.classList && n.element.classList.remove("uvf-active-field"), this.session.setFieldSkipped(n, !0);
    let t = null;
    if (this.session.preserveOrder && this.session.currentFieldIndex < this.session.fields.length - 1 ? (this.session.currentFieldIndex++, t = this.session.fields[this.session.currentFieldIndex]) : t = this.session.nextField(), !t) {
      this.stopSpeaking(), this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this._enterConfirmation();
      return;
    }
    this.session.setActiveField(t), this._setState(P.QUESTION_LOOP), this._speakFieldQuestion(t);
  }
  /**
   * Repeats spoken prompt for the active field.
   */
  repeatPrompt() {
    var n;
    const e = (n = this.session) == null ? void 0 : n.getActiveField();
    e && this._speakFieldQuestion(e);
  }
  /**
   * Pauses the dialogue engine.
   */
  pause() {
    this._isPaused = !0, this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this.speechAdapter.stop(), this._setState(P.PAUSED);
  }
  /**
   * Resumes the dialogue engine from paused state.
   */
  resume() {
    this._isPaused && (this._isPaused = !1, this._setState(P.QUESTION_LOOP), this._runTurn());
  }
  /**
   * Halts the engine and resets to IDLE.
   */
  stop() {
    this._isPaused = !0, this._clearSilenceTimer(), this._clearTurnTransitionTimer(), this.speechAdapter.stop(), this._setState(P.IDLE);
  }
  /**
   * Destroys engine instance and speech audio resources (08_SECURITY.md).
   */
  destroy() {
    var e, n;
    if (this.stop(), this._clearSilenceTimer(), this._clearTurnTransitionTimer(), (n = (e = this.tabManager) == null ? void 0 : e.destroy) == null || n.call(e), this.speechAdapter.destroy(), this._listeners.clear(), typeof document < "u")
      try {
        document.querySelectorAll(".uvf-active-field").forEach((t) => {
          t.classList.remove("uvf-active-field");
        });
      } catch {
      }
  }
}
function kn({ size: o = 22, color: e = "currentColor", className: n = "" }) {
  return /* @__PURE__ */ _(
    "svg",
    {
      width: o,
      height: o,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: e,
      strokeWidth: "2.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: n,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ g("rect", { x: "9", y: "2", width: "6", height: "11", rx: "3", fill: "currentColor", fillOpacity: "0.12" }),
        /* @__PURE__ */ g("path", { d: "M19 10v1a7 7 0 0 1-14 0v-1" }),
        /* @__PURE__ */ g("line", { x1: "12", y1: "18", x2: "12", y2: "22" }),
        /* @__PURE__ */ g("line", { x1: "8", y1: "22", x2: "16", y2: "22" })
      ]
    }
  );
}
function Ii({ size: o = 22, color: e = "#22c55e", className: n = "" }) {
  return /* @__PURE__ */ _(
    "svg",
    {
      width: o,
      height: o,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: e,
      strokeWidth: "2.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: n,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ g("rect", { x: "9", y: "2", width: "6", height: "11", rx: "3", fill: e, fillOpacity: "0.25" }),
        /* @__PURE__ */ g("path", { d: "M19 10v1a7 7 0 0 1-14 0v-1" }),
        /* @__PURE__ */ g("line", { x1: "12", y1: "18", x2: "12", y2: "22" }),
        /* @__PURE__ */ g("line", { x1: "8", y1: "22", x2: "16", y2: "22" }),
        /* @__PURE__ */ g("path", { d: "M22 9a7 7 0 0 1 0 6", strokeWidth: "2", strokeDasharray: "2 2" }),
        /* @__PURE__ */ g("path", { d: "M2 9a7 7 0 0 0 0 6", strokeWidth: "2", strokeDasharray: "2 2" })
      ]
    }
  );
}
function Ci({ size: o = 22, color: e = "#0284c7", className: n = "" }) {
  return /* @__PURE__ */ _(
    "svg",
    {
      width: o,
      height: o,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: e,
      strokeWidth: "2.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: n,
      "aria-hidden": "true",
      children: [
        /* @__PURE__ */ g("polygon", { points: "11 5 6 9 2 9 2 15 6 15 11 19 11 5", fill: "currentColor", fillOpacity: "0.15" }),
        /* @__PURE__ */ g("path", { d: "M15.54 8.46a5 5 0 0 1 0 7.07" }),
        /* @__PURE__ */ g("path", { d: "M19.07 4.93a10 10 0 0 1 0 14.14" })
      ]
    }
  );
}
function si({ size: o = 15, color: e = "currentColor", className: n = "" }) {
  return /* @__PURE__ */ _(
    "svg",
    {
      width: o,
      height: o,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: e,
      strokeWidth: "2.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: n,
      "aria-hidden": "true",
      style: { display: "inline-block", verticalAlign: "middle" },
      children: [
        /* @__PURE__ */ g("rect", { width: "14", height: "20", x: "5", y: "2", rx: "3", ry: "3" }),
        /* @__PURE__ */ g("path", { d: "M10 5h4", strokeWidth: "2" }),
        /* @__PURE__ */ g("circle", { cx: "12", cy: "18", r: "1", fill: e })
      ]
    }
  );
}
function Tn({ size: o = 15, color: e = "#16a34a", className: n = "" }) {
  return /* @__PURE__ */ _(
    "svg",
    {
      width: o,
      height: o,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: e,
      strokeWidth: "2.2",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: n,
      "aria-hidden": "true",
      style: { display: "inline-block", verticalAlign: "middle" },
      children: [
        /* @__PURE__ */ g("rect", { width: "14", height: "20", x: "4", y: "2", rx: "3", ry: "3", fill: "#22c55e", fillOpacity: "0.15" }),
        /* @__PURE__ */ g("circle", { cx: "11", cy: "18", r: "1", fill: e }),
        /* @__PURE__ */ g("path", { d: "M19 7a4 4 0 0 1 0 5", stroke: "#22c55e", strokeWidth: "2.2" }),
        /* @__PURE__ */ g("path", { d: "M22 5a7 7 0 0 1 0 9", stroke: "#22c55e", strokeWidth: "2", strokeDasharray: "2 2" })
      ]
    }
  );
}
function Na({
  state: o = "IDLE",
  disabled: e = !1,
  isRemotePaired: n = !1,
  onOpenQrModal: t,
  onClick: i,
  className: r = "",
  style: a = {}
}) {
  const s = o === "SPEAKING", c = o === "LISTENING", h = o === "ERROR" || o === "RETRY_PROMPT";
  let u = "", l = n ? "Phone microphone active — tap to open/pause" : "Start voice form";
  return e ? l = "Voice input not supported or microphone disabled" : s ? (u = "uvf-btn-speaking", l = "Universal Voice Form is speaking...") : c ? (u = "uvf-btn-listening", l = n ? "Listening on mobile phone microphone..." : "Listening to your voice...") : h && (u = "uvf-btn-error", l = "Error or retry required"), n && (u += " uvf-btn-remote-paired"), /* @__PURE__ */ _("div", { className: "uvf-btn-cluster", style: { display: "inline-flex", alignItems: "center", gap: "8px" }, children: [
    /* @__PURE__ */ _(
      "button",
      {
        type: "button",
        className: `uvf-trigger-btn ${u} ${r}`.trim(),
        onClick: i,
        disabled: e,
        title: l,
        "aria-label": l,
        style: a,
        children: [
          s ? /* @__PURE__ */ g(Ci, { size: 24, color: "#0284c7" }) : c ? n ? /* @__PURE__ */ g(Tn, { size: 24, color: "#16a34a" }) : /* @__PURE__ */ g(Ii, { size: 24, color: "#22c55e" }) : n ? /* @__PURE__ */ g(Tn, { size: 24, color: "#16a34a" }) : /* @__PURE__ */ g(kn, { size: 24, color: "currentColor" }),
          n && /* @__PURE__ */ g(
            "span",
            {
              style: {
                position: "absolute",
                top: "-3px",
                right: "-3px",
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                background: "#22c55e",
                border: "2px solid #ffffff"
              },
              title: "Mobile Mic Connected"
            }
          )
        ]
      }
    ),
    t && /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        onClick: (b) => {
          b.stopPropagation(), t();
        },
        className: `uvf-remote-mic-trigger ${n ? "paired" : ""}`,
        title: "Scan QR to use mobile phone as wireless microphone",
        "aria-label": "Use Mobile Phone as Microphone",
        children: n ? /* @__PURE__ */ _(it, { children: [
          /* @__PURE__ */ g(Tn, { size: 14, color: "#16a34a" }),
          /* @__PURE__ */ g("span", { children: "Phone Mic" })
        ] }) : /* @__PURE__ */ _(it, { children: [
          /* @__PURE__ */ g(si, { size: 14, color: "#475569" }),
          /* @__PURE__ */ g("span", { children: "Phone Mic" })
        ] })
      }
    )
  ] });
}
function Aa({ current: o = 1, total: e = 1 }) {
  const n = Math.max(1, e), t = Math.min(n, Math.max(0, o)), i = Math.round(t / n * 100);
  return /* @__PURE__ */ _("div", { className: "uvf-progress-wrapper", children: [
    /* @__PURE__ */ _("div", { className: "uvf-progress-info", children: [
      /* @__PURE__ */ _("span", { children: [
        "Field ",
        t,
        " of ",
        n
      ] }),
      /* @__PURE__ */ _("span", { children: [
        i,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "uvf-progress-bar-bg",
        role: "progressbar",
        "aria-valuenow": i,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-label": "Form completion progress",
        children: /* @__PURE__ */ g(
          "div",
          {
            className: "uvf-progress-bar-fill",
            style: { width: `${i}%` }
          }
        )
      }
    )
  ] });
}
function Ia({
  question: o = "",
  subtext: e = "",
  transcript: n = { interim: "", final: "" },
  language: t = "hinglish",
  isRequired: i = !1,
  isRemotePaired: r = !1,
  onOpenRemoteModal: a,
  onLanguageChange: s,
  onRepeat: c,
  onSkip: h,
  onManualSubmit: u,
  onClose: l
}) {
  const [b, y] = z(!1), [d, f] = z("");
  return /* @__PURE__ */ _("div", { className: "uvf-question-container", children: [
    /* @__PURE__ */ _("div", { className: "uvf-card-header", style: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
      /* @__PURE__ */ _("div", { className: "uvf-lang-toggle", role: "group", "aria-label": "Select dialogue language", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-lang-btn ${t === "en" ? "active" : ""}`,
            onClick: () => s == null ? void 0 : s("en"),
            children: "EN"
          }
        ),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-lang-btn ${t === "hi" ? "active" : ""}`,
            onClick: () => s == null ? void 0 : s("hi"),
            children: "हिंदी"
          }
        ),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-lang-btn ${t === "hinglish" ? "active" : ""}`,
            onClick: () => s == null ? void 0 : s("hinglish"),
            children: "Hinglish"
          }
        )
      ] }),
      /* @__PURE__ */ _("div", { style: { display: "flex", alignItems: "center", gap: "8px" }, children: [
        a && /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-remote-mic-trigger ${r ? "paired" : ""}`,
            onClick: a,
            title: "Scan QR to speak using your mobile phone",
            children: r ? /* @__PURE__ */ _(it, { children: [
              /* @__PURE__ */ g(Tn, { size: 14, color: "#16a34a" }),
              /* @__PURE__ */ g("span", { children: "Phone Connected" })
            ] }) : /* @__PURE__ */ _(it, { children: [
              /* @__PURE__ */ g(si, { size: 14, color: "#475569" }),
              /* @__PURE__ */ g("span", { children: "Phone Mic QR" })
            ] })
          }
        ),
        l && /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            onClick: l,
            className: "uvf-card-close-btn",
            title: "Hide card (voice filling continues in background)",
            "aria-label": "Hide card",
            style: {
              background: "transparent",
              border: "none",
              cursor: "pointer",
              fontSize: "18px",
              color: "#64748b",
              padding: "4px 8px",
              lineHeight: 1
            },
            children: "✕"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ _("div", { className: "uvf-question-body", "aria-live": "polite", "aria-atomic": "true", children: [
      /* @__PURE__ */ _("h3", { className: "uvf-question-text", children: [
        o,
        i && /* @__PURE__ */ g("span", { style: { color: "var(--uvf-danger)", marginLeft: "4px" }, children: "*" })
      ] }),
      e && /* @__PURE__ */ g("p", { className: "uvf-subtext", children: e })
    ] }),
    b ? (
      /* Manual Type Input Fallback */
      /* @__PURE__ */ _("form", { className: "uvf-manual-box", onSubmit: (v) => {
        v.preventDefault(), d.trim() && u && (u(d.trim()), f(""), y(!1));
      }, children: [
        /* @__PURE__ */ g(
          "input",
          {
            type: "text",
            className: "uvf-input",
            placeholder: "Type your answer here...",
            value: d,
            onChange: (v) => f(v.target.value),
            autoFocus: !0
          }
        ),
        /* @__PURE__ */ _("div", { style: { display: "flex", gap: "8px", justifyContent: "flex-end" }, children: [
          /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              className: "uvf-btn",
              onClick: () => y(!1),
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ g(
            "button",
            {
              type: "submit",
              className: "uvf-btn uvf-btn-primary",
              disabled: !d.trim(),
              children: "Apply Answer"
            }
          )
        ] })
      ] })
    ) : /* @__PURE__ */ g("div", { className: "uvf-transcript-box", "aria-live": "polite", children: n.final ? /* @__PURE__ */ g("span", { className: "uvf-transcript-final", children: n.final }) : n.interim ? /* @__PURE__ */ g("span", { className: "uvf-transcript-interim", children: n.interim }) : /* @__PURE__ */ g("span", { className: "uvf-transcript-placeholder", children: r ? "Listening on mobile phone... Speak into your phone." : "Listening... Speak your answer clearly." }) }),
    /* @__PURE__ */ _("div", { className: "uvf-controls", children: [
      /* @__PURE__ */ _(
        "button",
        {
          type: "button",
          className: "uvf-btn",
          onClick: c,
          title: "Repeat Question",
          "aria-label": "Repeat Question",
          style: { display: "inline-flex", alignItems: "center", gap: "6px" },
          children: [
            /* @__PURE__ */ g(Ci, { size: 14, color: "currentColor" }),
            /* @__PURE__ */ g("span", { children: "Repeat" })
          ]
        }
      ),
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          className: "uvf-btn",
          onClick: h,
          title: "Skip Question",
          "aria-label": "Skip Question",
          children: "Skip"
        }
      ),
      /* @__PURE__ */ _(
        "button",
        {
          type: "button",
          className: "uvf-btn",
          onClick: () => y(!b),
          title: "Type answer instead",
          "aria-label": "Type answer instead",
          children: [
            /* @__PURE__ */ g("span", { children: "⌨️" }),
            " ",
            b ? "Use Voice" : "Type"
          ]
        }
      )
    ] })
  ] });
}
function Ca({
  fields: o = [],
  answers: e = {},
  onConfirm: n,
  onEditField: t,
  onClearAll: i,
  onReFill: r,
  onClose: a
}) {
  const [s, c] = z(null), [h, u] = z(""), l = Y(null);
  Ee(() => {
    const f = (x) => {
      x.key === "Escape" && a && a();
    };
    return window.addEventListener("keydown", f), () => window.removeEventListener("keydown", f);
  }, [a]);
  const b = (f) => {
    c(f.id), u(e[f.name || f.id] || f.value || "");
  }, y = (f) => {
    t && t(f, h), c(null);
  }, d = () => {
    window.confirm("Are you sure you want to clear all collected answers?") && (i == null || i());
  };
  return /* @__PURE__ */ _(
    "div",
    {
      className: "uvf-review-container",
      ref: l,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "uvf-review-title",
      children: [
        /* @__PURE__ */ _("div", { className: "uvf-card-header", children: [
          /* @__PURE__ */ g("h3", { id: "uvf-review-title", style: { margin: 0, fontSize: "18px", fontWeight: 600 }, children: "Review Your Form Details" }),
          a && /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              className: "uvf-btn",
              style: { padding: "4px 8px" },
              onClick: a,
              "aria-label": "Close review screen",
              children: "✕"
            }
          )
        ] }),
        /* @__PURE__ */ g("p", { className: "uvf-subtext", style: { marginBottom: "16px" }, children: "Please check your details below. You can edit any field before submitting." }),
        /* @__PURE__ */ g("div", { className: "uvf-review-table-wrapper", children: /* @__PURE__ */ _("table", { className: "uvf-review-table", children: [
          /* @__PURE__ */ g("thead", { children: /* @__PURE__ */ _("tr", { children: [
            /* @__PURE__ */ g("th", { children: "Field Label" }),
            /* @__PURE__ */ g("th", { children: "Recorded Value" }),
            /* @__PURE__ */ g("th", { style: { width: "80px", textAlign: "center" }, children: "Action" })
          ] }) }),
          /* @__PURE__ */ g("tbody", { children: o.map((f) => {
            const x = f.name || f.id, v = e[x] !== void 0 ? e[x] : f.value || "", m = s === f.id;
            return /* @__PURE__ */ _("tr", { children: [
              /* @__PURE__ */ g("td", { style: { fontWeight: 500 }, children: f.rawLabel || f.name }),
              /* @__PURE__ */ g("td", { children: m ? /* @__PURE__ */ g(
                "input",
                {
                  type: "text",
                  className: "uvf-input",
                  style: { marginBottom: 0, padding: "4px 8px" },
                  value: h,
                  onChange: (p) => u(p.target.value),
                  autoFocus: !0
                }
              ) : /* @__PURE__ */ g("span", { style: { color: v ? "inherit" : "var(--uvf-text-muted)" }, children: v ? String(v) : "(Not provided)" }) }),
              /* @__PURE__ */ g("td", { style: { textAlign: "center" }, children: m ? /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  className: "uvf-btn uvf-btn-primary",
                  style: { padding: "4px 8px", fontSize: "12px" },
                  onClick: () => y(f.id),
                  children: "Save"
                }
              ) : /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  className: "uvf-btn",
                  style: { padding: "4px 8px", fontSize: "12px" },
                  onClick: () => b(f),
                  children: "Edit"
                }
              ) })
            ] }, f.id);
          }) })
        ] }) }),
        /* @__PURE__ */ _("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "16px", gap: "8px", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              className: "uvf-btn",
              style: { color: "var(--uvf-danger)", borderColor: "var(--uvf-danger)" },
              onClick: d,
              children: "Clear All"
            }
          ),
          /* @__PURE__ */ _("div", { style: { display: "flex", gap: "8px", alignItems: "center" }, children: [
            r && /* @__PURE__ */ _(
              "button",
              {
                type: "button",
                className: "uvf-btn",
                style: {
                  color: "#2563eb",
                  borderColor: "#2563eb",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px"
                },
                onClick: r,
                children: [
                  /* @__PURE__ */ g("span", { children: "🔄" }),
                  /* @__PURE__ */ g("span", { children: "Re-fill Form / दोबारा भरें" })
                ]
              }
            ),
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                className: "uvf-btn uvf-btn-primary",
                style: { padding: "10px 20px", fontSize: "14px", fontWeight: 600 },
                onClick: n,
                children: "Confirm & Fill Form"
              }
            )
          ] })
        ] })
      ]
    }
  );
}
var Kt = {}, La = function() {
  return typeof Promise == "function" && Promise.prototype && Promise.prototype.then;
}, Li = {}, je = {};
let oi;
const Ra = [
  0,
  // Not used
  26,
  44,
  70,
  100,
  134,
  172,
  196,
  242,
  292,
  346,
  404,
  466,
  532,
  581,
  655,
  733,
  815,
  901,
  991,
  1085,
  1156,
  1258,
  1364,
  1474,
  1588,
  1706,
  1828,
  1921,
  2051,
  2185,
  2323,
  2465,
  2611,
  2761,
  2876,
  3034,
  3196,
  3362,
  3532,
  3706
];
je.getSymbolSize = function(e) {
  if (!e) throw new Error('"version" cannot be null or undefined');
  if (e < 1 || e > 40) throw new Error('"version" should be in range from 1 to 40');
  return e * 4 + 17;
};
je.getSymbolTotalCodewords = function(e) {
  return Ra[e];
};
je.getBCHDigit = function(o) {
  let e = 0;
  for (; o !== 0; )
    e++, o >>>= 1;
  return e;
};
je.setToSJISFunction = function(e) {
  if (typeof e != "function")
    throw new Error('"toSJISFunc" is not a valid function.');
  oi = e;
};
je.isKanjiModeEnabled = function() {
  return typeof oi < "u";
};
je.toSJIS = function(e) {
  return oi(e);
};
var Nn = {};
(function(o) {
  o.L = { bit: 1 }, o.M = { bit: 0 }, o.Q = { bit: 3 }, o.H = { bit: 2 };
  function e(n) {
    if (typeof n != "string")
      throw new Error("Param is not a string");
    switch (n.toLowerCase()) {
      case "l":
      case "low":
        return o.L;
      case "m":
      case "medium":
        return o.M;
      case "q":
      case "quartile":
        return o.Q;
      case "h":
      case "high":
        return o.H;
      default:
        throw new Error("Unknown EC Level: " + n);
    }
  }
  o.isValid = function(t) {
    return t && typeof t.bit < "u" && t.bit >= 0 && t.bit < 4;
  }, o.from = function(t, i) {
    if (o.isValid(t))
      return t;
    try {
      return e(t);
    } catch {
      return i;
    }
  };
})(Nn);
function Ri() {
  this.buffer = [], this.length = 0;
}
Ri.prototype = {
  get: function(o) {
    const e = Math.floor(o / 8);
    return (this.buffer[e] >>> 7 - o % 8 & 1) === 1;
  },
  put: function(o, e) {
    for (let n = 0; n < e; n++)
      this.putBit((o >>> e - n - 1 & 1) === 1);
  },
  getLengthInBits: function() {
    return this.length;
  },
  putBit: function(o) {
    const e = Math.floor(this.length / 8);
    this.buffer.length <= e && this.buffer.push(0), o && (this.buffer[e] |= 128 >>> this.length % 8), this.length++;
  }
};
var Ma = Ri;
function Wt(o) {
  if (!o || o < 1)
    throw new Error("BitMatrix size must be defined and greater than 0");
  this.size = o, this.data = new Uint8Array(o * o), this.reservedBit = new Uint8Array(o * o);
}
Wt.prototype.set = function(o, e, n, t) {
  const i = o * this.size + e;
  this.data[i] = n, t && (this.reservedBit[i] = !0);
};
Wt.prototype.get = function(o, e) {
  return this.data[o * this.size + e];
};
Wt.prototype.xor = function(o, e, n) {
  this.data[o * this.size + e] ^= n;
};
Wt.prototype.isReserved = function(o, e) {
  return this.reservedBit[o * this.size + e];
};
var Oa = Wt, Mi = {};
(function(o) {
  const e = je.getSymbolSize;
  o.getRowColCoords = function(t) {
    if (t === 1) return [];
    const i = Math.floor(t / 7) + 2, r = e(t), a = r === 145 ? 26 : Math.ceil((r - 13) / (2 * i - 2)) * 2, s = [r - 7];
    for (let c = 1; c < i - 1; c++)
      s[c] = s[c - 1] - a;
    return s.push(6), s.reverse();
  }, o.getPositions = function(t) {
    const i = [], r = o.getRowColCoords(t), a = r.length;
    for (let s = 0; s < a; s++)
      for (let c = 0; c < a; c++)
        s === 0 && c === 0 || // top-left
        s === 0 && c === a - 1 || // bottom-left
        s === a - 1 && c === 0 || i.push([r[s], r[c]]);
    return i;
  };
})(Mi);
var Oi = {};
const Pa = je.getSymbolSize, ki = 7;
Oi.getPositions = function(e) {
  const n = Pa(e);
  return [
    // top-left
    [0, 0],
    // top-right
    [n - ki, 0],
    // bottom-left
    [0, n - ki]
  ];
};
var Pi = {};
(function(o) {
  o.Patterns = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  };
  const e = {
    N1: 3,
    N2: 3,
    N3: 40,
    N4: 10
  };
  o.isValid = function(i) {
    return i != null && i !== "" && !isNaN(i) && i >= 0 && i <= 7;
  }, o.from = function(i) {
    return o.isValid(i) ? parseInt(i, 10) : void 0;
  }, o.getPenaltyN1 = function(i) {
    const r = i.size;
    let a = 0, s = 0, c = 0, h = null, u = null;
    for (let l = 0; l < r; l++) {
      s = c = 0, h = u = null;
      for (let b = 0; b < r; b++) {
        let y = i.get(l, b);
        y === h ? s++ : (s >= 5 && (a += e.N1 + (s - 5)), h = y, s = 1), y = i.get(b, l), y === u ? c++ : (c >= 5 && (a += e.N1 + (c - 5)), u = y, c = 1);
      }
      s >= 5 && (a += e.N1 + (s - 5)), c >= 5 && (a += e.N1 + (c - 5));
    }
    return a;
  }, o.getPenaltyN2 = function(i) {
    const r = i.size;
    let a = 0;
    for (let s = 0; s < r - 1; s++)
      for (let c = 0; c < r - 1; c++) {
        const h = i.get(s, c) + i.get(s, c + 1) + i.get(s + 1, c) + i.get(s + 1, c + 1);
        (h === 4 || h === 0) && a++;
      }
    return a * e.N2;
  }, o.getPenaltyN3 = function(i) {
    const r = i.size;
    let a = 0, s = 0, c = 0;
    for (let h = 0; h < r; h++) {
      s = c = 0;
      for (let u = 0; u < r; u++)
        s = s << 1 & 2047 | i.get(h, u), u >= 10 && (s === 1488 || s === 93) && a++, c = c << 1 & 2047 | i.get(u, h), u >= 10 && (c === 1488 || c === 93) && a++;
    }
    return a * e.N3;
  }, o.getPenaltyN4 = function(i) {
    let r = 0;
    const a = i.data.length;
    for (let c = 0; c < a; c++) r += i.data[c];
    return Math.abs(Math.ceil(r * 100 / a / 5) - 10) * e.N4;
  };
  function n(t, i, r) {
    switch (t) {
      case o.Patterns.PATTERN000:
        return (i + r) % 2 === 0;
      case o.Patterns.PATTERN001:
        return i % 2 === 0;
      case o.Patterns.PATTERN010:
        return r % 3 === 0;
      case o.Patterns.PATTERN011:
        return (i + r) % 3 === 0;
      case o.Patterns.PATTERN100:
        return (Math.floor(i / 2) + Math.floor(r / 3)) % 2 === 0;
      case o.Patterns.PATTERN101:
        return i * r % 2 + i * r % 3 === 0;
      case o.Patterns.PATTERN110:
        return (i * r % 2 + i * r % 3) % 2 === 0;
      case o.Patterns.PATTERN111:
        return (i * r % 3 + (i + r) % 2) % 2 === 0;
      default:
        throw new Error("bad maskPattern:" + t);
    }
  }
  o.applyMask = function(i, r) {
    const a = r.size;
    for (let s = 0; s < a; s++)
      for (let c = 0; c < a; c++)
        r.isReserved(c, s) || r.xor(c, s, n(i, c, s));
  }, o.getBestMask = function(i, r) {
    const a = Object.keys(o.Patterns).length;
    let s = 0, c = 1 / 0;
    for (let h = 0; h < a; h++) {
      r(h), o.applyMask(h, i);
      const u = o.getPenaltyN1(i) + o.getPenaltyN2(i) + o.getPenaltyN3(i) + o.getPenaltyN4(i);
      o.applyMask(h, i), u < c && (c = u, s = h);
    }
    return s;
  };
})(Pi);
var An = {};
const mt = Nn, gn = [
  // L  M  Q  H
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  1,
  2,
  2,
  1,
  2,
  2,
  4,
  1,
  2,
  4,
  4,
  2,
  4,
  4,
  4,
  2,
  4,
  6,
  5,
  2,
  4,
  6,
  6,
  2,
  5,
  8,
  8,
  4,
  5,
  8,
  8,
  4,
  5,
  8,
  11,
  4,
  8,
  10,
  11,
  4,
  9,
  12,
  16,
  4,
  9,
  16,
  16,
  6,
  10,
  12,
  18,
  6,
  10,
  17,
  16,
  6,
  11,
  16,
  19,
  6,
  13,
  18,
  21,
  7,
  14,
  21,
  25,
  8,
  16,
  20,
  25,
  8,
  17,
  23,
  25,
  9,
  17,
  23,
  34,
  9,
  18,
  25,
  30,
  10,
  20,
  27,
  32,
  12,
  21,
  29,
  35,
  12,
  23,
  34,
  37,
  12,
  25,
  34,
  40,
  13,
  26,
  35,
  42,
  14,
  28,
  38,
  45,
  15,
  29,
  40,
  48,
  16,
  31,
  43,
  51,
  17,
  33,
  45,
  54,
  18,
  35,
  48,
  57,
  19,
  37,
  51,
  60,
  19,
  38,
  53,
  63,
  20,
  40,
  56,
  66,
  21,
  43,
  59,
  70,
  22,
  45,
  62,
  74,
  24,
  47,
  65,
  77,
  25,
  49,
  68,
  81
], bn = [
  // L  M  Q  H
  7,
  10,
  13,
  17,
  10,
  16,
  22,
  28,
  15,
  26,
  36,
  44,
  20,
  36,
  52,
  64,
  26,
  48,
  72,
  88,
  36,
  64,
  96,
  112,
  40,
  72,
  108,
  130,
  48,
  88,
  132,
  156,
  60,
  110,
  160,
  192,
  72,
  130,
  192,
  224,
  80,
  150,
  224,
  264,
  96,
  176,
  260,
  308,
  104,
  198,
  288,
  352,
  120,
  216,
  320,
  384,
  132,
  240,
  360,
  432,
  144,
  280,
  408,
  480,
  168,
  308,
  448,
  532,
  180,
  338,
  504,
  588,
  196,
  364,
  546,
  650,
  224,
  416,
  600,
  700,
  224,
  442,
  644,
  750,
  252,
  476,
  690,
  816,
  270,
  504,
  750,
  900,
  300,
  560,
  810,
  960,
  312,
  588,
  870,
  1050,
  336,
  644,
  952,
  1110,
  360,
  700,
  1020,
  1200,
  390,
  728,
  1050,
  1260,
  420,
  784,
  1140,
  1350,
  450,
  812,
  1200,
  1440,
  480,
  868,
  1290,
  1530,
  510,
  924,
  1350,
  1620,
  540,
  980,
  1440,
  1710,
  570,
  1036,
  1530,
  1800,
  570,
  1064,
  1590,
  1890,
  600,
  1120,
  1680,
  1980,
  630,
  1204,
  1770,
  2100,
  660,
  1260,
  1860,
  2220,
  720,
  1316,
  1950,
  2310,
  750,
  1372,
  2040,
  2430
];
An.getBlocksCount = function(e, n) {
  switch (n) {
    case mt.L:
      return gn[(e - 1) * 4 + 0];
    case mt.M:
      return gn[(e - 1) * 4 + 1];
    case mt.Q:
      return gn[(e - 1) * 4 + 2];
    case mt.H:
      return gn[(e - 1) * 4 + 3];
    default:
      return;
  }
};
An.getTotalCodewordsCount = function(e, n) {
  switch (n) {
    case mt.L:
      return bn[(e - 1) * 4 + 0];
    case mt.M:
      return bn[(e - 1) * 4 + 1];
    case mt.Q:
      return bn[(e - 1) * 4 + 2];
    case mt.H:
      return bn[(e - 1) * 4 + 3];
    default:
      return;
  }
};
var Fi = {}, In = {};
const qt = new Uint8Array(512), wn = new Uint8Array(256);
(function() {
  let e = 1;
  for (let n = 0; n < 255; n++)
    qt[n] = e, wn[e] = n, e <<= 1, e & 256 && (e ^= 285);
  for (let n = 255; n < 512; n++)
    qt[n] = qt[n - 255];
})();
In.log = function(e) {
  if (e < 1) throw new Error("log(" + e + ")");
  return wn[e];
};
In.exp = function(e) {
  return qt[e];
};
In.mul = function(e, n) {
  return e === 0 || n === 0 ? 0 : qt[wn[e] + wn[n]];
};
(function(o) {
  const e = In;
  o.mul = function(t, i) {
    const r = new Uint8Array(t.length + i.length - 1);
    for (let a = 0; a < t.length; a++)
      for (let s = 0; s < i.length; s++)
        r[a + s] ^= e.mul(t[a], i[s]);
    return r;
  }, o.mod = function(t, i) {
    let r = new Uint8Array(t);
    for (; r.length - i.length >= 0; ) {
      const a = r[0];
      for (let c = 0; c < i.length; c++)
        r[c] ^= e.mul(i[c], a);
      let s = 0;
      for (; s < r.length && r[s] === 0; ) s++;
      r = r.slice(s);
    }
    return r;
  }, o.generateECPolynomial = function(t) {
    let i = new Uint8Array([1]);
    for (let r = 0; r < t; r++)
      i = o.mul(i, new Uint8Array([1, e.exp(r)]));
    return i;
  };
})(Fi);
const Di = Fi;
function ci(o) {
  this.genPoly = void 0, this.degree = o, this.degree && this.initialize(this.degree);
}
ci.prototype.initialize = function(e) {
  this.degree = e, this.genPoly = Di.generateECPolynomial(this.degree);
};
ci.prototype.encode = function(e) {
  if (!this.genPoly)
    throw new Error("Encoder not initialized");
  const n = new Uint8Array(e.length + this.degree);
  n.set(e);
  const t = Di.mod(n, this.genPoly), i = this.degree - t.length;
  if (i > 0) {
    const r = new Uint8Array(this.degree);
    return r.set(t, i), r;
  }
  return t;
};
var Fa = ci, $i = {}, bt = {}, li = {};
li.isValid = function(e) {
  return !isNaN(e) && e >= 1 && e <= 40;
};
var rt = {};
const zi = "[0-9]+", Da = "[A-Z $%*+\\-./:]+";
let Yt = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
Yt = Yt.replace(/u/g, "\\u");
const $a = "(?:(?![A-Z0-9 $%*+\\-./:]|" + Yt + `)(?:.|[\r
]))+`;
rt.KANJI = new RegExp(Yt, "g");
rt.BYTE_KANJI = new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
rt.BYTE = new RegExp($a, "g");
rt.NUMERIC = new RegExp(zi, "g");
rt.ALPHANUMERIC = new RegExp(Da, "g");
const za = new RegExp("^" + Yt + "$"), Ba = new RegExp("^" + zi + "$"), ja = new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
rt.testKanji = function(e) {
  return za.test(e);
};
rt.testNumeric = function(e) {
  return Ba.test(e);
};
rt.testAlphanumeric = function(e) {
  return ja.test(e);
};
(function(o) {
  const e = li, n = rt;
  o.NUMERIC = {
    id: "Numeric",
    bit: 1,
    ccBits: [10, 12, 14]
  }, o.ALPHANUMERIC = {
    id: "Alphanumeric",
    bit: 2,
    ccBits: [9, 11, 13]
  }, o.BYTE = {
    id: "Byte",
    bit: 4,
    ccBits: [8, 16, 16]
  }, o.KANJI = {
    id: "Kanji",
    bit: 8,
    ccBits: [8, 10, 12]
  }, o.MIXED = {
    bit: -1
  }, o.getCharCountIndicator = function(r, a) {
    if (!r.ccBits) throw new Error("Invalid mode: " + r);
    if (!e.isValid(a))
      throw new Error("Invalid version: " + a);
    return a >= 1 && a < 10 ? r.ccBits[0] : a < 27 ? r.ccBits[1] : r.ccBits[2];
  }, o.getBestModeForData = function(r) {
    return n.testNumeric(r) ? o.NUMERIC : n.testAlphanumeric(r) ? o.ALPHANUMERIC : n.testKanji(r) ? o.KANJI : o.BYTE;
  }, o.toString = function(r) {
    if (r && r.id) return r.id;
    throw new Error("Invalid mode");
  }, o.isValid = function(r) {
    return r && r.bit && r.ccBits;
  };
  function t(i) {
    if (typeof i != "string")
      throw new Error("Param is not a string");
    switch (i.toLowerCase()) {
      case "numeric":
        return o.NUMERIC;
      case "alphanumeric":
        return o.ALPHANUMERIC;
      case "kanji":
        return o.KANJI;
      case "byte":
        return o.BYTE;
      default:
        throw new Error("Unknown mode: " + i);
    }
  }
  o.from = function(r, a) {
    if (o.isValid(r))
      return r;
    try {
      return t(r);
    } catch {
      return a;
    }
  };
})(bt);
(function(o) {
  const e = je, n = An, t = Nn, i = bt, r = li, a = 7973, s = e.getBCHDigit(a);
  function c(b, y, d) {
    for (let f = 1; f <= 40; f++)
      if (y <= o.getCapacity(f, d, b))
        return f;
  }
  function h(b, y) {
    return i.getCharCountIndicator(b, y) + 4;
  }
  function u(b, y) {
    let d = 0;
    return b.forEach(function(f) {
      const x = h(f.mode, y);
      d += x + f.getBitsLength();
    }), d;
  }
  function l(b, y) {
    for (let d = 1; d <= 40; d++)
      if (u(b, d) <= o.getCapacity(d, y, i.MIXED))
        return d;
  }
  o.from = function(y, d) {
    return r.isValid(y) ? parseInt(y, 10) : d;
  }, o.getCapacity = function(y, d, f) {
    if (!r.isValid(y))
      throw new Error("Invalid QR Code version");
    typeof f > "u" && (f = i.BYTE);
    const x = e.getSymbolTotalCodewords(y), v = n.getTotalCodewordsCount(y, d), m = (x - v) * 8;
    if (f === i.MIXED) return m;
    const p = m - h(f, y);
    switch (f) {
      case i.NUMERIC:
        return Math.floor(p / 10 * 3);
      case i.ALPHANUMERIC:
        return Math.floor(p / 11 * 2);
      case i.KANJI:
        return Math.floor(p / 13);
      case i.BYTE:
      default:
        return Math.floor(p / 8);
    }
  }, o.getBestVersionForData = function(y, d) {
    let f;
    const x = t.from(d, t.M);
    if (Array.isArray(y)) {
      if (y.length > 1)
        return l(y, x);
      if (y.length === 0)
        return 1;
      f = y[0];
    } else
      f = y;
    return c(f.mode, f.getLength(), x);
  }, o.getEncodedBits = function(y) {
    if (!r.isValid(y) || y < 7)
      throw new Error("Invalid QR Code version");
    let d = y << 12;
    for (; e.getBCHDigit(d) - s >= 0; )
      d ^= a << e.getBCHDigit(d) - s;
    return y << 12 | d;
  };
})($i);
var Bi = {};
const Jn = je, ji = 1335, Ua = 21522, wi = Jn.getBCHDigit(ji);
Bi.getEncodedBits = function(e, n) {
  const t = e.bit << 3 | n;
  let i = t << 10;
  for (; Jn.getBCHDigit(i) - wi >= 0; )
    i ^= ji << Jn.getBCHDigit(i) - wi;
  return (t << 10 | i) ^ Ua;
};
var Ui = {};
const Va = bt;
function Rt(o) {
  this.mode = Va.NUMERIC, this.data = o.toString();
}
Rt.getBitsLength = function(e) {
  return 10 * Math.floor(e / 3) + (e % 3 ? e % 3 * 3 + 1 : 0);
};
Rt.prototype.getLength = function() {
  return this.data.length;
};
Rt.prototype.getBitsLength = function() {
  return Rt.getBitsLength(this.data.length);
};
Rt.prototype.write = function(e) {
  let n, t, i;
  for (n = 0; n + 3 <= this.data.length; n += 3)
    t = this.data.substr(n, 3), i = parseInt(t, 10), e.put(i, 10);
  const r = this.data.length - n;
  r > 0 && (t = this.data.substr(n), i = parseInt(t, 10), e.put(i, r * 3 + 1));
};
var Ha = Rt;
const Ga = bt, Gn = [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
  " ",
  "$",
  "%",
  "*",
  "+",
  "-",
  ".",
  "/",
  ":"
];
function Mt(o) {
  this.mode = Ga.ALPHANUMERIC, this.data = o;
}
Mt.getBitsLength = function(e) {
  return 11 * Math.floor(e / 2) + 6 * (e % 2);
};
Mt.prototype.getLength = function() {
  return this.data.length;
};
Mt.prototype.getBitsLength = function() {
  return Mt.getBitsLength(this.data.length);
};
Mt.prototype.write = function(e) {
  let n;
  for (n = 0; n + 2 <= this.data.length; n += 2) {
    let t = Gn.indexOf(this.data[n]) * 45;
    t += Gn.indexOf(this.data[n + 1]), e.put(t, 11);
  }
  this.data.length % 2 && e.put(Gn.indexOf(this.data[n]), 6);
};
var qa = Mt;
const Ya = bt;
function Ot(o) {
  this.mode = Ya.BYTE, typeof o == "string" ? this.data = new TextEncoder().encode(o) : this.data = new Uint8Array(o);
}
Ot.getBitsLength = function(e) {
  return e * 8;
};
Ot.prototype.getLength = function() {
  return this.data.length;
};
Ot.prototype.getBitsLength = function() {
  return Ot.getBitsLength(this.data.length);
};
Ot.prototype.write = function(o) {
  for (let e = 0, n = this.data.length; e < n; e++)
    o.put(this.data[e], 8);
};
var Ka = Ot;
const Wa = bt, Qa = je;
function Pt(o) {
  this.mode = Wa.KANJI, this.data = o;
}
Pt.getBitsLength = function(e) {
  return e * 13;
};
Pt.prototype.getLength = function() {
  return this.data.length;
};
Pt.prototype.getBitsLength = function() {
  return Pt.getBitsLength(this.data.length);
};
Pt.prototype.write = function(o) {
  let e;
  for (e = 0; e < this.data.length; e++) {
    let n = Qa.toSJIS(this.data[e]);
    if (n >= 33088 && n <= 40956)
      n -= 33088;
    else if (n >= 57408 && n <= 60351)
      n -= 49472;
    else
      throw new Error(
        "Invalid SJIS character: " + this.data[e] + `
Make sure your charset is UTF-8`
      );
    n = (n >>> 8 & 255) * 192 + (n & 255), o.put(n, 13);
  }
};
var Za = Pt, Vi = { exports: {} };
(function(o) {
  var e = {
    single_source_shortest_paths: function(n, t, i) {
      var r = {}, a = {};
      a[t] = 0;
      var s = e.PriorityQueue.make();
      s.push(t, 0);
      for (var c, h, u, l, b, y, d, f, x; !s.empty(); ) {
        c = s.pop(), h = c.value, l = c.cost, b = n[h] || {};
        for (u in b)
          b.hasOwnProperty(u) && (y = b[u], d = l + y, f = a[u], x = typeof a[u] > "u", (x || f > d) && (a[u] = d, s.push(u, d), r[u] = h));
      }
      if (typeof i < "u" && typeof a[i] > "u") {
        var v = ["Could not find a path from ", t, " to ", i, "."].join("");
        throw new Error(v);
      }
      return r;
    },
    extract_shortest_path_from_predecessor_list: function(n, t) {
      for (var i = [], r = t; r; )
        i.push(r), n[r], r = n[r];
      return i.reverse(), i;
    },
    find_path: function(n, t, i) {
      var r = e.single_source_shortest_paths(n, t, i);
      return e.extract_shortest_path_from_predecessor_list(
        r,
        i
      );
    },
    /**
     * A very naive priority queue implementation.
     */
    PriorityQueue: {
      make: function(n) {
        var t = e.PriorityQueue, i = {}, r;
        n = n || {};
        for (r in t)
          t.hasOwnProperty(r) && (i[r] = t[r]);
        return i.queue = [], i.sorter = n.sorter || t.default_sorter, i;
      },
      default_sorter: function(n, t) {
        return n.cost - t.cost;
      },
      /**
       * Add a new item to the queue and ensure the highest priority element
       * is at the front of the queue.
       */
      push: function(n, t) {
        var i = { value: n, cost: t };
        this.queue.push(i), this.queue.sort(this.sorter);
      },
      /**
       * Return the highest priority element in the queue.
       */
      pop: function() {
        return this.queue.shift();
      },
      empty: function() {
        return this.queue.length === 0;
      }
    }
  };
  o.exports = e;
})(Vi);
var Xa = Vi.exports;
(function(o) {
  const e = bt, n = Ha, t = qa, i = Ka, r = Za, a = rt, s = je, c = Xa;
  function h(v) {
    return unescape(encodeURIComponent(v)).length;
  }
  function u(v, m, p) {
    const k = [];
    let T;
    for (; (T = v.exec(p)) !== null; )
      k.push({
        data: T[0],
        index: T.index,
        mode: m,
        length: T[0].length
      });
    return k;
  }
  function l(v) {
    const m = u(a.NUMERIC, e.NUMERIC, v), p = u(a.ALPHANUMERIC, e.ALPHANUMERIC, v);
    let k, T;
    return s.isKanjiModeEnabled() ? (k = u(a.BYTE, e.BYTE, v), T = u(a.KANJI, e.KANJI, v)) : (k = u(a.BYTE_KANJI, e.BYTE, v), T = []), m.concat(p, k, T).sort(function(D, L) {
      return D.index - L.index;
    }).map(function(D) {
      return {
        data: D.data,
        mode: D.mode,
        length: D.length
      };
    });
  }
  function b(v, m) {
    switch (m) {
      case e.NUMERIC:
        return n.getBitsLength(v);
      case e.ALPHANUMERIC:
        return t.getBitsLength(v);
      case e.KANJI:
        return r.getBitsLength(v);
      case e.BYTE:
        return i.getBitsLength(v);
    }
  }
  function y(v) {
    return v.reduce(function(m, p) {
      const k = m.length - 1 >= 0 ? m[m.length - 1] : null;
      return k && k.mode === p.mode ? (m[m.length - 1].data += p.data, m) : (m.push(p), m);
    }, []);
  }
  function d(v) {
    const m = [];
    for (let p = 0; p < v.length; p++) {
      const k = v[p];
      switch (k.mode) {
        case e.NUMERIC:
          m.push([
            k,
            { data: k.data, mode: e.ALPHANUMERIC, length: k.length },
            { data: k.data, mode: e.BYTE, length: k.length }
          ]);
          break;
        case e.ALPHANUMERIC:
          m.push([
            k,
            { data: k.data, mode: e.BYTE, length: k.length }
          ]);
          break;
        case e.KANJI:
          m.push([
            k,
            { data: k.data, mode: e.BYTE, length: h(k.data) }
          ]);
          break;
        case e.BYTE:
          m.push([
            { data: k.data, mode: e.BYTE, length: h(k.data) }
          ]);
      }
    }
    return m;
  }
  function f(v, m) {
    const p = {}, k = { start: {} };
    let T = ["start"];
    for (let I = 0; I < v.length; I++) {
      const D = v[I], L = [];
      for (let C = 0; C < D.length; C++) {
        const q = D[C], K = "" + I + C;
        L.push(K), p[K] = { node: q, lastCount: 0 }, k[K] = {};
        for (let ne = 0; ne < T.length; ne++) {
          const M = T[ne];
          p[M] && p[M].node.mode === q.mode ? (k[M][K] = b(p[M].lastCount + q.length, q.mode) - b(p[M].lastCount, q.mode), p[M].lastCount += q.length) : (p[M] && (p[M].lastCount = q.length), k[M][K] = b(q.length, q.mode) + 4 + e.getCharCountIndicator(q.mode, m));
        }
      }
      T = L;
    }
    for (let I = 0; I < T.length; I++)
      k[T[I]].end = 0;
    return { map: k, table: p };
  }
  function x(v, m) {
    let p;
    const k = e.getBestModeForData(v);
    if (p = e.from(m, k), p !== e.BYTE && p.bit < k.bit)
      throw new Error('"' + v + '" cannot be encoded with mode ' + e.toString(p) + `.
 Suggested mode is: ` + e.toString(k));
    switch (p === e.KANJI && !s.isKanjiModeEnabled() && (p = e.BYTE), p) {
      case e.NUMERIC:
        return new n(v);
      case e.ALPHANUMERIC:
        return new t(v);
      case e.KANJI:
        return new r(v);
      case e.BYTE:
        return new i(v);
    }
  }
  o.fromArray = function(m) {
    return m.reduce(function(p, k) {
      return typeof k == "string" ? p.push(x(k, null)) : k.data && p.push(x(k.data, k.mode)), p;
    }, []);
  }, o.fromString = function(m, p) {
    const k = l(m, s.isKanjiModeEnabled()), T = d(k), I = f(T, p), D = c.find_path(I.map, "start", "end"), L = [];
    for (let C = 1; C < D.length - 1; C++)
      L.push(I.table[D[C]].node);
    return o.fromArray(y(L));
  }, o.rawSplit = function(m) {
    return o.fromArray(
      l(m, s.isKanjiModeEnabled())
    );
  };
})(Ui);
const Cn = je, qn = Nn, Ja = Ma, er = Oa, tr = Mi, nr = Oi, ei = Pi, ti = An, ir = Fa, _n = $i, ar = Bi, rr = bt, Yn = Ui;
function sr(o, e) {
  const n = o.size, t = nr.getPositions(e);
  for (let i = 0; i < t.length; i++) {
    const r = t[i][0], a = t[i][1];
    for (let s = -1; s <= 7; s++)
      if (!(r + s <= -1 || n <= r + s))
        for (let c = -1; c <= 7; c++)
          a + c <= -1 || n <= a + c || (s >= 0 && s <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (s === 0 || s === 6) || s >= 2 && s <= 4 && c >= 2 && c <= 4 ? o.set(r + s, a + c, !0, !0) : o.set(r + s, a + c, !1, !0));
  }
}
function or(o) {
  const e = o.size;
  for (let n = 8; n < e - 8; n++) {
    const t = n % 2 === 0;
    o.set(n, 6, t, !0), o.set(6, n, t, !0);
  }
}
function cr(o, e) {
  const n = tr.getPositions(e);
  for (let t = 0; t < n.length; t++) {
    const i = n[t][0], r = n[t][1];
    for (let a = -2; a <= 2; a++)
      for (let s = -2; s <= 2; s++)
        a === -2 || a === 2 || s === -2 || s === 2 || a === 0 && s === 0 ? o.set(i + a, r + s, !0, !0) : o.set(i + a, r + s, !1, !0);
  }
}
function lr(o, e) {
  const n = o.size, t = _n.getEncodedBits(e);
  let i, r, a;
  for (let s = 0; s < 18; s++)
    i = Math.floor(s / 3), r = s % 3 + n - 8 - 3, a = (t >> s & 1) === 1, o.set(i, r, a, !0), o.set(r, i, a, !0);
}
function Kn(o, e, n) {
  const t = o.size, i = ar.getEncodedBits(e, n);
  let r, a;
  for (r = 0; r < 15; r++)
    a = (i >> r & 1) === 1, r < 6 ? o.set(r, 8, a, !0) : r < 8 ? o.set(r + 1, 8, a, !0) : o.set(t - 15 + r, 8, a, !0), r < 8 ? o.set(8, t - r - 1, a, !0) : r < 9 ? o.set(8, 15 - r - 1 + 1, a, !0) : o.set(8, 15 - r - 1, a, !0);
  o.set(t - 8, 8, 1, !0);
}
function ur(o, e) {
  const n = o.size;
  let t = -1, i = n - 1, r = 7, a = 0;
  for (let s = n - 1; s > 0; s -= 2)
    for (s === 6 && s--; ; ) {
      for (let c = 0; c < 2; c++)
        if (!o.isReserved(i, s - c)) {
          let h = !1;
          a < e.length && (h = (e[a] >>> r & 1) === 1), o.set(i, s - c, h), r--, r === -1 && (a++, r = 7);
        }
      if (i += t, i < 0 || n <= i) {
        i -= t, t = -t;
        break;
      }
    }
}
function hr(o, e, n) {
  const t = new Ja();
  n.forEach(function(c) {
    t.put(c.mode.bit, 4), t.put(c.getLength(), rr.getCharCountIndicator(c.mode, o)), c.write(t);
  });
  const i = Cn.getSymbolTotalCodewords(o), r = ti.getTotalCodewordsCount(o, e), a = (i - r) * 8;
  for (t.getLengthInBits() + 4 <= a && t.put(0, 4); t.getLengthInBits() % 8 !== 0; )
    t.putBit(0);
  const s = (a - t.getLengthInBits()) / 8;
  for (let c = 0; c < s; c++)
    t.put(c % 2 ? 17 : 236, 8);
  return dr(t, o, e);
}
function dr(o, e, n) {
  const t = Cn.getSymbolTotalCodewords(e), i = ti.getTotalCodewordsCount(e, n), r = t - i, a = ti.getBlocksCount(e, n), s = t % a, c = a - s, h = Math.floor(t / a), u = Math.floor(r / a), l = u + 1, b = h - u, y = new ir(b);
  let d = 0;
  const f = new Array(a), x = new Array(a);
  let v = 0;
  const m = new Uint8Array(o.buffer);
  for (let D = 0; D < a; D++) {
    const L = D < c ? u : l;
    f[D] = m.slice(d, d + L), x[D] = y.encode(f[D]), d += L, v = Math.max(v, L);
  }
  const p = new Uint8Array(t);
  let k = 0, T, I;
  for (T = 0; T < v; T++)
    for (I = 0; I < a; I++)
      T < f[I].length && (p[k++] = f[I][T]);
  for (T = 0; T < b; T++)
    for (I = 0; I < a; I++)
      p[k++] = x[I][T];
  return p;
}
function pr(o, e, n, t) {
  let i;
  if (Array.isArray(o))
    i = Yn.fromArray(o);
  else if (typeof o == "string") {
    let h = e;
    if (!h) {
      const u = Yn.rawSplit(o);
      h = _n.getBestVersionForData(u, n);
    }
    i = Yn.fromString(o, h || 40);
  } else
    throw new Error("Invalid data");
  const r = _n.getBestVersionForData(i, n);
  if (!r)
    throw new Error("The amount of data is too big to be stored in a QR Code");
  if (!e)
    e = r;
  else if (e < r)
    throw new Error(
      `
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: ` + r + `.
`
    );
  const a = hr(e, n, i), s = Cn.getSymbolSize(e), c = new er(s);
  return sr(c, e), or(c), cr(c, e), Kn(c, n, 0), e >= 7 && lr(c, e), ur(c, a), isNaN(t) && (t = ei.getBestMask(
    c,
    Kn.bind(null, c, n)
  )), ei.applyMask(t, c), Kn(c, n, t), {
    modules: c,
    version: e,
    errorCorrectionLevel: n,
    maskPattern: t,
    segments: i
  };
}
Li.create = function(e, n) {
  if (typeof e > "u" || e === "")
    throw new Error("No input text");
  let t = qn.M, i, r;
  return typeof n < "u" && (t = qn.from(n.errorCorrectionLevel, qn.M), i = _n.from(n.version), r = ei.from(n.maskPattern), n.toSJISFunc && Cn.setToSJISFunction(n.toSJISFunc)), pr(e, i, t, r);
};
var Hi = {}, ui = {};
(function(o) {
  function e(n) {
    if (typeof n == "number" && (n = n.toString()), typeof n != "string")
      throw new Error("Color should be defined as hex string");
    let t = n.slice().replace("#", "").split("");
    if (t.length < 3 || t.length === 5 || t.length > 8)
      throw new Error("Invalid hex color: " + n);
    (t.length === 3 || t.length === 4) && (t = Array.prototype.concat.apply([], t.map(function(r) {
      return [r, r];
    }))), t.length === 6 && t.push("F", "F");
    const i = parseInt(t.join(""), 16);
    return {
      r: i >> 24 & 255,
      g: i >> 16 & 255,
      b: i >> 8 & 255,
      a: i & 255,
      hex: "#" + t.slice(0, 6).join("")
    };
  }
  o.getOptions = function(t) {
    t || (t = {}), t.color || (t.color = {});
    const i = typeof t.margin > "u" || t.margin === null || t.margin < 0 ? 4 : t.margin, r = t.width && t.width >= 21 ? t.width : void 0, a = t.scale || 4;
    return {
      width: r,
      scale: r ? 4 : a,
      margin: i,
      color: {
        dark: e(t.color.dark || "#000000ff"),
        light: e(t.color.light || "#ffffffff")
      },
      type: t.type,
      rendererOpts: t.rendererOpts || {}
    };
  }, o.getScale = function(t, i) {
    return i.width && i.width >= t + i.margin * 2 ? i.width / (t + i.margin * 2) : i.scale;
  }, o.getImageWidth = function(t, i) {
    const r = o.getScale(t, i);
    return Math.floor((t + i.margin * 2) * r);
  }, o.qrToImageData = function(t, i, r) {
    const a = i.modules.size, s = i.modules.data, c = o.getScale(a, r), h = Math.floor((a + r.margin * 2) * c), u = r.margin * c, l = [r.color.light, r.color.dark];
    for (let b = 0; b < h; b++)
      for (let y = 0; y < h; y++) {
        let d = (b * h + y) * 4, f = r.color.light;
        if (b >= u && y >= u && b < h - u && y < h - u) {
          const x = Math.floor((b - u) / c), v = Math.floor((y - u) / c);
          f = l[s[x * a + v] ? 1 : 0];
        }
        t[d++] = f.r, t[d++] = f.g, t[d++] = f.b, t[d] = f.a;
      }
  };
})(ui);
(function(o) {
  const e = ui;
  function n(i, r, a) {
    i.clearRect(0, 0, r.width, r.height), r.style || (r.style = {}), r.height = a, r.width = a, r.style.height = a + "px", r.style.width = a + "px";
  }
  function t() {
    try {
      return document.createElement("canvas");
    } catch {
      throw new Error("You need to specify a canvas element");
    }
  }
  o.render = function(r, a, s) {
    let c = s, h = a;
    typeof c > "u" && (!a || !a.getContext) && (c = a, a = void 0), a || (h = t()), c = e.getOptions(c);
    const u = e.getImageWidth(r.modules.size, c), l = h.getContext("2d"), b = l.createImageData(u, u);
    return e.qrToImageData(b.data, r, c), n(l, h, u), l.putImageData(b, 0, 0), h;
  }, o.renderToDataURL = function(r, a, s) {
    let c = s;
    typeof c > "u" && (!a || !a.getContext) && (c = a, a = void 0), c || (c = {});
    const h = o.render(r, a, c), u = c.type || "image/png", l = c.rendererOpts || {};
    return h.toDataURL(u, l.quality);
  };
})(Hi);
var Gi = {};
const fr = ui;
function _i(o, e) {
  const n = o.a / 255, t = e + '="' + o.hex + '"';
  return n < 1 ? t + " " + e + '-opacity="' + n.toFixed(2).slice(1) + '"' : t;
}
function Wn(o, e, n) {
  let t = o + e;
  return typeof n < "u" && (t += " " + n), t;
}
function mr(o, e, n) {
  let t = "", i = 0, r = !1, a = 0;
  for (let s = 0; s < o.length; s++) {
    const c = Math.floor(s % e), h = Math.floor(s / e);
    !c && !r && (r = !0), o[s] ? (a++, s > 0 && c > 0 && o[s - 1] || (t += r ? Wn("M", c + n, 0.5 + h + n) : Wn("m", i, 0), i = 0, r = !1), c + 1 < e && o[s + 1] || (t += Wn("h", a), a = 0)) : i++;
  }
  return t;
}
Gi.render = function(e, n, t) {
  const i = fr.getOptions(n), r = e.modules.size, a = e.modules.data, s = r + i.margin * 2, c = i.color.light.a ? "<path " + _i(i.color.light, "fill") + ' d="M0 0h' + s + "v" + s + 'H0z"/>' : "", h = "<path " + _i(i.color.dark, "stroke") + ' d="' + mr(a, r, i.margin) + '"/>', u = 'viewBox="0 0 ' + s + " " + s + '"', b = '<svg xmlns="http://www.w3.org/2000/svg" ' + (i.width ? 'width="' + i.width + '" height="' + i.width + '" ' : "") + u + ' shape-rendering="crispEdges">' + c + h + `</svg>
`;
  return typeof t == "function" && t(null, b), b;
};
const gr = La, ni = Li, qi = Hi, br = Gi;
function hi(o, e, n, t, i) {
  const r = [].slice.call(arguments, 1), a = r.length, s = typeof r[a - 1] == "function";
  if (!s && !gr())
    throw new Error("Callback required as last argument");
  if (s) {
    if (a < 2)
      throw new Error("Too few arguments provided");
    a === 2 ? (i = n, n = e, e = t = void 0) : a === 3 && (e.getContext && typeof i > "u" ? (i = t, t = void 0) : (i = t, t = n, n = e, e = void 0));
  } else {
    if (a < 1)
      throw new Error("Too few arguments provided");
    return a === 1 ? (n = e, e = t = void 0) : a === 2 && !e.getContext && (t = n, n = e, e = void 0), new Promise(function(c, h) {
      try {
        const u = ni.create(n, t);
        c(o(u, e, t));
      } catch (u) {
        h(u);
      }
    });
  }
  try {
    const c = ni.create(n, t);
    i(null, o(c, e, t));
  } catch (c) {
    i(c);
  }
}
Kt.create = ni.create;
Kt.toCanvas = hi.bind(null, qi.render);
Kt.toDataURL = hi.bind(null, qi.renderToDataURL);
Kt.toString = hi.bind(null, function(o, e, n) {
  return br.render(o, n);
});
const Lt = class Lt {
  /**
   * Generates a collision-resistant 6-character alphanumeric pairing token.
   * @returns {string}
   */
  static generateSessionId() {
    return "uvf_" + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  /**
   * Caches the detected LAN network host (e.g. "192.168.1.100:5174")
   * @param {string} host
   */
  static setNetworkHost(e) {
    e && typeof e == "string" && (Lt._cachedNetworkHost = e);
  }
  /**
   * Constructs the mobile web URL for QR code generation.
   * Resolves local network IP address to ensure mobile device can reach desktop server.
   * @param {string} sessionId
   * @param {string} [customHost]
   * @returns {string}
   */
  static buildMobileUrl(e, n = null) {
    let t = n || Lt._cachedNetworkHost;
    if (!t && typeof window < "u") {
      const a = window.location.hostname;
      if (a !== "localhost" && a !== "127.0.0.1") {
        const s = window.location.port ? `:${window.location.port}` : "";
        return `${window.location.protocol}//${a}${s}/?mode=remote-mic&session=${encodeURIComponent(e)}`;
      }
    }
    if (t)
      return `https://${t}/?mode=remote-mic&session=${encodeURIComponent(e)}`;
    const i = typeof window < "u" && window.location.port ? window.location.port === "5173" ? "5174" : parseInt(window.location.port, 10) + 1 : "5174";
    return `https://${typeof window < "u" ? `${window.location.hostname}:${i}` : `localhost:${i}`}/?mode=remote-mic&session=${encodeURIComponent(e)}`;
  }
  constructor({ sessionId: e, role: n = "desktop", onTranscript: t, onStatusChange: i, onStateSync: r, onCommand: a } = {}) {
    this.sessionId = e || Lt.generateSessionId(), this.role = n, this.onTranscript = t, this.onStatusChange = i, this.onStateSync = r, this.onCommand = a, this.ws = null, this.bc = null, this.isConnected = !1, this.isPaired = !1, this._reconnectTimer = null, this._pollTimer = null, this._destroyed = !1, this._initBroadcastChannel(), this.connect(), this._startHttpFallback();
  }
  _startHttpFallback() {
    if (this._destroyed || this._pollTimer || typeof window > "u") return;
    const e = async () => {
      var n, t;
      if (!this._destroyed)
        try {
          const i = await fetch(`/api/remote-mic/status?sessionId=${encodeURIComponent(this.sessionId)}&role=${encodeURIComponent(this.role)}`);
          if (i.ok) {
            const r = await i.json();
            r.paired && (this.isPaired || (this.isPaired = !0, this.isConnected = !0, (n = this.onStatusChange) == null || n.call(this, { connected: !0, paired: !0 }))), r.desktopState && this.role === "mobile" && ((t = this.onStateSync) == null || t.call(this, r.desktopState));
          }
        } catch {
        }
    };
    e(), this._pollTimer = setInterval(e, 750);
  }
  _initBroadcastChannel() {
    if (typeof window < "u" && "BroadcastChannel" in window)
      try {
        this.bc = new BroadcastChannel(`uvf_channel_${this.sessionId}`), this.bc.onmessage = (e) => {
          this._handleMessage(e.data);
        };
      } catch {
      }
  }
  connect() {
    if (this._destroyed || typeof window > "u") return;
    const e = window.location.protocol === "https:" ? "wss:" : "ws:", n = window.location.host, t = `${e}//${n}/remote-mic-ws`;
    try {
      this.ws = new WebSocket(t), this.ws.onopen = () => {
        var r;
        this.isConnected = !0, this._retryCount = 0;
        const i = this.role === "desktop" ? "REGISTER_DESKTOP" : "REGISTER_MOBILE";
        this._sendRaw({
          type: i,
          sessionId: this.sessionId
        }), (r = this.onStatusChange) == null || r.call(this, { connected: !0, paired: this.isPaired });
      }, this.ws.onmessage = (i) => {
        try {
          const r = JSON.parse(i.data);
          this._handleMessage(r);
        } catch (r) {
          console.warn("Bridge parse error:", r);
        }
      }, this.ws.onclose = () => {
        var i;
        this.isConnected = !1, this.isPaired || (i = this.onStatusChange) == null || i.call(this, { connected: !1, paired: !1 }), this._scheduleReconnect();
      }, this.ws.onerror = () => {
      };
    } catch {
      this._scheduleReconnect();
    }
  }
  _scheduleReconnect() {
    if (this._destroyed) return;
    clearTimeout(this._reconnectTimer), this._retryCount = (this._retryCount || 0) + 1;
    const e = Math.min(500 * Math.pow(1.5, Math.min(this._retryCount, 6)), 5e3), n = Math.floor(Math.random() * 200), t = Math.round(e + n);
    this._reconnectTimer = setTimeout(() => {
      this.connect();
    }, t);
  }
  _sendRaw(e) {
    try {
      const n = { ...e, sessionId: this.sessionId };
      if (n.field && typeof n.field == "object") {
        const { element: i, ...r } = n.field;
        n.field = r;
      }
      const t = JSON.stringify(n);
      if (this.ws && this.ws.readyState === WebSocket.OPEN ? this.ws.send(t) : typeof window < "u" && (n.type === "TRANSCRIPT" ? fetch("/api/remote-mic/transcript", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: t
      }).catch(() => {
      }) : (n.type === "COMMAND" || n.type === "REMOTE_COMMAND") && fetch("/api/remote-mic/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: t
      }).catch(() => {
      })), this.bc)
        try {
          this.bc.postMessage(n);
        } catch {
        }
    } catch (n) {
      console.warn("RemoteMicBridge serialization error suppressed:", n.message);
    }
  }
  _handleMessage(e) {
    var n, t, i, r, a;
    if (!(!e || typeof e != "object"))
      switch (e.type) {
        case "MOBILE_CONNECTED":
        case "REGISTERED_OK":
          this.isPaired = !0, (n = this.onStatusChange) == null || n.call(this, { connected: !0, paired: !0 });
          break;
        case "MOBILE_DISCONNECTED":
          this.isPaired = !1, (t = this.onStatusChange) == null || t.call(this, { connected: !0, paired: !1 });
          break;
        case "REMOTE_TRANSCRIPT":
        case "TRANSCRIPT":
          this.role === "desktop" && ((i = this.onTranscript) == null || i.call(this, {
            interim: e.interim || "",
            final: e.final || "",
            isFinal: !!e.final
          }));
          break;
        case "DESKTOP_STATE":
        case "STATE_UPDATE":
          this.role === "mobile" && ((r = this.onStateSync) == null || r.call(this, {
            field: e.field,
            question: e.question,
            progress: e.progress,
            language: e.language,
            engineState: e.engineState,
            mode: e.mode,
            isComplete: e.isComplete
          }));
          break;
        case "REMOTE_COMMAND":
        case "COMMAND":
          this.role === "desktop" && ((a = this.onCommand) == null || a.call(this, {
            action: e.action,
            payload: e.payload
          }));
          break;
      }
  }
  /**
   * Called by Mobile device to send spoken speech transcripts to Desktop.
   * @param {string} interim
   * @param {string} final
   */
  sendTranscript(e = "", n = "") {
    this._sendRaw({
      type: "TRANSCRIPT",
      interim: e,
      final: n
    });
  }
  /**
   * Called by Desktop to synchronize current question and field state to Mobile.
   * @param {object} stateData
   */
  sendState(e = {}) {
    let n = null;
    if (e.field) {
      const { element: t, ...i } = e.field;
      n = i;
    }
    this._sendRaw({
      type: "STATE_UPDATE",
      ...e,
      field: n
    });
  }
  /**
   * Called by Mobile to trigger remote control actions (skip, repeat, pause, resume).
   * @param {string} action
   * @param {any} [payload]
   */
  sendCommand(e, n = null) {
    this._sendRaw({
      type: "COMMAND",
      action: e,
      payload: n
    });
  }
  destroy() {
    this._destroyed = !0, clearTimeout(this._reconnectTimer), this._pollTimer && (clearInterval(this._pollTimer), this._pollTimer = null), this.ws && (this.ws.close(), this.ws = null), this.bc && (this.bc.close(), this.bc = null);
  }
};
fi(Lt, "_cachedNetworkHost", null);
let gt = Lt;
function yr({
  isOpen: o,
  onClose: e,
  sessionId: n,
  isPaired: t,
  onDisconnectMobile: i,
  lastTranscript: r = ""
}) {
  const [a, s] = z(""), [c, h] = z(""), [u, l] = z(!1), [b, y] = z(!1);
  Ee(() => {
    !o || typeof window > "u" || fetch("/api/remote-mic/network-ip").then((v) => v.ok ? v.json() : null).then((v) => {
      v && v.host && (gt.setNetworkHost(v.host), h(v.host));
    }).catch(() => {
    });
  }, [o]);
  const d = gt.buildMobileUrl(n, c || null), f = u ? d.replace("https:", "http:").replace(":5174", ":5173") : d;
  Ee(() => {
    if (!o || !n) return;
    let v = !0;
    return Kt.toDataURL(f, {
      width: 320,
      margin: 2,
      color: { dark: "#0a1020", light: "#ffffff" },
      errorCorrectionLevel: "M"
    }).then((m) => {
      v && s(m);
    }).catch((m) => {
      console.error("QR code generation failed:", m);
    }), () => {
      v = !1;
    };
  }, [o, n, f]);
  const x = () => {
    typeof navigator < "u" && navigator.clipboard && navigator.clipboard.writeText(f).then(() => {
      y(!0), setTimeout(() => y(!1), 2500);
    }).catch(() => {
    });
  };
  return o ? /* @__PURE__ */ g("div", { className: "uvf-remote-modal-backdrop", role: "dialog", "aria-modal": "true", children: /* @__PURE__ */ _("div", { className: "uvf-remote-modal-card", children: [
    /* @__PURE__ */ _("div", { className: "uvf-remote-header", children: [
      /* @__PURE__ */ _("div", { className: "uvf-remote-title-group", style: { display: "flex", alignItems: "center", gap: "10px" }, children: [
        /* @__PURE__ */ g(
          "span",
          {
            className: "uvf-remote-icon",
            style: {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background: "rgba(37, 99, 235, 0.08)",
              color: "#2563eb"
            },
            children: /* @__PURE__ */ g(si, { size: 20, color: "#2563eb" })
          }
        ),
        /* @__PURE__ */ g("div", { children: /* @__PURE__ */ g("h3", { style: { margin: 0, fontSize: "18px", fontWeight: 700, color: "#0f172a" }, children: "Wireless Mic" }) })
      ] }),
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          className: "uvf-close-btn",
          onClick: e,
          "aria-label": "Close modal",
          children: "✕"
        }
      )
    ] }),
    /* @__PURE__ */ _("div", { className: `uvf-pair-status ${t ? "paired" : "waiting"}`, children: [
      /* @__PURE__ */ g("span", { className: "uvf-status-pulse" }),
      /* @__PURE__ */ g("span", { className: "uvf-status-text", children: t ? "Mobile Connected — Speak into phone" : "Scan QR code with phone camera" })
    ] }),
    /* @__PURE__ */ _("div", { className: "uvf-qr-display-box", children: [
      a ? /* @__PURE__ */ g("img", { src: a, alt: "Scan to use Mobile Mic", className: "uvf-qr-image" }) : /* @__PURE__ */ g("div", { className: "uvf-qr-loading", children: "Generating QR code..." }),
      t && /* @__PURE__ */ _("div", { className: "uvf-live-mic-banner", children: [
        /* @__PURE__ */ g("span", { className: "uvf-live-indicator", children: "LIVE" }),
        /* @__PURE__ */ g("span", { children: "Audio stream connected. Answers appear instantly on desktop!" }),
        r && /* @__PURE__ */ _("div", { className: "uvf-live-transcript-snippet", children: [
          '"',
          r,
          '"'
        ] })
      ] })
    ] }),
    !t && /* @__PURE__ */ _("div", { style: { marginTop: "12px", textAlign: "center" }, children: [
      /* @__PURE__ */ _("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "8px" }, children: [
        /* @__PURE__ */ g(
          "input",
          {
            type: "text",
            readOnly: !0,
            value: f,
            style: {
              padding: "6px 10px",
              fontSize: "11px",
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
              background: "#f8fafc",
              width: "260px",
              fontFamily: "monospace",
              color: "#334155"
            }
          }
        ),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            onClick: x,
            style: {
              padding: "6px 12px",
              fontSize: "11px",
              fontWeight: 600,
              borderRadius: "6px",
              border: "1px solid #cbd5e1",
              background: b ? "#dcfce7" : "#ffffff",
              color: b ? "#15803d" : "#2563eb",
              cursor: "pointer"
            },
            children: b ? "Copied!" : "Copy"
          }
        )
      ] }),
      /* @__PURE__ */ _("div", { style: {
        background: "#f1f5f9",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        padding: "8px 12px",
        fontSize: "11px",
        color: "#475569",
        textAlign: "left",
        lineHeight: "1.4"
      }, children: [
        /* @__PURE__ */ g("span", { style: { fontWeight: 700, color: "#1e293b" }, children: "💡 Mobile Browser Note: " }),
        "Phone par agar ",
        /* @__PURE__ */ g("strong", { children: '"Your connection is not private"' }),
        " dikhe, toh ",
        /* @__PURE__ */ g("strong", { children: "Advanced ➔ Proceed to site" }),
        " par tap karein (Local LAN SSL)."
      ] }),
      /* @__PURE__ */ g("div", { style: { marginTop: "6px" }, children: /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          onClick: () => l(!u),
          style: {
            background: "none",
            border: "none",
            color: "#64748b",
            fontSize: "11px",
            cursor: "pointer",
            textDecoration: "underline"
          },
          children: u ? "Switch back to HTTPS (Port 5174 - Recommended)" : "Port 5174 issue? Switch to HTTP (Port 5173)"
        }
      ) })
    ] }),
    /* @__PURE__ */ _("div", { className: "uvf-modal-actions", style: { marginTop: "16px" }, children: [
      t ? /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          className: "uvf-btn uvf-btn-secondary",
          onClick: i,
          children: "Disconnect & Connect Another Phone"
        }
      ) : /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          className: "uvf-btn uvf-btn-secondary",
          onClick: e,
          children: "Use PC Microphone"
        }
      ),
      /* @__PURE__ */ g(
        "button",
        {
          type: "button",
          className: "uvf-btn uvf-btn-primary",
          onClick: e,
          children: "Done"
        }
      )
    ] })
  ] }) }) : null;
}
const yn = (o, e) => {
  var t;
  if (!o || typeof o != "string") return o;
  if ((e == null ? void 0 : e.semanticType) === "GENDER" || (e == null ? void 0 : e.name) === "biologicalSex" || (e == null ? void 0 : e.id) === "biologicalSex" || ((t = e == null ? void 0 : e.options) == null ? void 0 : t.some((i) => /^(?:male|female|intersex)$/i.test(i.value || i.label)))) {
    if (/^\s*mail\s*$/i.test(o)) return "Male";
    if (/^\s*femal\s*$/i.test(o)) return "Female";
  }
  return o;
};
function vr({
  source: o,
  form: e,
  tabs: n,
  tabSelector: t,
  onTabChange: i,
  language: r = "hinglish",
  theme: a = "light",
  position: s = "bottom-right",
  autoShowQrOnMic: c = !0,
  showReviewScreen: h = !1,
  customDictionary: u,
  onFieldFilled: l,
  onComplete: b,
  onError: y,
  onLanguageChange: d
}) {
  var Xt, Jt, en, tn, nn;
  const f = Pn(() => o || (e ? typeof e == "string" || typeof e == "object" && e.nodeType ? { type: "html", element: e } : { type: "json", schema: e } : null), [o, e]), x = Pn(() => {
    var R, w, F;
    if (!o && !e) return null;
    if (o) {
      const U = typeof o.element == "string" ? o.element : ((R = o.element) == null ? void 0 : R.id) || ((w = o.element) == null ? void 0 : w.tagName) || "elem", re = ((F = o.schema) == null ? void 0 : F.formId) || "";
      return `${o.type}:${U}:${re}`;
    }
    return typeof e == "string" ? e : e.id || "form";
  }, [
    o == null ? void 0 : o.type,
    typeof (o == null ? void 0 : o.element) == "string" ? o == null ? void 0 : o.element : (Xt = o == null ? void 0 : o.element) == null ? void 0 : Xt.id,
    (Jt = o == null ? void 0 : o.schema) == null ? void 0 : Jt.formId,
    e
  ]), [v, m] = z(P.IDLE), [p, k] = z(!1), [T, I] = z(null), [D, L] = z({ interim: "", final: "" }), [C, q] = z(r === "auto" ? "hinglish" : r), K = Y(r === "auto" ? "hinglish" : r);
  K.current = C;
  const ne = Y(r), [M, pe] = z("interview"), [Q, me] = z(null), xe = Y(null), [j, O] = z({}), [B, H] = z([]), [ie, J] = z(0), [ae, Ie] = z(() => gt.generateSessionId()), [ut, $e] = z(!1), [Xe, Te] = z(!1), [Fe, Ce] = z(!1), N = Y(null), G = Y(null), W = Y("interview");
  W.current = M;
  const Z = Y(!1), Ue = Y(!1), Ye = Y({}), ue = (R) => {
    var re, he, ce, te, ve, ke, be, we, Se, He, Be, Ke;
    pe(R), W.current = R, N.current && N.current.setMode(R);
    const w = ((he = (re = N.current) == null ? void 0 : re.session) == null ? void 0 : he.getActiveField()) || ((ve = (te = (ce = N.current) == null ? void 0 : ce.session) == null ? void 0 : te.fields) == null ? void 0 : ve[0]) || null, F = (w ? Me.generate(w, C) : null) || (T == null ? void 0 : T.question);
    let U = null;
    if (w) {
      const { element: We, ...ot } = w;
      U = ot;
    }
    (Ke = G.current) == null || Ke.sendState({
      field: U,
      question: F,
      progress: {
        current: (((be = (ke = N.current) == null ? void 0 : ke.session) == null ? void 0 : be.currentFieldIndex) || 0) + 1,
        total: ((He = (Se = (we = N.current) == null ? void 0 : we.session) == null ? void 0 : Se.fields) == null ? void 0 : He.length) || B.length || 1
      },
      language: C,
      mode: R,
      engineState: ((Be = N.current) == null ? void 0 : Be.state) || "IDLE",
      isComplete: !1
    });
  }, wt = () => {
    var w, F, U;
    Te(!1), Z.current = !1, (F = (w = N.current) == null ? void 0 : w.setRemotePaired) == null || F.call(w, !1), (U = G.current) == null || U.sendCommand("disconnectMobile");
    const R = gt.generateSessionId();
    Ie(R);
  };
  Ee(() => {
    const R = new gt({
      sessionId: ae,
      role: "desktop",
      onTranscript: ({ interim: w, final: F }) => {
        var U, re, he, ce, te, ve, ke, be;
        if (!(((U = N.current) == null ? void 0 : U.state) === P.CONFIRMING || ((re = N.current) == null ? void 0 : re.state) === P.COMPLETED)) {
          if (w) {
            (he = N.current) == null || he.stopSpeaking();
            const we = (te = (ce = N.current) == null ? void 0 : ce.session) == null ? void 0 : te.getActiveField(), Se = ge.convertSpokenSlash(w);
            L({ interim: yn(Se, we), final: "" }), N.current && N.current.processInterim(Se);
          }
          if (F) {
            (ve = N.current) == null || ve.stopSpeaking();
            const we = (be = (ke = N.current) == null ? void 0 : ke.session) == null ? void 0 : be.getActiveField(), Se = ge.convertSpokenSlash(F);
            L({ interim: "", final: yn(Se, we) }), N.current && N.current.processTranscript(Se);
          }
        }
      },
      onStatusChange: ({ paired: w }) => {
        var F, U, re, he, ce, te, ve, ke, be, we, Se, He, Be, Ke;
        if (Te(w), Z.current = w, (U = (F = N.current) == null ? void 0 : F.setRemotePaired) == null || U.call(F, w), w && ($e(!1), k(!1), Ue.current = !0, (re = N.current) == null || re.stopSpeaking()), w && G.current) {
          const We = ((ce = (he = N.current) == null ? void 0 : he.session) == null ? void 0 : ce.getActiveField()) || ((ke = (ve = (te = N.current) == null ? void 0 : te.session) == null ? void 0 : ve.fields) == null ? void 0 : ke[0]) || null, ot = (We ? Me.generate(We, C) : null) || (T == null ? void 0 : T.question);
          let ht = null;
          if (We) {
            const { element: S, ...A } = We;
            ht = A;
          }
          G.current.sendState({
            field: ht,
            question: ot,
            progress: {
              current: (((we = (be = N.current) == null ? void 0 : be.session) == null ? void 0 : we.currentFieldIndex) || 0) + 1,
              total: ((Be = (He = (Se = N.current) == null ? void 0 : Se.session) == null ? void 0 : He.fields) == null ? void 0 : Be.length) || B.length || 1
            },
            language: C,
            mode: W.current,
            engineState: ((Ke = N.current) == null ? void 0 : Ke.state) || "IDLE",
            isComplete: !1
          });
        }
      },
      onCommand: ({ action: w, payload: F }) => {
        var U, re, he, ce, te, ve, ke, be, we, Se, He, Be, Ke, We, ot, ht;
        if (w === "start" && N.current && ((N.current.state === P.IDLE || N.current.state === "idle") && N.current.start(), N.current.stopSpeaking()), w === "skip" && ((re = (U = Ye.current).handleSkip) == null || re.call(U)), (w === "next" || w === "nextField") && ((ce = (he = Ye.current).handleNext) == null || ce.call(he)), (w === "previous" || w === "previousField" || w === "back") && ((ve = (te = Ye.current).handlePrevious) == null || ve.call(te)), w === "nextTab" && ((ke = N.current) == null || ke._transitionToNextTab()), w === "previousTab" && ((be = N.current) == null || be._transitionToPreviousTab()), w === "repeat" && ((Se = (we = Ye.current).handleRepeat) == null || Se.call(we)), (w === "restart" || w === "refill") && ((Be = (He = Ye.current).handleReFill) == null || Be.call(He)), (w === "clear" || w === "clearField") && ((Ke = N.current) == null || Ke.clearCurrentField()), w === "stopSpeaking" && ((We = N.current) == null || We.stopSpeaking()), w === "setMode") {
          const S = (F == null ? void 0 : F.mode) || "interview";
          pe(S), W.current = S, N.current && N.current.setMode(S);
        }
        if (w === "setLanguage" || w === "changeLanguage") {
          const S = typeof F == "string" ? F : (F == null ? void 0 : F.language) || "hi";
          (ht = (ot = Ye.current).handleLanguageChange) == null || ht.call(ot, S);
        }
      }
    });
    return G.current = R, () => {
      R.destroy();
    };
  }, [ae]), Ee(() => {
    var R, w;
    if (G.current) {
      if (v === P.CONFIRMING || v === P.COMPLETED) {
        G.current.sendState({
          field: null,
          question: null,
          progress: { current: B.length, total: B.length },
          language: C,
          mode: M,
          engineState: v,
          isComplete: !0
        });
        return;
      }
      let U = null;
      if (T != null && T.field) {
        const { element: re, ...he } = T.field;
        U = he;
      }
      G.current.sendState({
        field: U,
        question: T == null ? void 0 : T.question,
        progress: { current: ie + 1, total: B.length },
        language: C,
        mode: M,
        engineState: v,
        isComplete: !1,
        tabs: ((w = (R = N.current) == null ? void 0 : R.tabManager) == null ? void 0 : w.getTabInfo()) || null
      });
    }
  }, [T, ie, B.length, C, M, v, Xe]);
  const Je = Pn(() => a === "dark" || a === "auto" && typeof window < "u" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "uvf-theme-dark" : "uvf-theme-light", [a]), Ft = `uvf-pos-${s}`;
  Ee(() => {
    if (!f) return;
    const R = new Ai({
      form: (f == null ? void 0 : f.element) || e,
      container: (f == null ? void 0 : f.element) || e,
      tabs: n,
      tabSelector: t,
      onTabChange: i,
      language: C,
      mode: W.current,
      isRemotePaired: Z.current
    });
    N.current = R, R.on("tabChanged", ({ tab: w, tabInfo: F }) => {
      var U, re, he, ce, te;
      (U = R.session) != null && U.fields && H([...R.session.fields]), (te = G.current) == null || te.sendState({
        tabs: F,
        field: null,
        question: null,
        progress: {
          current: (((re = R.session) == null ? void 0 : re.currentFieldIndex) || 0) + 1,
          total: ((ce = (he = R.session) == null ? void 0 : he.fields) == null ? void 0 : ce.length) || 1
        },
        language: K.current,
        engineState: "SPEAKING",
        isComplete: !1
      });
    }), R.on("stateChange", (w) => {
      m(w), w === P.CONFIRMING ? (I(null), h ? k(!0) : (k(!1), setTimeout(() => {
        var F;
        N.current && ((F = N.current.session) != null && F.fields && N.current.session.fields.forEach((U) => {
          U.element && U.element.classList.remove("uvf-active-field");
        }), N.current.confirmAndFinalize());
      }, 0))) : w === P.COMPLETED ? (I(null), k(!1)) : (w === P.SPEAKING || w === P.LISTENING) && !Z.current && !Ue.current && k(!0);
    }), R.on("question", ({ field: w, question: F }) => {
      var re, he, ce, te;
      I({ field: w, question: F }), L({ interim: "", final: "" }), R.session && J(R.session.currentFieldIndex), Z.current && R.stopSpeaking();
      let U = null;
      if (w) {
        const { element: ve, ...ke } = w;
        U = ke;
      }
      (te = G.current) == null || te.sendState({
        field: U,
        question: F,
        progress: {
          current: (((re = R.session) == null ? void 0 : re.currentFieldIndex) || 0) + 1,
          total: ((ce = (he = R.session) == null ? void 0 : he.fields) == null ? void 0 : ce.length) || 1
        },
        language: K.current,
        engineState: "LISTENING",
        isComplete: !1
      });
    }), R.on("transcript", (w) => {
      var U;
      const F = (U = R.session) == null ? void 0 : U.getActiveField();
      L({
        interim: w.interim ? yn(w.interim, F) : "",
        final: w.final ? yn(w.final, F) : ""
      });
    }), R.on("voiceCommand", ({ command: w, text: F, label: U }) => {
      me({ command: w, text: F, label: U }), xe.current && clearTimeout(xe.current), xe.current = setTimeout(() => {
        me(null);
      }, 2500);
    }), R.on("fieldCleared", ({ field: w }) => {
      O((F) => {
        const U = { ...F };
        return delete U[w.name || w.id], U;
      }), L({ interim: "", final: "" });
    }), R.on("fieldCompleted", ({ field: w, value: F }) => {
      O((U) => ({
        ...U,
        [w.name || w.id]: F
      })), l == null || l(w.id, F), w.name && w.name !== w.id && (l == null || l(w.name, F));
    }), R.on("error", (w) => {
      y == null || y(w);
    }), R.on("complete", (w) => {
      b == null || b(w), k(!1);
    });
    try {
      const w = R.initialize(f, {
        language: C,
        preserveOrder: !0
      });
      if (H(w.fields), w.fields && w.fields.length > 0) {
        const F = w.fields[0], U = Me.generate(F, C);
        I({ field: F, question: U });
      }
    } catch (w) {
      y == null || y({ code: "INITIALIZATION_FAILED", message: w.message });
    }
    return () => {
      R.destroy();
    };
  }, [x]);
  const Ne = (R) => {
    var w, F, U, re, he, ce, te, ve, ke;
    if (q(R), K.current = R, N.current) {
      N.current.languageManager.setLanguage(R);
      const be = ((w = N.current.session) == null ? void 0 : w.getActiveField()) || ((U = (F = N.current.session) == null ? void 0 : F.fields) == null ? void 0 : U[0]) || null;
      if (be) {
        const we = Me.generate(be, R);
        I({ field: be, question: we });
        let Se = null;
        if (be) {
          const { element: He, ...Be } = be;
          Se = Be;
        }
        (te = G.current) == null || te.sendState({
          field: Se,
          question: we,
          progress: {
            current: (((re = N.current.session) == null ? void 0 : re.currentFieldIndex) || 0) + 1,
            total: ((ce = (he = N.current.session) == null ? void 0 : he.fields) == null ? void 0 : ce.length) || B.length || 1
          },
          language: R,
          engineState: v
        });
      } else
        (ve = G.current) == null || ve.sendState({
          field: null,
          question: null,
          progress: { current: 1, total: B.length || 1 },
          language: R,
          engineState: v
        });
    } else
      (ke = G.current) == null || ke.sendState({
        field: null,
        question: null,
        progress: { current: 1, total: B.length || 1 },
        language: R,
        engineState: "IDLE"
      });
    d == null || d(R);
  };
  Ee(() => {
    if (r !== ne.current) {
      ne.current = r;
      const R = r === "auto" ? "hinglish" : r;
      R && R !== K.current && Ne(R);
    }
  }, [r]);
  const Qt = () => {
    N.current && (N.current.stopSpeaking(), p ? (v === P.CONFIRMING || (Ue.current = !0), k(!1)) : (Ue.current = !1, k(!0), c && !Xe && !Fe && ($e(!0), Ce(!0)), v === P.IDLE ? N.current.start() : v === P.PAUSED && N.current.resume()));
  }, Dt = () => {
    N.current && (T != null && T.field) && N.current._speakFieldQuestion(T.field);
  }, yt = () => {
    N.current && N.current.skip();
  }, ze = () => {
    N.current && N.current.nextField();
  }, Ln = () => {
    N.current && N.current.previousField();
  }, Rn = (R) => {
    N.current && (T != null && T.field) && (N.current.manualInputFallback(T.field.id, R), N.current.session.nextField(), N.current._runTurn());
  }, $t = () => {
    var R;
    N.current && ((R = N.current.session) != null && R.fields && N.current.session.fields.forEach((w) => {
      const F = j[w.name || w.id] || w.value;
      F != null && w.element && (Ae.fill(w.element, F, w), l == null || l(w.id, F), w.name && w.name !== w.id && (l == null || l(w.name, F)));
    }), N.current.confirmAndFinalize());
  }, Ve = (R, w) => {
    N.current && (N.current.manualInputFallback(R, w), O({ ...N.current.session.answers }));
  }, st = () => {
    var R;
    (R = N.current) != null && R.session && (N.current.session.fields.forEach((w) => {
      w.value = null, w.status = "pending", w.element && (w.element.value = "", w.element.dispatchEvent(new Event("input", { bubbles: !0 })), w.element.dispatchEvent(new Event("change", { bubbles: !0 })));
    }), N.current.session.answers = {}, N.current.session.currentFieldIndex = 0, O({}), J(0), L({ interim: "", final: "" }), N.current.start());
  }, Zt = () => {
    var R, w, F, U, re, he;
    if (N.current) {
      O({}), J(0), L({ interim: "", final: "" }), Z.current ? (Ue.current = !0, k(!1)) : (Ue.current = !1, k(!0)), N.current.restart();
      const ce = (R = N.current.session) == null ? void 0 : R.getActiveField();
      if (ce && (!((w = N.current.tabManager) != null && w.hasTabs) || N.current.tabManager.currentTabIndex === 0)) {
        const te = Me.generate(ce, C);
        I({ field: ce, question: te });
        let ve = null;
        if (ce) {
          const { element: ke, ...be } = ce;
          ve = be;
        }
        (he = G.current) == null || he.sendState({
          field: ve,
          question: te,
          progress: { current: 1, total: ((U = (F = N.current.session) == null ? void 0 : F.fields) == null ? void 0 : U.length) || B.length || 1 },
          language: C,
          engineState: "LISTENING",
          isComplete: !1,
          tabs: ((re = N.current.tabManager) == null ? void 0 : re.getTabInfo()) || null
        });
      }
    }
  };
  Ee(() => {
    Ye.current = {
      handleSkip: yt,
      handleNext: ze,
      handlePrevious: Ln,
      handleRepeat: Dt,
      handleLanguageChange: Ne,
      handleReFill: Zt
    };
  });
  const zt = v === P.CONFIRMING;
  return /* @__PURE__ */ _("div", { className: `uvf-container ${Ft} ${Je}`, children: [
    /* @__PURE__ */ g(
      Na,
      {
        state: v,
        isRemotePaired: Xe,
        onOpenQrModal: () => $e(!0),
        onClick: Qt
      }
    ),
    /* @__PURE__ */ g(
      yr,
      {
        isOpen: ut,
        onClose: () => $e(!1),
        sessionId: ae,
        isPaired: Xe,
        onDisconnectMobile: wt,
        lastTranscript: D.final || D.interim
      }
    ),
    p && /* @__PURE__ */ g("div", { className: "uvf-modal-overlay", role: "presentation", children: /* @__PURE__ */ g("div", { className: "uvf-card", children: zt && h ? /* @__PURE__ */ g(
      Ca,
      {
        fields: B,
        answers: j,
        onConfirm: $t,
        onEditField: Ve,
        onClearAll: st,
        onReFill: Zt,
        onClose: () => k(!1)
      }
    ) : zt ? null : /* @__PURE__ */ _(it, { children: [
      /* @__PURE__ */ _("div", { className: "uvf-mode-switcher", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-mode-pill ${M === "interview" ? "active" : ""}`,
            onClick: () => ue("interview"),
            title: "Option 1: सवाल बोलकर पूछेगा (Conversational Interview Mode)",
            children: /* @__PURE__ */ g("span", { children: "💬 Option 1: बातचीत" })
          }
        ),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-mode-pill ${M === "rapid" ? "active" : ""}`,
            onClick: () => ue("rapid"),
            title: "Option 2: बिना सवाल, सक्रिय फ़ील्ड हाइलाइट होकर सीधे डिक्टेशन (Rapid Dictation Mode)",
            children: /* @__PURE__ */ g("span", { children: "⚡ Option 2: तेज़ डिक्टेशन" })
          }
        )
      ] }),
      M === "rapid" && /* @__PURE__ */ _("div", { className: "uvf-rapid-banner", children: [
        /* @__PURE__ */ g("span", { style: { fontSize: "15px" }, children: "⚡" }),
        /* @__PURE__ */ g("span", { children: "द्रुत डिक्टेशन मोड: फ़ॉर्म पर सक्रिय फ़ील्ड हाइलाइट है — बिना सवाल सीधे बोलिए!" })
      ] }),
      /* @__PURE__ */ g(
        Aa,
        {
          current: ie + 1,
          total: B.length
        }
      ),
      /* @__PURE__ */ g(
        Ia,
        {
          question: ((en = T == null ? void 0 : T.question) == null ? void 0 : en.displayPrompt) || "Analyzing form fields...",
          subtext: ((tn = T == null ? void 0 : T.question) == null ? void 0 : tn.subtext) || "",
          transcript: D,
          language: C,
          isRequired: !!((nn = T == null ? void 0 : T.field) != null && nn.required),
          isRemotePaired: Xe,
          onOpenRemoteModal: () => $e(!0),
          onLanguageChange: Ne,
          onRepeat: Dt,
          onSkip: yt,
          onManualSubmit: Rn,
          onClose: () => {
            Ue.current = !0, k(!1);
          }
        }
      )
    ] }) }) }),
    Q && /* @__PURE__ */ _("div", { className: "uvf-voice-command-toast", children: [
      /* @__PURE__ */ g("span", { children: "⚡" }),
      /* @__PURE__ */ g("span", { children: Q.label })
    ] })
  ] });
}
function xr({
  target: o,
  targetInput: e,
  // alias for target
  language: n = "hinglish",
  semanticType: t = "",
  autoPunctuation: i = !0,
  smartNumbers: r = !0,
  title: a = "Click to dictate into this field",
  onTranscript: s,
  className: c = "",
  style: h = {}
}) {
  const [u, l] = z(!1), [b, y] = z(!1), d = Y(null), f = Y(""), x = Y(null), v = e || o;
  Ee(() => {
    y(at.isSupported());
  }, []);
  const m = _e(() => !v && typeof document < "u" ? null : typeof v == "string" ? document.querySelector(v) : v && v.current ? v.current : v && v.nodeType ? v : null, [v]), p = _e(() => En[n] ? En[n].recognition : n.includes("-") ? n : "en-IN", [n]), k = _e(() => {
    if (l(!1), d.current && d.current.stop(), x.current)
      try {
        x.current.classList.remove("uvf-active-field");
      } catch {
      }
  }, []), T = _e((L) => {
    if (!L) return "";
    const C = L.trim();
    return t === E.EMAIL_ADDRESS ? V.normalizeEmail(C) : t === E.PHONE_MOBILE ? V.spokenToDigits(C).replace(/\D/g, "") : t === E.DATE_OF_BIRTH ? V.normalizeDate(C) || C : ge.format(C, {
      autoPunctuation: i,
      smartNumbers: r
    });
  }, [t, i, r]), I = _e(() => {
    if (!at.isSupported()) return;
    const L = m();
    if (!L) return;
    x.current = L, f.current = L.value ? String(L.value).trim() : "", d.current || (d.current = new at()), l(!0);
    try {
      L.focus(), L.classList.add("uvf-active-field");
    } catch {
    }
    const C = p();
    d.current.start({
      lang: C,
      continuous: !0,
      interimResults: !0,
      autoRestart: !0,
      onStart: () => {
        l(!0);
      },
      onInterimResult: (q) => {
        const K = T(q), ne = f.current, M = ne ? `${ne} ${K}` : K;
        Ae.fill(L, M), s == null || s(M, !1);
      },
      onFinalResult: (q) => {
        const K = T(q), ne = f.current, M = ne ? `${ne} ${K}` : K;
        Ae.fill(L, M), s == null || s(M, !0);
      },
      onError: () => {
        k();
      },
      onEnd: () => {
        if (l(!1), L)
          try {
            L.classList.remove("uvf-active-field");
          } catch {
          }
      }
    });
  }, [m, p, T, s, k]), D = _e((L) => {
    L.preventDefault(), L.stopPropagation(), u ? k() : I();
  }, [u, I, k]);
  return Ee(() => () => {
    if (d.current && d.current.abort(), x.current)
      try {
        x.current.classList.remove("uvf-active-field");
      } catch {
      }
  }, []), b ? /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      onClick: D,
      className: `uvf-inline-mic-btn ${u ? "listening" : ""} ${c}`,
      title: u ? "Stop recording" : a,
      "aria-label": u ? "Stop recording voice input" : a,
      style: h,
      children: u ? /* @__PURE__ */ g(Ii, { size: 16, color: "#ef4444" }) : /* @__PURE__ */ g(kn, { size: 16, color: "currentColor" })
    }
  ) : null;
}
function Ir({
  id: o,
  name: e,
  label: n,
  type: t = "text",
  value: i,
  defaultValue: r,
  onChange: a,
  placeholder: s,
  required: c = !1,
  rows: h = 3,
  language: u = "hinglish",
  semanticType: l = "",
  autoPunctuation: b = !0,
  smartNumbers: y = !0,
  className: d = "",
  style: f = {}
}) {
  const x = Y(null), v = t === "textarea";
  return /* @__PURE__ */ _("div", { className: `uvf-form-field-group ${d}`, style: { marginBottom: "14px", ...f }, children: [
    n && /* @__PURE__ */ _(
      "label",
      {
        htmlFor: o || e,
        style: { display: "block", fontSize: "13px", fontWeight: 600, marginBottom: "4px", color: "#1e293b" },
        children: [
          n,
          " ",
          c && /* @__PURE__ */ g("span", { style: { color: "#ef4444" }, children: "*" })
        ]
      }
    ),
    /* @__PURE__ */ _("div", { style: { display: "flex", alignItems: v ? "flex-start" : "center", position: "relative" }, children: [
      v ? /* @__PURE__ */ g(
        "textarea",
        {
          ref: x,
          id: o || e,
          name: e || o,
          rows: h,
          value: i,
          defaultValue: r,
          onChange: a,
          placeholder: s,
          required: c,
          style: {
            flex: 1,
            width: "100%",
            padding: "8px 10px",
            borderRadius: "6px",
            border: "1px solid #cbd5e1",
            fontFamily: "inherit",
            fontSize: "14px",
            boxSizing: "border-box"
          }
        }
      ) : /* @__PURE__ */ g(
        "input",
        {
          ref: x,
          id: o || e,
          name: e || o,
          type: t,
          value: i,
          defaultValue: r,
          onChange: a,
          placeholder: s,
          required: c,
          style: {
            flex: 1,
            width: "100%",
            padding: "8px 10px",
            borderRadius: "6px",
            border: "1px solid #cbd5e1",
            fontSize: "14px",
            boxSizing: "border-box"
          }
        }
      ),
      /* @__PURE__ */ g(
        xr,
        {
          target: x,
          language: u,
          semanticType: l,
          autoPunctuation: b,
          smartNumbers: y
        }
      )
    ] })
  ] });
}
const vn = (o, e) => {
  var t;
  if (!o || typeof o != "string") return o;
  if ((e == null ? void 0 : e.semanticType) === "GENDER" || (e == null ? void 0 : e.name) === "biologicalSex" || (e == null ? void 0 : e.id) === "biologicalSex" || ((t = e == null ? void 0 : e.options) == null ? void 0 : t.some((i) => /^(?:male|female|intersex)$/i.test(i.value || i.label))) || /^(?:mail|male|femal|female|intersex|other|पुरुष|महिला|मेल|फीमेल)$/i.test(o.trim())) {
    if (/^\s*(?:mail|male|मेल|पुरुष)\s*$/i.test(o)) return "Male";
    if (/^\s*(?:femal|female|फीमेल|महिला)\s*$/i.test(o)) return "Female";
    if (/^\s*(?:intersex|इंटरसेक्स)\s*$/i.test(o)) return "Intersex";
    if (/^\s*(?:other|अन्य)\s*$/i.test(o)) return "Other";
  }
  return o;
}, Qn = (o) => {
  var i;
  if (!o) return !1;
  const e = (o.tagName || ((i = o.element) == null ? void 0 : i.tagName) || "").toLowerCase(), n = (o.type || o.inputType || "").toLowerCase();
  if (e === "textarea" || n === "textarea" || o.semanticType === "FREEFORM_NOTES" || o.isContentEditable)
    return !0;
  if (e === "input" || e === "select")
    return !1;
  const t = `${o.id || ""} ${o.name || ""} ${o.label || ""} ${o.rawLabel || ""} ${o.placeholder || ""}`;
  return /(?:complaint|incident|narrative|statement|remark|summary|notes|description|freeform|modus)/i.test(t);
};
function Cr({ sessionId: o }) {
  var He, Be, Ke, We, ot, ht;
  const e = typeof window < "u" ? new URLSearchParams(window.location.search) : null, n = e ? e.get("session") || e.get("sessionId") : null, t = e ? e.get("lang") : null, i = o && o !== "auto" ? o : n || "", [r, a] = z(i), [s, c] = z(!1), [h, u] = z(!1), [l, b] = z("interview"), [y, d] = z(!1), [f, x] = z(!1), [v, m] = z({ interim: "", final: "" }), [p, k] = z(null), [T, I] = z(t || "en"), [D, L] = z(null), [C, q] = z(!1), [K, ne] = z(!1), [M, pe] = z(null), [Q, me] = z(!1), [xe, j] = z(""), O = Y(null), B = Y(null), H = Y(null), ie = Y(!1), J = Y("interview"), ae = Y(""), Ie = Y(""), ut = Y(""), $e = Y(null), Xe = Y(!1), Te = Y(!1), Fe = Y(!1), Ce = Y(T), N = Y(!1), G = Y(null), W = Y(null), Z = Y(null), Ue = Y(null), Ye = Y(null), ue = Y(""), wt = Y(null), Je = Y(null), Ft = Y(v), Ne = Y("");
  Je.current = p, Ft.current = v;
  const Qt = (S) => {
    var $;
    const A = S == null ? void 0 : S.field;
    return A ? `${(($ = S == null ? void 0 : S.progress) == null ? void 0 : $.current) ?? ""}_${A.id || A.name || A.label || A.rawLabel || ""}` : "";
  }, Dt = async () => {
    if (typeof navigator < "u" && "wakeLock" in navigator)
      try {
        Ue.current = await navigator.wakeLock.request("screen"), ne(!0), Ue.current.addEventListener("release", () => {
          ne(!1);
        });
      } catch (S) {
        console.warn("Wake Lock error:", S.message);
      }
  };
  Ee(() => {
    Dt();
    const S = () => {
      typeof document < "u" && document.visibilityState === "visible" && Dt();
    };
    return typeof document < "u" && document.addEventListener("visibilitychange", S), () => {
      if (typeof document < "u" && document.removeEventListener("visibilitychange", S), Ue.current)
        try {
          Ue.current.release();
        } catch {
        }
    };
  }, []), Ee(() => {
    Ce.current = T;
  }, [T]), Ee(() => {
    J.current = l;
  }, [l]);
  const yt = (S) => {
    var ee, le, de, se, Oe;
    if (!S) return "";
    const A = ((ee = S.progress) == null ? void 0 : ee.current) ?? 1, $ = ((le = S.field) == null ? void 0 : le.id) || ((de = S.field) == null ? void 0 : de.name) || "", X = ((se = S.question) == null ? void 0 : se.spokenPrompt) || ((Oe = S.question) == null ? void 0 : Oe.displayPrompt) || "";
    return `${A}_${$}_${X}`;
  }, ze = () => {
    if (!Xe.current && (Xe.current = !0, q(!0), typeof window < "u"))
      try {
        window.speechSynthesis && typeof window.speechSynthesis.resume == "function" && window.speechSynthesis.resume();
      } catch {
      }
  };
  Ee(() => {
    const S = () => {
      ze();
    };
    return window.addEventListener("touchstart", S, { passive: !0 }), window.addEventListener("click", S, { passive: !0 }), () => {
      window.removeEventListener("touchstart", S), window.removeEventListener("click", S);
    };
  }, []);
  const Ln = (S) => {
    switch (S) {
      case "hi":
        return "hi-IN";
      case "en":
      default:
        return "en-IN";
    }
  }, Rn = (S) => {
    switch (S) {
      case "hi":
        return "hi-IN";
      case "en":
      default:
        return "en-IN";
    }
  }, $t = () => {
    var S;
    W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null), Te.current = !1, d(!1);
    try {
      (S = B.current) == null || S.stop();
    } catch {
    }
  }, Ve = () => {
    var dt, vt, Bt, jt;
    B.current || (B.current = new at()), G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null);
    try {
      (dt = H.current) == null || dt.stop();
    } catch {
    }
    Fe.current = !1, x(!1), (vt = O.current) == null || vt.sendCommand("stopSpeaking"), L(null), Te.current = !0, d(!0);
    const S = Je.current || p, A = Qt(S), $ = !!(A && Ne.current === A), X = $ ? (ue.current || ((Bt = Ft.current) == null ? void 0 : Bt.final) || ((jt = Ft.current) == null ? void 0 : jt.interim) || "").trim() : "";
    Ne.current = A, $ ? ue.current = X : (m({ interim: "", final: "" }), ue.current = "");
    let ee = X, le = X;
    const de = () => {
      var Qe, et, _t, Ge, Ut, xt, Tt, St;
      Z.current && (clearTimeout(Z.current), Z.current = null);
      const fe = (ue.current || ee || "").trim();
      if (fe) {
        const Vt = fe, tt = kt.detectCommand(Vt);
        if (tt) {
          const Zi = kt.getCommandLabel(tt, Ce.current);
          if (pe({ command: tt, label: Zi }), Ye.current && clearTimeout(Ye.current), Ye.current = setTimeout(() => pe(null), 2500), tt === oe.CLEAR) {
            ue.current = "", m({ interim: "", final: "" }), (Qe = O.current) == null || Qe.sendCommand("clear"), J.current === "rapid" && Ve();
            return;
          }
          if (tt === oe.PREVIOUS) {
            ue.current = "", Ne.current = "", m({ interim: "", final: "" }), (et = O.current) == null || et.sendCommand("previous");
            return;
          }
          if (tt === oe.NEXT) {
            ue.current = "", Ne.current = "", m({ interim: "", final: "" }), (_t = O.current) == null || _t.sendCommand("next");
            return;
          }
          if (tt === oe.SKIP) {
            ue.current = "", Ne.current = "", m({ interim: "", final: "" }), (Ge = O.current) == null || Ge.sendCommand("skip");
            return;
          }
          if (tt === oe.SUBMIT) {
            ue.current = "", Ne.current = "", m({ interim: "", final: "" }), (Ut = O.current) == null || Ut.sendCommand("submit");
            return;
          }
        }
        const Mn = ((xt = Je.current) == null ? void 0 : xt.field) || (p == null ? void 0 : p.field), Ki = V.extractCorrection(Vt, Mn), Wi = Qn(Mn);
        let On = Ki;
        Wi && (On = ge.restorePunctuation(On, { isLongForm: !0, language: Ce.current }));
        const Qi = ge.convertSpokenSlash(On), pi = vn(Qi, Mn);
        ue.current = "", Ne.current = "", m({ interim: "", final: pi }), Te.current = !1, d(!1);
        try {
          (Tt = B.current) == null || Tt.stop();
        } catch {
        }
        (St = O.current) == null || St.sendTranscript("", pi);
      }
    };
    wt.current = de;
    const se = (S == null ? void 0 : S.field) || (p == null ? void 0 : p.field), Oe = Qn(se), ct = {
      lang: Ln(Ce.current),
      continuous: !0,
      autoRestart: Oe,
      initialText: X,
      interimResults: !0,
      isLongForm: Oe,
      onStart: () => {
        var fe;
        Te.current = !0, d(!0), (fe = O.current) == null || fe.sendCommand("stopSpeaking");
      },
      onInterimResult: (fe) => {
        var St, Vt;
        const Qe = ((St = Je.current) == null ? void 0 : St.field) || se, et = V.extractCorrection(fe, Qe);
        ee = et, ue.current = et;
        const _t = ge.convertSpokenSlash(et);
        let Ge = vn(_t, Qe);
        Oe && (Ge = ge.restorePunctuation(Ge, {
          isLongForm: !0,
          language: Ce.current
        })), m((tt) => ({ ...tt, interim: Ge })), (Vt = O.current) == null || Vt.sendTranscript(Ge, "");
        const xt = fe.trim().toLowerCase() !== le.trim().toLowerCase(), Tt = Oe ? 8e3 : 2200;
        (xt || !Z.current) && (le = fe, Z.current && clearTimeout(Z.current), Z.current = setTimeout(() => {
          de();
        }, Tt));
      },
      onFinalResult: (fe) => {
        var xt, Tt;
        const Qe = ((xt = Je.current) == null ? void 0 : xt.field) || se, et = V.extractCorrection(fe, Qe);
        ee = et, ue.current = et, le = "";
        const _t = ge.convertSpokenSlash(et);
        let Ge = vn(_t, Qe);
        Oe && (Ge = ge.restorePunctuation(Ge, {
          isLongForm: !0,
          language: Ce.current
        })), m((St) => ({ ...St, interim: Ge })), (Tt = O.current) == null || Tt.sendTranscript(Ge, "");
        const Ut = Oe ? 8e3 : 2200;
        Z.current && clearTimeout(Z.current), Z.current = setTimeout(() => {
          de();
        }, Ut);
      },
      onError: (fe) => {
        console.warn("Mobile STT error:", fe), fe.code !== "NO_SPEECH_DETECTED" && (Te.current = !1, d(!1), fe.code === "MIC_PERMISSION_DENIED" || fe.originalError === "not-allowed" ? L("Microphone permission denied. Please allow microphone access in browser settings.") : L(fe.message || "Speech recognition error. Tap mic to retry."));
      },
      onEnd: () => {
        var fe;
        (fe = B.current) != null && fe.shouldListen || (Te.current = !1, d(!1));
      }
    };
    try {
      B.current.start(ct);
    } catch (fe) {
      L(fe.message || "Speech recognition not available"), Te.current = !1, d(!1);
    }
  }, st = (S, A = Ce.current) => {
    var de;
    if (J.current === "rapid") {
      Ve();
      return;
    }
    if (!S || typeof window > "u") return;
    if (G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null), !H.current)
      H.current = new Sn(Rn(A));
    else
      try {
        H.current.stop();
      } catch {
      }
    Te.current = !1, d(!1);
    try {
      (de = B.current) == null || de.abort();
    } catch {
    }
    Fe.current = !0, x(!0);
    let $ = !1;
    const X = () => {
      $ || ($ = !0, G.current && (clearTimeout(G.current), G.current = null), Fe.current = !1, x(!1), W.current && clearTimeout(W.current), W.current = setTimeout(() => {
        W.current = null, Fe.current || Ve();
      }, 350));
    }, ee = Math.max(4e3, S.length * 150 + 2500), le = () => {
      var se;
      if (typeof window < "u" && ((se = window.speechSynthesis) != null && se.speaking)) {
        G.current = setTimeout(le, 800);
        return;
      }
      X();
    };
    G.current = setTimeout(le, ee);
    try {
      const se = Et.prepareForSpeech(S, A), Oe = Et.detectSpeechLocale(se, A);
      H.current.speak(se, {
        lang: Oe,
        rate: 0.92,
        pitch: 0.94,
        onStart: () => {
          Fe.current = !0, x(!0);
        },
        onEnd: () => {
          X();
        },
        onError: (ct) => {
          console.warn("Mobile TTS error:", ct), X();
        }
      });
    } catch (se) {
      console.warn("Mobile TTS exception:", se), X();
    }
  };
  Ee(() => {
    r && r !== "auto" || fetch("/api/remote-mic/status?role=mobile").then((S) => S.ok ? S.json() : null).then((S) => {
      S && S.sessionId && a(S.sessionId);
    }).catch(() => {
    });
  }, [r]), Ee(() => {
    if (!r) return;
    H.current = new Sn();
    const S = new gt({
      sessionId: r,
      role: "mobile",
      onStatusChange: ({ paired: A }) => {
        c(A);
      },
      onStateSync: (A) => {
        var dt, vt, Bt, jt, fe, Qe;
        const $ = Qt(A);
        if ($ && $ !== Ne.current && (ue.current = "", Ne.current = $, m({ interim: "", final: "" })), Je.current = A, k(A), !N.current && A.language && A.language !== Ce.current && (I(A.language), Ce.current = A.language), A.mode && A.mode !== J.current && (b(A.mode), J.current = A.mode), A.isComplete || A.engineState === "CONFIRMING" || A.engineState === "COMPLETED") {
          G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), (dt = H.current) == null || dt.stop(), $t(), Fe.current = !1, x(!1), Ie.current = "DONE", ae.current = "DONE", $e.current = null;
          return;
        }
        const ee = ((vt = A.question) == null ? void 0 : vt.spokenPrompt) || ((Bt = A.question) == null ? void 0 : Bt.displayPrompt), le = yt(A), de = A.language || Ce.current, se = ((jt = A.field) == null ? void 0 : jt.id) || ((fe = A.field) == null ? void 0 : fe.name) || "", ct = `${((Qe = A.progress) == null ? void 0 : Qe.current) ?? 1}_${se}_${de}`;
        $e.current = {
          prompt: ee,
          lang: de,
          turnKey: le
        }, ie.current && le !== Ie.current && ct !== ut.current && (Ie.current = le, ae.current = le, ut.current = ct, J.current === "rapid" ? Te.current || (W.current && clearTimeout(W.current), W.current = setTimeout(() => {
          W.current = null, !Te.current && J.current === "rapid" && Ve();
        }, 220)) : ee && st(ee, de));
      }
    });
    return O.current = S, () => {
      var A, $;
      G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null), S.destroy(), (A = B.current) == null || A.stop(), ($ = H.current) == null || $.stop();
    };
  }, [r]);
  const Zt = () => {
    var $, X, ee;
    if (ze(), Te.current) {
      ue.current && ue.current.trim() ? ($ = wt.current) == null || $.call(wt) : $t();
      return;
    }
    if (J.current === "rapid") {
      Ve();
      return;
    }
    const S = ((X = p == null ? void 0 : p.question) == null ? void 0 : X.spokenPrompt) || ((ee = p == null ? void 0 : p.question) == null ? void 0 : ee.displayPrompt), A = yt(p);
    S && Ie.current !== A ? (Ie.current = A, ae.current = A, st(S, T)) : Ve();
  }, zt = (S) => {
    var A, $, X, ee, le;
    if (ze(), b(S), J.current = S, (A = O.current) == null || A.sendCommand("setMode", { mode: S }), S === "rapid") {
      G.current && (clearTimeout(G.current), G.current = null);
      try {
        ($ = H.current) == null || $.stop();
      } catch {
      }
      Fe.current = !1, x(!1), ie.current && Ve();
    } else {
      const de = ((X = p == null ? void 0 : p.question) == null ? void 0 : X.spokenPrompt) || ((ee = p == null ? void 0 : p.question) == null ? void 0 : ee.displayPrompt) || ((le = $e.current) == null ? void 0 : le.prompt);
      de && ie.current && st(de, Ce.current);
    }
  }, Xt = (S) => {
    var A, $, X, ee;
    ze(), G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null);
    try {
      (A = H.current) == null || A.stop();
    } catch {
    }
    try {
      ($ = B.current) == null || $.stop();
    } catch {
    }
    if (Fe.current = !1, x(!1), Te.current = !1, d(!1), I(S), Ce.current = S, N.current = !0, (X = O.current) == null || X.sendCommand("changeLanguage", { language: S }), p != null && p.field)
      try {
        const le = Me.generate(p.field, S);
        if (k((de) => ({
          ...de,
          language: S,
          question: le
        })), le.spokenPrompt && ie.current) {
          const de = le.spokenPrompt, se = p.field, Oe = se.id || se.name || "", ct = ((ee = p.progress) == null ? void 0 : ee.current) ?? 1, dt = `${ct}_${Oe}_${de}`, vt = `${ct}_${Oe}_${S}`;
          Ie.current = dt, ae.current = dt, ut.current = vt, st(de, S);
        }
      } catch (le) {
        console.warn("Local question generation fallback:", le);
      }
  }, Jt = () => {
    var $, X, ee, le;
    if (u(!0), ie.current = !0, ze(), ($ = O.current) == null || $.sendCommand("start"), J.current === "rapid") {
      const de = yt(p) || "1_rapid";
      Ie.current = de, ae.current = de, Ve();
      return;
    }
    const S = ((X = p == null ? void 0 : p.question) == null ? void 0 : X.spokenPrompt) || ((ee = p == null ? void 0 : p.question) == null ? void 0 : ee.displayPrompt) || ((le = $e.current) == null ? void 0 : le.prompt), A = yt(p) || (S ? `1_${S}` : "1_initial");
    Ie.current = A, ae.current = A, S ? st(S, Ce.current) : setTimeout(() => {
      !Te.current && !Fe.current && Ve();
    }, 500);
  }, en = () => {
    var S, A, $;
    ze(), G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null);
    try {
      (S = H.current) == null || S.stop();
    } catch {
    }
    try {
      (A = B.current) == null || A.stop();
    } catch {
    }
    Fe.current = !1, x(!1), Te.current = !1, d(!1), Ie.current = "", ut.current = "", ae.current = "", $e.current = null, ue.current = "", Ne.current = "", m({ interim: "", final: "" }), u(!0), ie.current = !0, ($ = O.current) == null || $.sendCommand("restart");
  }, tn = (S) => {
    var X;
    ze();
    const A = S.value, $ = S.label || S.value;
    ue.current = "", Ne.current = "", m({ interim: "", final: $ }), (X = O.current) == null || X.sendTranscript("", A);
  }, nn = () => {
    var S, A, $;
    ze(), G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null);
    try {
      (S = H.current) == null || S.stop();
    } catch {
    }
    try {
      (A = B.current) == null || A.stop();
    } catch {
    }
    Fe.current = !1, x(!1), Te.current = !1, d(!1), Ie.current = "", ut.current = "", ae.current = "", ue.current = "", Ne.current = "", m({ interim: "", final: "" }), ($ = O.current) == null || $.sendCommand("skip");
  }, R = () => {
    var S, A, $;
    ze(), G.current && (clearTimeout(G.current), G.current = null), W.current && (clearTimeout(W.current), W.current = null), Z.current && (clearTimeout(Z.current), Z.current = null);
    try {
      (S = H.current) == null || S.stop();
    } catch {
    }
    try {
      (A = B.current) == null || A.stop();
    } catch {
    }
    Fe.current = !1, x(!1), Te.current = !1, d(!1), Ie.current = "", ut.current = "", ae.current = "", ue.current = "", Ne.current = "", m({ interim: "", final: "" }), ($ = O.current) == null || $.sendCommand("previous");
  }, w = () => {
    var S;
    ze(), ue.current = "", (S = O.current) == null || S.sendCommand("clear"), m({ interim: "", final: "" }), J.current === "rapid" && Ve();
  }, F = () => {
    var A, $, X, ee;
    q(!0), Xe.current = !0, (A = O.current) == null || A.sendCommand("repeat");
    const S = (($ = p == null ? void 0 : p.question) == null ? void 0 : $.spokenPrompt) || ((X = p == null ? void 0 : p.question) == null ? void 0 : X.displayPrompt) || ((ee = $e.current) == null ? void 0 : ee.prompt);
    S && st(S, T);
  }, U = () => {
    var A, $, X, ee;
    const S = (ue.current || v.final || v.interim || "").trim();
    if (S) {
      const le = V.extractCorrection(S, p == null ? void 0 : p.field), de = Qn(((A = Je.current) == null ? void 0 : A.field) || (p == null ? void 0 : p.field));
      let se = le;
      de && (se = ge.restorePunctuation(se, {
        isLongForm: !0,
        language: Ce.current
      })), se = ge.convertSpokenSlash(se), se = vn(se, (($ = Je.current) == null ? void 0 : $.field) || (p == null ? void 0 : p.field)), ue.current = "", Ne.current = "", m({ interim: "", final: se }), Te.current = !1, d(!1);
      try {
        (X = B.current) == null || X.stop();
      } catch {
      }
      (ee = O.current) == null || ee.sendTranscript("", se);
    }
  }, re = () => {
    $t();
    const S = v.final || v.interim || ue.current || "";
    j(S), me(!0);
  }, he = () => {
    var A;
    const S = (xe || "").trim();
    me(!1), ue.current = S, m({ interim: "", final: S }), S && ((A = O.current) == null || A.sendTranscript("", S));
  }, ce = () => {
    me(!1), j("");
  }, te = p != null && p.field ? Me.generate(p.field, T) : p == null ? void 0 : p.question, ve = (te == null ? void 0 : te.displayPrompt) || (te == null ? void 0 : te.spokenPrompt) || ((He = $e.current) == null ? void 0 : He.prompt) || ((Be = p == null ? void 0 : p.field) == null ? void 0 : Be.rawLabel) || (s ? T === "hi" ? "सवाल लोड हो रहा है, कृपया प्रतीक्षा करें..." : "Waiting for question, please wait..." : T === "hi" ? "कंप्यूटर से कनेक्ट हो रहा है..." : "Connecting to PC... Please wait..."), ke = (() => {
    var $;
    const S = p == null ? void 0 : p.field, A = [
      S == null ? void 0 : S.label,
      S == null ? void 0 : S.rawLabel,
      te == null ? void 0 : te.displayPrompt,
      ($ = p == null ? void 0 : p.question) == null ? void 0 : $.displayPrompt,
      S == null ? void 0 : S.placeholder,
      S == null ? void 0 : S.name,
      S == null ? void 0 : S.id
    ];
    for (const X of A) {
      const ee = Gt(X, "");
      if (ee && !Xn(ee))
        return ee;
    }
    return ve;
  })(), be = ((Ke = p == null ? void 0 : p.field) == null ? void 0 : Ke.required) === !1, we = !!(p != null && p.isComplete) || (p == null ? void 0 : p.engineState) === "CONFIRMING" || (p == null ? void 0 : p.engineState) === "COMPLETED", Se = Array.isArray((We = p == null ? void 0 : p.field) == null ? void 0 : We.options) ? p.field.options.filter((S) => S.value !== "" && S.label) : [];
  return r ? /* @__PURE__ */ _("div", { className: "uvf-mobile-wrapper", children: [
    /* @__PURE__ */ _("header", { className: "uvf-mobile-header", children: [
      /* @__PURE__ */ _("div", { className: "uvf-mobile-brand", children: [
        /* @__PURE__ */ g("span", { className: "uvf-mobile-logo", children: /* @__PURE__ */ g(kn, { size: 20, color: "#2563eb" }) }),
        /* @__PURE__ */ _("div", { children: [
          /* @__PURE__ */ g("h1", { className: "uvf-mobile-title", children: "Universal Voice Form" }),
          /* @__PURE__ */ g("span", { className: "uvf-mobile-subtitle", children: "Mobile Dictaphone Terminal" })
        ] })
      ] }),
      /* @__PURE__ */ _("div", { style: { display: "flex", alignItems: "center", gap: "8px" }, children: [
        K && /* @__PURE__ */ g("span", { className: "uvf-wake-badge", title: "Screen will stay awake during voice form", children: "Screen Awake" }),
        /* @__PURE__ */ _("div", { className: `uvf-mobile-status-pill ${s ? "connected" : "connecting"}`, children: [
          /* @__PURE__ */ g("span", { className: "uvf-dot" }),
          /* @__PURE__ */ g("span", { children: s ? "Paired" : "Connecting..." })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ _("main", { className: "uvf-mobile-body", children: [
      !we && /* @__PURE__ */ _(
        "div",
        {
          className: "uvf-mobile-mode-switcher",
          style: {
            display: "flex",
            background: "#f1f5f9",
            padding: "4px",
            borderRadius: "14px",
            marginBottom: "16px",
            border: "1px solid #cbd5e1",
            gap: "4px"
          },
          children: [
            /* @__PURE__ */ _(
              "button",
              {
                type: "button",
                onClick: () => zt("interview"),
                style: {
                  flex: 1,
                  padding: "10px 8px",
                  borderRadius: "10px",
                  border: "none",
                  fontWeight: 700,
                  fontSize: "12px",
                  cursor: "pointer",
                  background: l === "interview" ? "#ffffff" : "transparent",
                  color: l === "interview" ? "#2563eb" : "#64748b",
                  boxShadow: l === "interview" ? "0 2px 6px rgba(0,0,0,0.08)" : "none",
                  transition: "all 0.15s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px"
                },
                children: [
                  /* @__PURE__ */ g("span", { children: "💬" }),
                  /* @__PURE__ */ g("span", { children: T === "hi" ? "विकल्प 1: बातचीत" : "Option 1: Conversation" })
                ]
              }
            ),
            /* @__PURE__ */ _(
              "button",
              {
                type: "button",
                onClick: () => zt("rapid"),
                style: {
                  flex: 1,
                  padding: "10px 8px",
                  borderRadius: "10px",
                  border: "none",
                  fontWeight: 700,
                  fontSize: "12px",
                  cursor: "pointer",
                  background: l === "rapid" ? "linear-gradient(135deg, #10b981 0%, #059669 100%)" : "transparent",
                  color: l === "rapid" ? "#ffffff" : "#64748b",
                  boxShadow: l === "rapid" ? "0 2px 6px rgba(16,185,129,0.25)" : "none",
                  transition: "all 0.15s ease",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px"
                },
                children: [
                  /* @__PURE__ */ g("span", { children: "⚡" }),
                  /* @__PURE__ */ g("span", { children: T === "hi" ? "विकल्प 2: तेज़ डिक्टेशन" : "Option 2: Rapid Dictation" })
                ]
              }
            )
          ]
        }
      ),
      !C && s && !we && h && /* @__PURE__ */ _(
        "div",
        {
          onClick: ze,
          role: "button",
          tabIndex: 0,
          style: {
            marginBottom: "16px",
            padding: "12px 16px",
            background: "linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)",
            border: "2px dashed #3b82f6",
            borderRadius: "14px",
            textAlign: "center",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(59, 130, 246, 0.15)"
          },
          children: [
            /* @__PURE__ */ g("span", { style: { fontSize: "18px", marginRight: "6px" }, children: "🔊" }),
            /* @__PURE__ */ g("strong", { style: { color: "#1d4ed8", fontSize: "14px" }, children: T === "hi" ? "आवाज़ सुनने और बोलने के लिए यहाँ टैप करें" : "Tap here to enable speaker and microphone" })
          ]
        }
      ),
      we ? /* @__PURE__ */ _(
        "section",
        {
          className: "uvf-mobile-question-card",
          style: {
            textAlign: "center",
            borderColor: "#22c55e",
            background: "#f0fdf4",
            padding: "36px 20px",
            borderRadius: "16px",
            boxShadow: "0 4px 12px rgba(34, 197, 94, 0.12)"
          },
          children: [
            /* @__PURE__ */ g("span", { style: { fontSize: "48px", display: "block", marginBottom: "12px" }, children: "🎉" }),
            /* @__PURE__ */ g(
              "h2",
              {
                className: "uvf-mobile-prompt-text",
                style: { color: "#15803d", margin: "0 0 10px", fontSize: "22px", fontWeight: 700 },
                children: T === "hi" ? "फ़ॉर्म पूरा हो गया!" : "Form Completed!"
              }
            ),
            /* @__PURE__ */ g(
              "p",
              {
                className: "uvf-mobile-subtext",
                style: { color: "#166534", fontSize: "15px", lineHeight: "1.5", margin: 0 },
                children: T === "hi" ? /* @__PURE__ */ _(it, { children: [
                  "सभी प्रश्न सफलतापूर्वक भर दिए गए हैं। कृपया अपने कंप्यूटर स्क्रीन पर विवरण जांचें और ",
                  /* @__PURE__ */ g("strong", { children: "सबमिट करें" }),
                  "।"
                ] }) : /* @__PURE__ */ _(it, { children: [
                  "All questions have been successfully filled. Please review details on your desktop and tap ",
                  /* @__PURE__ */ g("strong", { children: "Submit Form" }),
                  "."
                ] })
              }
            ),
            /* @__PURE__ */ _(
              "button",
              {
                type: "button",
                onClick: en,
                className: "uvf-mobile-action-btn secondary",
                style: {
                  marginTop: "24px",
                  background: "#ffffff",
                  border: "2px solid #16a34a",
                  color: "#15803d",
                  padding: "12px 24px",
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
                },
                children: [
                  /* @__PURE__ */ g("span", { children: "🔄" }),
                  /* @__PURE__ */ g("span", { children: T === "hi" ? "फॉर्म दोबारा भरें" : "Re-fill Form" })
                ]
              }
            )
          ]
        }
      ) : h ? /* @__PURE__ */ _(it, { children: [
        l === "rapid" && /* @__PURE__ */ _(
          "div",
          {
            style: {
              background: "linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)",
              border: "1.5px solid #10b981",
              borderRadius: "14px",
              padding: "12px 14px",
              marginBottom: "14px",
              boxShadow: "0 4px 12px rgba(16, 185, 129, 0.12)"
            },
            children: [
              /* @__PURE__ */ _("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }, children: [
                /* @__PURE__ */ g("span", { style: { fontSize: "11px", fontWeight: 800, color: "#047857", textTransform: "uppercase", letterSpacing: "0.05em" }, children: T === "hi" ? "⚡ तेज़ डिक्टेशन" : "⚡ Rapid Dictation" }),
                /* @__PURE__ */ g("span", { style: { fontSize: "11px", background: "#059669", color: "#fff", padding: "2px 8px", borderRadius: "8px", fontWeight: 700 }, children: "Fast Auto-Jump" })
              ] }),
              /* @__PURE__ */ g("div", { style: { fontSize: "12px", color: "#065f46" }, children: T === "hi" ? "सवाल नहीं बोला जाएगा। स्क्रीन पर नीले रंग से हाइलाइटेड फ़ील्ड देखकर सीधे बोलें!" : "Audio prompts disabled. Look at highlighted field on screen and speak directly!" })
            ]
          }
        ),
        /* @__PURE__ */ _(
          "section",
          {
            className: "uvf-mobile-question-card",
            style: l === "rapid" ? { borderColor: "#10b981", background: "#f0fdf4" } : {},
            children: [
              ((ot = p == null ? void 0 : p.tabs) == null ? void 0 : ot.hasTabs) && /* @__PURE__ */ _(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    marginBottom: "10px",
                    padding: "4px 10px",
                    borderRadius: "8px",
                    background: "rgba(59, 130, 246, 0.1)",
                    border: "1px solid rgba(59, 130, 246, 0.25)",
                    width: "fit-content"
                  },
                  children: [
                    /* @__PURE__ */ g("span", { style: { fontSize: "13px" }, children: "📑" }),
                    /* @__PURE__ */ _("span", { style: { fontSize: "11px", fontWeight: 700, color: "#2563eb" }, children: [
                      T === "hi" ? `भाग ${p.tabs.current} / ${p.tabs.total}` : `Part ${p.tabs.current} of ${p.tabs.total}`,
                      p.tabs.title ? ` : ${p.tabs.title}` : ""
                    ] })
                  ]
                }
              ),
              /* @__PURE__ */ _("div", { className: "uvf-mobile-card-meta", children: [
                (p == null ? void 0 : p.progress) && /* @__PURE__ */ g("span", { className: "uvf-mobile-progress-badge", style: l === "rapid" ? { background: "#dcfce7", color: "#166534" } : {}, children: T === "hi" ? `फ़ील्ड ${p.progress.current} / ${p.progress.total}` : `Field ${p.progress.current} of ${p.progress.total}` }),
                /* @__PURE__ */ g("span", { className: `uvf-mobile-req-badge ${be ? "optional" : "required"}`, children: be ? T === "hi" ? "वैकल्पिक" : "Optional" : T === "hi" ? "अनिवार्य" : "Required" })
              ] }),
              /* @__PURE__ */ g("h2", { className: "uvf-mobile-prompt-text", style: l === "rapid" ? { color: "#064e3b" } : {}, children: l === "rapid" ? `👉 ${ke}` : ve }),
              ((ht = p == null ? void 0 : p.question) == null ? void 0 : ht.subtext) && l !== "rapid" && /* @__PURE__ */ g("p", { className: "uvf-mobile-subtext", children: p.question.subtext }),
              Se.length > 0 && /* @__PURE__ */ _("div", { style: { marginTop: "16px" }, children: [
                /* @__PURE__ */ g("span", { style: { fontSize: "12px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "8px" }, children: T === "hi" ? "विकल्प चुनें (बोलें या टैप करें):" : "Select Option (Speak or Tap):" }),
                /* @__PURE__ */ g("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" }, children: Se.map((S, A) => /* @__PURE__ */ _(
                  "button",
                  {
                    type: "button",
                    onClick: () => tn(S),
                    style: {
                      background: "#ffffff",
                      border: l === "rapid" ? "1.5px solid #86efac" : "1.5px solid #cbd5e1",
                      borderRadius: "12px",
                      padding: "10px 14px",
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#0f172a",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      cursor: "pointer",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.04)",
                      transition: "all 0.15s ease"
                    },
                    children: [
                      /* @__PURE__ */ g("span", { style: { background: l === "rapid" ? "#10b981" : "#3b82f6", color: "#fff", borderRadius: "50%", width: "22px", height: "22px", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "12px", fontWeight: 700 }, children: A + 1 }),
                      /* @__PURE__ */ g("span", { children: S.label || S.value })
                    ]
                  },
                  S.value || A
                )) })
              ] }),
              l !== "rapid" && /* @__PURE__ */ g("div", { style: { marginTop: "14px" }, children: /* @__PURE__ */ g(
                "button",
                {
                  type: "button",
                  className: "uvf-mobile-action-btn secondary",
                  style: { fontSize: "13px", padding: "8px 14px", width: "auto" },
                  onClick: () => {
                    var A, $;
                    q(!0), Xe.current = !0;
                    const S = ((A = p == null ? void 0 : p.question) == null ? void 0 : A.spokenPrompt) || (($ = p == null ? void 0 : p.question) == null ? void 0 : $.displayPrompt);
                    S && st(S, T);
                  },
                  children: /* @__PURE__ */ g("span", { children: f ? T === "hi" ? "🔊 बोल रहे हैं..." : "🔊 Speaking..." : T === "hi" ? "🔊 सवाल सुनें" : "🔊 Hear Question" })
                }
              ) })
            ]
          }
        ),
        /* @__PURE__ */ _("section", { className: "uvf-mobile-transcript-box", children: [
          /* @__PURE__ */ _("div", { className: "uvf-mobile-transcript-header", children: [
            /* @__PURE__ */ g("span", { className: "uvf-mobile-transcript-label", children: T === "hi" ? "सक्रिय आवाज़:" : "Live Speech:" }),
            !Q && /* @__PURE__ */ _(
              "button",
              {
                type: "button",
                className: "uvf-mobile-tap-edit-btn",
                onClick: re,
                title: T === "hi" ? "कीबोर्ड से सुधारें" : "Edit with keyboard",
                children: [
                  "✏️ ",
                  T === "hi" ? "सुधारें" : "Edit"
                ]
              }
            )
          ] }),
          Q ? /* @__PURE__ */ _("div", { className: "uvf-mobile-edit-container", children: [
            /* @__PURE__ */ g(
              "textarea",
              {
                className: "uvf-mobile-edit-input",
                value: xe,
                onChange: (S) => j(S.target.value),
                placeholder: T === "hi" ? "यहाँ टाइप करके सुधारें..." : "Type to edit here...",
                autoFocus: !0,
                rows: 3
              }
            ),
            /* @__PURE__ */ _("div", { className: "uvf-mobile-edit-actions", children: [
              /* @__PURE__ */ _(
                "button",
                {
                  type: "button",
                  className: "uvf-mobile-edit-save",
                  onClick: he,
                  children: [
                    "✓ ",
                    T === "hi" ? "सहेजें" : "Save"
                  ]
                }
              ),
              /* @__PURE__ */ _(
                "button",
                {
                  type: "button",
                  className: "uvf-mobile-edit-cancel",
                  onClick: ce,
                  children: [
                    "✕ ",
                    T === "hi" ? "रद्द करें" : "Cancel"
                  ]
                }
              )
            ] })
          ] }) : /* @__PURE__ */ g(
            "div",
            {
              className: "uvf-mobile-transcript-content",
              onClick: re,
              title: T === "hi" ? "टैप करके सुधारें" : "Tap to edit",
              style: { cursor: "pointer" },
              children: v.interim ? /* @__PURE__ */ g("span", { className: "uvf-mobile-interim", children: v.interim }) : v.final ? /* @__PURE__ */ g("span", { className: "uvf-mobile-final", children: v.final }) : /* @__PURE__ */ g("span", { className: "uvf-mobile-placeholder", children: y ? l === "rapid" ? T === "hi" ? "सुन रहे हैं... फ़ील्ड का मान बोलें" : "Listening... Speak field value" : T === "hi" ? "सुन रहे हैं... अपना उत्तर बोलें" : "Listening... Speak your answer" : T === "hi" ? "माइक दबाएं और उत्तर बोलें (या टैप करके लिखें)" : "Tap mic and speak (or tap to type)" })
            }
          )
        ] }),
        D && /* @__PURE__ */ g("div", { className: "uvf-mobile-error-notice", children: /* @__PURE__ */ _("span", { children: [
          "⚠️ ",
          D
        ] }) }),
        /* @__PURE__ */ _("div", { className: "uvf-mobile-mic-center", children: [
          /* @__PURE__ */ g(
            "button",
            {
              type: "button",
              className: `uvf-mobile-mic-btn ${y ? "listening" : "idle"}`,
              style: l === "rapid" && y ? { borderColor: "#10b981", background: "linear-gradient(135deg, #10b981 0%, #059669 100%)" } : {},
              onClick: Zt,
              "aria-label": y ? "Stop listening" : "Start microphone",
              children: y ? /* @__PURE__ */ _("div", { className: "uvf-mobile-mic-waves", children: [
                /* @__PURE__ */ g("span", {}),
                /* @__PURE__ */ g("span", {}),
                /* @__PURE__ */ g("span", {})
              ] }) : /* @__PURE__ */ g("span", { className: "uvf-mobile-mic-glyph", children: l === "rapid" ? /* @__PURE__ */ g("span", { style: { fontSize: "24px", fontWeight: 800 }, children: "⚡" }) : /* @__PURE__ */ g(kn, { size: 34, color: "#ffffff" }) })
            }
          ),
          /* @__PURE__ */ g("span", { className: "uvf-mobile-mic-hint", children: y ? l === "rapid" ? T === "hi" ? "माइक चालू है... सीधे बोलें" : "Mic active... Speak directly" : T === "hi" ? "सुन रहे हैं... बोलते ही भरा जाएगा" : "Listening... Filling automatically" : T === "hi" ? "माइक दबाएं और बोलें" : "Tap Mic & Speak" })
        ] }),
        /* @__PURE__ */ _("div", { className: "uvf-mobile-controls", children: [
          /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "uvf-mobile-action-btn secondary",
              onClick: R,
              title: T === "hi" ? "वॉयस ट्रिगर: 'वापस जाओ'" : "Voice trigger: 'Previous'",
              children: [
                "⬅️ ",
                T === "hi" ? "पिछला" : "Previous"
              ]
            }
          ),
          /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "uvf-mobile-action-btn secondary",
              onClick: w,
              title: T === "hi" ? "वॉयस ट्रिगर: 'हटाओ'" : "Voice trigger: 'Clear'",
              children: [
                "🗑️ ",
                T === "hi" ? "हटाएं" : "Clear"
              ]
            }
          ),
          l !== "rapid" && /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "uvf-mobile-action-btn secondary",
              onClick: F,
              children: [
                "🔄 ",
                T === "hi" ? "दोहराएं" : "Repeat"
              ]
            }
          ),
          /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "uvf-mobile-action-btn secondary",
              onClick: nn,
              title: T === "hi" ? "वॉयस ट्रिगर: 'छोड़ो'" : "Voice trigger: 'Skip'",
              children: [
                "⏭️ ",
                T === "hi" ? "छोड़ें" : "Skip"
              ]
            }
          ),
          (v.interim || v.final) && /* @__PURE__ */ _(
            "button",
            {
              type: "button",
              className: "uvf-mobile-action-btn primary",
              onClick: U,
              children: [
                "✓ ",
                T === "hi" ? "भेजें" : "Send"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ g("div", { style: { marginTop: "12px", textAlign: "center", fontSize: "11px", color: "#64748b" }, children: T === "hi" ? /* @__PURE__ */ _(it, { children: [
          "💡 बोलकर कंट्रोल करें: ",
          /* @__PURE__ */ g("strong", { children: '"वापस जाओ"' }),
          ", ",
          /* @__PURE__ */ g("strong", { children: '"हटाओ"' }),
          ", ",
          /* @__PURE__ */ g("strong", { children: '"छोड़ो"' }),
          ", ",
          /* @__PURE__ */ g("strong", { children: '"फॉर्म सेव करो"' })
        ] }) : /* @__PURE__ */ _(it, { children: [
          "💡 Hands-free voice controls: ",
          /* @__PURE__ */ g("strong", { children: '"Previous"' }),
          ", ",
          /* @__PURE__ */ g("strong", { children: '"Clear"' }),
          ", ",
          /* @__PURE__ */ g("strong", { children: '"Skip"' }),
          ", ",
          /* @__PURE__ */ g("strong", { children: '"Submit"' })
        ] }) })
      ] }) : /* @__PURE__ */ _(
        "section",
        {
          className: "uvf-mobile-question-card",
          style: {
            textAlign: "center",
            padding: "36px 20px",
            borderRadius: "20px",
            boxShadow: l === "rapid" ? "0 8px 24px rgba(16, 185, 129, 0.15)" : "0 8px 24px rgba(37, 99, 235, 0.12)",
            border: l === "rapid" ? "1.5px solid #a7f3d0" : "1.5px solid #bfdbfe",
            background: l === "rapid" ? "linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%)" : "linear-gradient(180deg, #ffffff 0%, #f0f7ff 100%)"
          },
          children: [
            /* @__PURE__ */ g(
              "div",
              {
                style: {
                  width: "68px",
                  height: "68px",
                  margin: "0 auto 16px",
                  borderRadius: "50%",
                  background: l === "rapid" ? "linear-gradient(135deg, #10b981 0%, #059669 100%)" : "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "32px",
                  boxShadow: l === "rapid" ? "0 6px 16px rgba(16, 185, 129, 0.25)" : "0 6px 16px rgba(37, 99, 235, 0.25)"
                },
                children: l === "rapid" ? "⚡" : "🎙️"
              }
            ),
            /* @__PURE__ */ g(
              "h2",
              {
                style: {
                  fontSize: "22px",
                  fontWeight: 800,
                  color: "#0f172a",
                  margin: "0 0 8px"
                },
                children: l === "rapid" ? T === "hi" ? "तेज़ डिक्टेशन तैयार है" : "Rapid Dictation Ready" : T === "hi" ? "वॉइस फॉर्म तैयार है" : "Voice Form Ready"
              }
            ),
            /* @__PURE__ */ g(
              "p",
              {
                style: {
                  fontSize: "14px",
                  color: "#475569",
                  lineHeight: "1.5",
                  margin: "0 0 24px"
                },
                children: l === "rapid" ? T === "hi" ? "कंप्यूटर से कनेक्ट हो गया है। शुरू करें बटन दबाएं, स्क्रीन पर हाइलाइटेड फ़ील्ड देखकर सीधे बोलें — बिना सवाल पूछे तुरंत भरता जाएगा।" : "Connected to PC. Tap Start, then speak directly into mic as fields highlight on screen with zero audio wait." : T === "hi" ? "कंप्यूटर से कनेक्ट हो गया है। नीचे दिए गए शुरू करें बटन पर टैप करें, सवाल पूछा जाएगा और माइक चालू हो जाएगा।" : "Connected to PC. Tap Start below to hear the question and speak your answer hands-free."
              }
            ),
            /* @__PURE__ */ _(
              "button",
              {
                type: "button",
                onClick: Jt,
                style: {
                  width: "100%",
                  padding: "16px 24px",
                  borderRadius: "16px",
                  border: "none",
                  background: l === "rapid" ? "linear-gradient(135deg, #10b981 0%, #059669 100%)" : "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
                  color: "#ffffff",
                  fontSize: "18px",
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  boxShadow: l === "rapid" ? "0 8px 20px rgba(16, 185, 129, 0.35)" : "0 8px 20px rgba(37, 99, 235, 0.35)",
                  transition: "transform 0.15s ease, box-shadow 0.15s ease"
                },
                children: [
                  /* @__PURE__ */ g("span", { style: { fontSize: "20px" }, children: l === "rapid" ? "⚡" : "▶" }),
                  /* @__PURE__ */ g("span", { children: l === "rapid" ? T === "hi" ? "शुरू करें" : "Start Rapid Dictation" : T === "hi" ? "शुरू करें" : "Start Voice Form" })
                ]
              }
            )
          ]
        }
      ),
      M && /* @__PURE__ */ _("div", { className: "uvf-voice-command-toast", style: { bottom: "20px", left: "50%", transform: "translateX(-50%)", right: "auto" }, children: [
        /* @__PURE__ */ g("span", { children: "⚡" }),
        /* @__PURE__ */ g("span", { children: M.label })
      ] }),
      /* @__PURE__ */ _("div", { className: "uvf-mobile-lang-row", children: [
        /* @__PURE__ */ g("span", { children: T === "hi" ? "भाषा:" : "Language:" }),
        [
          { id: "hi", label: "हिंदी" },
          { id: "en", label: "English" }
        ].map((S) => /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: `uvf-mobile-lang-chip ${T === S.id ? "active" : ""}`,
            onClick: () => Xt(S.id),
            children: S.label
          },
          S.id
        ))
      ] })
    ] })
  ] }) : /* @__PURE__ */ g("div", { className: "uvf-mobile-wrapper", style: { padding: "24px 16px", textAlign: "center", minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }, children: /* @__PURE__ */ _("div", { style: { maxWidth: "420px", width: "100%", background: "#ffffff", borderRadius: "24px", padding: "36px 20px", boxShadow: "0 10px 30px rgba(0,0,0,0.08)", border: "1px solid #e2e8f0" }, children: [
    /* @__PURE__ */ g("div", { style: { fontSize: "56px", marginBottom: "16px" }, children: "📷" }),
    /* @__PURE__ */ g("h2", { style: { fontSize: "20px", fontWeight: 800, color: "#0f172a", margin: "0 0 10px" }, children: "QR Code Scan Karein" }),
    /* @__PURE__ */ g("p", { style: { fontSize: "14px", color: "#64748b", lineHeight: "1.6", margin: "0 0 20px" }, children: "Kripya apne computer screen par dikh rahe QR code ko apne phone camera ya Google Lens se scan karein taaki wireless mic connect ho sake." }),
    /* @__PURE__ */ _("div", { style: { background: "#f8fafc", padding: "12px 16px", borderRadius: "12px", fontSize: "13px", color: "#334155", border: "1px dashed #cbd5e1" }, children: [
      "💡 Computer par form me ",
      /* @__PURE__ */ g("strong", { children: '"Use Mobile Mic"' }),
      " dabane par QR code dikhai deta hai."
    ] })
  ] }) });
}
var ii, xn = ta;
if (process.env.NODE_ENV === "production")
  ii = xn.createRoot, xn.hydrateRoot;
else {
  var Ni = xn.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
  ii = function(o, e) {
    Ni.usingClientEntryPoint = !0;
    try {
      return xn.createRoot(o, e);
    } finally {
      Ni.usingClientEntryPoint = !1;
    }
  };
}
const Tr = ':root{--uvf-font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;--uvf-primary: #2563eb;--uvf-primary-hover: #1d4ed8;--uvf-success: #22c55e;--uvf-sky: #38bdf8;--uvf-danger: #ef4444;--uvf-radius: 12px;--uvf-shadow: 0 10px 25px -5px rgba(0, 0, 0, .1), 0 8px 10px -6px rgba(0, 0, 0, .1);--uvf-transition: all .2s cubic-bezier(.4, 0, .2, 1)}.uvf-theme-light{--uvf-bg: #ffffff;--uvf-bg-subtle: #f8fafc;--uvf-border: #e2e8f0;--uvf-text: #0f172a;--uvf-text-muted: #64748b;--uvf-card-bg: #ffffff}.uvf-theme-dark{--uvf-bg: #1e293b;--uvf-bg-subtle: #0f172a;--uvf-border: #334155;--uvf-text: #f8fafc;--uvf-text-muted: #94a3b8;--uvf-card-bg: #1e293b}.uvf-container{font-family:var(--uvf-font-family);box-sizing:border-box;z-index:99999}.uvf-pos-bottom-right{position:fixed;bottom:24px;right:24px}.uvf-pos-bottom-left{position:fixed;bottom:24px;left:24px}.uvf-pos-top-right{position:fixed;top:24px;right:24px}.uvf-pos-top-left{position:fixed;top:24px;left:24px}.uvf-pos-inline{position:relative;display:inline-block}.uvf-trigger-btn{display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:50%;border:2px solid var(--uvf-border);background:var(--uvf-bg);color:var(--uvf-text);cursor:pointer;box-shadow:var(--uvf-shadow);transition:var(--uvf-transition);position:relative;outline:none}.uvf-trigger-btn:hover:not(:disabled){transform:scale(1.06);border-color:var(--uvf-primary)}.uvf-trigger-btn:disabled{opacity:.5;cursor:not-allowed;background:#cbd5e1}.uvf-btn-speaking{border-color:var(--uvf-sky);background:var(--uvf-bg-subtle);animation:uvf-wave 1.5s infinite ease-in-out}.uvf-btn-listening{border-color:var(--uvf-success);background:var(--uvf-bg-subtle);animation:uvf-pulse 1.8s infinite}.uvf-btn-error{border-color:var(--uvf-danger)}@keyframes uvf-pulse{0%{box-shadow:0 0 #22c55eb3}70%{box-shadow:0 0 0 16px #22c55e00}to{box-shadow:0 0 #22c55e00}}@keyframes uvf-wave{0%,to{transform:scale(1);box-shadow:0 0 10px #38bdf866}50%{transform:scale(1.08);box-shadow:0 0 20px #38bdf8cc}}.uvf-modal-overlay{position:fixed;top:0;right:0;bottom:0;left:0;background:#0f172a99;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;z-index:100000}.uvf-card{background:var(--uvf-card-bg);color:var(--uvf-text);border:1px solid var(--uvf-border);border-radius:var(--uvf-radius);box-shadow:var(--uvf-shadow);width:100%;max-width:480px;padding:24px;position:relative;box-sizing:border-box}.uvf-card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}.uvf-progress-wrapper{margin-bottom:20px}.uvf-progress-info{display:flex;justify-content:space-between;font-size:13px;color:var(--uvf-text-muted);margin-bottom:6px}.uvf-progress-bar-bg{width:100%;height:6px;background:var(--uvf-border);border-radius:999px;overflow:hidden}.uvf-progress-bar-fill{height:100%;background:var(--uvf-primary);border-radius:999px;transition:width .3s ease}.uvf-lang-toggle{display:flex;background:var(--uvf-bg-subtle);border:1px solid var(--uvf-border);border-radius:8px;padding:2px}.uvf-lang-btn{background:transparent;border:none;color:var(--uvf-text-muted);font-size:12px;font-weight:500;padding:4px 8px;border-radius:6px;cursor:pointer;transition:var(--uvf-transition)}.uvf-lang-btn.active{background:var(--uvf-bg);color:var(--uvf-text);box-shadow:0 1px 3px #0000001a}.uvf-question-body{margin-bottom:20px}.uvf-question-text{font-size:20px;font-weight:600;line-height:1.35;margin:0 0 6px;color:var(--uvf-text)}.uvf-subtext{font-size:13px;color:var(--uvf-text-muted);margin:0}.uvf-transcript-box{background:var(--uvf-bg-subtle);border:1px dashed var(--uvf-border);border-radius:8px;padding:12px 14px;min-height:48px;margin-bottom:20px;font-size:15px;display:flex;align-items:center}.uvf-transcript-interim{font-style:italic;color:var(--uvf-text-muted)}.uvf-transcript-final{color:var(--uvf-text);font-weight:500}.uvf-transcript-placeholder{color:var(--uvf-text-muted);font-size:13px}.uvf-controls{display:flex;gap:10px;justify-content:flex-end}.uvf-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:1px solid var(--uvf-border);background:var(--uvf-bg);color:var(--uvf-text);transition:var(--uvf-transition)}.uvf-btn:hover:not(:disabled){background:var(--uvf-bg-subtle)}.uvf-btn:disabled{opacity:.5;cursor:not-allowed}.uvf-btn-primary{background:var(--uvf-primary);color:#fff;border-color:var(--uvf-primary)}.uvf-btn-primary:hover:not(:disabled){background:var(--uvf-primary-hover)}.uvf-manual-box{margin-bottom:20px}.uvf-input{width:100%;padding:10px 12px;border:1px solid var(--uvf-border);border-radius:8px;background:var(--uvf-bg);color:var(--uvf-text);font-size:14px;box-sizing:border-box;margin-bottom:8px}.uvf-input:focus{outline:none;border-color:var(--uvf-primary)}.uvf-review-table-wrapper{max-height:280px;overflow-y:auto;margin-bottom:20px;border:1px solid var(--uvf-border);border-radius:8px}.uvf-review-table{width:100%;border-collapse:collapse;font-size:13px}.uvf-review-table th,.uvf-review-table td{padding:10px 12px;text-align:left;border-bottom:1px solid var(--uvf-border)}.uvf-review-table th{background:var(--uvf-bg-subtle);color:var(--uvf-text-muted);font-weight:600}.uvf-review-table tr:last-child td{border-bottom:none}.uvf-remote-mic-trigger{display:inline-flex;align-items:center;gap:6px;background:var(--uvf-bg-subtle);border:1px solid var(--uvf-border);color:var(--uvf-text);font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;cursor:pointer;transition:var(--uvf-transition)}.uvf-remote-mic-trigger:hover{border-color:var(--uvf-primary);background:var(--uvf-bg);transform:translateY(-1px)}.uvf-remote-mic-trigger.paired{border-color:var(--uvf-success);background:#22c55e1f;color:#15803d}.uvf-remote-modal-backdrop{position:fixed;top:0;left:0;width:100vw;height:100vh;background:#0f172ab3;-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}.uvf-remote-modal-card{background:var(--uvf-bg);color:var(--uvf-text);border:1px solid var(--uvf-border);border-radius:20px;padding:28px 24px;max-width:480px;width:100%;box-shadow:0 25px 60px #00000059;display:flex;flex-direction:column;gap:16px;position:relative;animation:uvfFadeIn .25s ease-out}.uvf-remote-header{display:flex;align-items:flex-start;justify-content:space-between}.uvf-remote-title-group{display:flex;gap:12px;align-items:center}.uvf-remote-icon{font-size:32px}.uvf-remote-header h3{margin:0;font-size:18px;font-weight:700}.uvf-remote-sub{margin:4px 0 0;font-size:13px;color:var(--uvf-text-muted)}.uvf-close-btn{background:none;border:none;font-size:18px;color:var(--uvf-text-muted);cursor:pointer;padding:4px 8px;border-radius:6px}.uvf-close-btn:hover{background:var(--uvf-bg-subtle);color:var(--uvf-text)}.uvf-pair-status{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;font-size:13px;font-weight:600}.uvf-pair-status.waiting{background:#f59e0b1f;border:1px solid rgba(245,158,11,.3);color:#b45309}.uvf-pair-status.paired{background:#22c55e26;border:1px solid rgba(34,197,94,.4);color:#166534}.uvf-status-pulse{width:10px;height:10px;border-radius:50%;background:currentColor;animation:uvfPulseDot 1.5s infinite}@keyframes uvfPulseDot{0%{transform:scale(.9);opacity:.8}50%{transform:scale(1.3);opacity:1}to{transform:scale(.9);opacity:.8}}.uvf-qr-display-box{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;background:var(--uvf-bg-subtle);border:1px solid var(--uvf-border);border-radius:14px}.uvf-qr-image{width:220px;height:220px;display:block;border-radius:8px;background:#fff;padding:8px;box-shadow:0 4px 15px #00000014}.uvf-live-mic-banner{margin-top:12px;font-size:12px;color:var(--uvf-success);display:flex;flex-direction:column;align-items:center;gap:4px;font-weight:600}.uvf-live-indicator{background:var(--uvf-success);color:#fff;padding:2px 8px;border-radius:999px;font-size:11px}.uvf-live-transcript-snippet{color:var(--uvf-text);font-style:italic;font-weight:500;background:var(--uvf-bg);padding:6px 12px;border-radius:6px;border:1px solid var(--uvf-border);max-width:100%;word-break:break-word}.uvf-link-section{display:flex;flex-direction:column;gap:6px}.uvf-link-label{font-size:12px;font-weight:600;color:var(--uvf-text-muted)}.uvf-link-row{display:flex;gap:8px}.uvf-link-input{flex:1;padding:8px 12px;font-size:12px;font-family:monospace;background:var(--uvf-bg);border:1px solid var(--uvf-border);border-radius:8px;color:var(--uvf-text)}.uvf-copy-btn{padding:8px 14px;font-size:12px;font-weight:600;border-radius:8px;border:1px solid var(--uvf-border);background:var(--uvf-bg-subtle);color:var(--uvf-text);cursor:pointer}.uvf-copy-btn:hover{background:var(--uvf-bg);border-color:var(--uvf-primary)}.uvf-quick-instructions{font-size:12px;color:var(--uvf-text-muted);line-height:1.5;background:var(--uvf-bg-subtle);padding:10px 14px;border-radius:10px}.uvf-quick-instructions ol{margin:4px 0 0;padding-left:18px}.uvf-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:4px}.uvf-mobile-wrapper{min-height:100vh;width:100%;background:#090e1a;color:#f1f5f9;display:flex;flex-direction:column;font-family:var(--uvf-font-family);box-sizing:border-box}.uvf-mobile-header{padding:16px 20px;background:#0f172a;border-bottom:1px solid rgba(255,255,255,.08);display:flex;align-items:center;justify-content:space-between}.uvf-mobile-brand{display:flex;align-items:center;gap:10px}.uvf-mobile-logo{font-size:26px}.uvf-mobile-title{font-size:16px;font-weight:800;margin:0;color:#fff}.uvf-mobile-subtitle{font-size:11px;color:#94a3b8;display:block}.uvf-mobile-status-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700}.uvf-mobile-status-pill.connected{background:#22c55e33;color:#4ade80;border:1px solid rgba(34,197,94,.4)}.uvf-mobile-status-pill.connecting{background:#f59e0b33;color:#fbbf24;border:1px solid rgba(245,158,11,.4)}.uvf-mobile-status-pill .uvf-dot{width:8px;height:8px;border-radius:50%;background:currentColor}.uvf-mobile-body{flex:1;padding:24px 20px;display:flex;flex-direction:column;gap:20px;max-width:480px;margin:0 auto;width:100%;box-sizing:border-box}.uvf-mobile-question-card{background:#141f36;border:1px solid #1e3a8a;border-radius:18px;padding:20px 18px;box-shadow:0 10px 30px #00000080}.uvf-mobile-card-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}.uvf-mobile-progress-badge{font-size:12px;font-weight:700;color:#38bdf8;background:#38bdf826;padding:2px 8px;border-radius:6px}.uvf-mobile-req-badge{font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px}.uvf-mobile-req-badge.required{background:#ef444426;color:#f87171}.uvf-mobile-req-badge.optional{background:#94a3b826;color:#cbd5e1}.uvf-mobile-prompt-text{font-size:18px;font-weight:700;line-height:1.4;margin:0 0 8px;color:#fff}.uvf-mobile-subtext{font-size:13px;color:#94a3b8;margin:0}.uvf-mobile-transcript-box{background:#0f172a;border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:16px;min-height:90px;display:flex;flex-direction:column}.uvf-mobile-transcript-label{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px}.uvf-mobile-transcript-content{font-size:16px;line-height:1.5}.uvf-mobile-interim{color:#38bdf8;font-style:italic}.uvf-mobile-final{color:#22c55e;font-weight:600}.uvf-mobile-placeholder{color:#475569;font-style:italic}.uvf-mobile-transcript-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.uvf-mobile-tap-edit-btn{background:#3b82f626;color:#60a5fa;border:1px solid rgba(59,130,246,.3);border-radius:6px;padding:3px 8px;font-size:11px;font-weight:700;cursor:pointer;transition:all .15s ease;display:inline-flex;align-items:center;gap:4px}.uvf-mobile-tap-edit-btn:hover{background:#3b82f640;color:#93c5fd;border-color:#3b82f680}.uvf-mobile-edit-container{display:flex;flex-direction:column;gap:8px;width:100%}.uvf-mobile-edit-input{width:100%;background:#1e293b;color:#f8fafc;border:1px solid #3b82f6;border-radius:8px;padding:8px 10px;font-size:15px;line-height:1.4;font-family:inherit;resize:vertical;box-sizing:border-box;outline:none}.uvf-mobile-edit-input:focus{border-color:#60a5fa;box-shadow:0 0 0 2px #3b82f64d}.uvf-mobile-edit-actions{display:flex;justify-content:flex-end;gap:8px}.uvf-mobile-edit-save{background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px 14px;font-size:12px;font-weight:700;cursor:pointer;transition:background .15s ease}.uvf-mobile-edit-save:hover{background:#1d4ed8}.uvf-mobile-edit-cancel{background:#334155;color:#cbd5e1;border:none;border-radius:6px;padding:6px 12px;font-size:12px;font-weight:600;cursor:pointer;transition:background .15s ease}.uvf-mobile-edit-cancel:hover{background:#475569;color:#f1f5f9}.uvf-mobile-error-notice{background:#ef444426;border:1px solid rgba(239,68,68,.3);color:#fca5a5;padding:10px 14px;border-radius:10px;font-size:13px}.uvf-mobile-mic-center{display:flex;flex-direction:column;align-items:center;justify-content:center;margin:10px 0}.uvf-mobile-mic-btn{width:96px;height:96px;border-radius:50%;border:4px solid #2563eb;background:#1e3a8a;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 0 30px #2563eb66;transition:transform .2s,box-shadow .2s;position:relative}.uvf-mobile-mic-btn.listening{border-color:#22c55e;background:#14532d;box-shadow:0 0 45px #22c55eb3;animation:uvfMicPulse 1.2s infinite}@keyframes uvfMicPulse{0%{transform:scale(1)}50%{transform:scale(1.08)}to{transform:scale(1)}}.uvf-mobile-mic-glyph{font-size:40px}.uvf-mobile-mic-hint{margin-top:12px;font-size:14px;font-weight:600;color:#94a3b8}.uvf-mobile-controls{display:flex;gap:12px;justify-content:center}.uvf-mobile-action-btn{flex:1;padding:12px 16px;border-radius:12px;font-size:14px;font-weight:700;cursor:pointer;border:1px solid transparent;transition:background .2s}.uvf-mobile-action-btn.secondary{background:#1e293b;color:#cbd5e1;border-color:#ffffff1a}.uvf-mobile-action-btn.primary{background:#2563eb;color:#fff}.uvf-mobile-lang-row{display:flex;align-items:center;justify-content:center;gap:8px;font-size:12px;color:#94a3b8;margin-top:auto;padding-top:10px}.uvf-mobile-lang-chip{padding:4px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.15);background:#1e293b;color:#cbd5e1;font-size:12px;font-weight:600;cursor:pointer}.uvf-mobile-lang-chip.active{background:#2563eb;color:#fff;border-color:#2563eb}.uvf-active-field{outline:3px solid #3b82f6!important;outline-offset:2px!important;box-shadow:0 0 0 6px #3b82f640,0 4px 12px #3b82f626!important;background-color:#f0f7ff!important;border-color:#3b82f6!important;transition:all .25s cubic-bezier(.4,0,.2,1)!important;animation:uvf-field-glow 2s infinite ease-in-out}.uvf-field-success{outline:3px solid #22c55e!important;outline-offset:2px!important;box-shadow:0 0 0 6px #22c55e4d,0 4px 12px #22c55e33!important;background-color:#f0fdf4!important;border-color:#22c55e!important;transition:all .3s ease!important}.radio-pill-group.uvf-active-field,.radio-card-grid.uvf-active-field,.radio-group.uvf-active-field,.checkbox-grid.uvf-active-field,.radio-pill-group.uvf-field-success,.radio-card-grid.uvf-field-success,.radio-group.uvf-field-success,.checkbox-grid.uvf-field-success{border-radius:12px!important;padding:4px 6px!important;display:inline-flex!important}.uvf-mode-switcher{display:flex;align-items:center;background:#f1f5f9;padding:4px;border-radius:12px;border:1px solid #e2e8f0;gap:4px;margin-bottom:12px}.uvf-mode-pill{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:8px 12px;font-size:13px;font-weight:700;border-radius:9px;border:none;background:transparent;color:#64748b;cursor:pointer;transition:all .15s ease;outline:none}.uvf-mode-pill:hover:not(.active){color:#1e293b;background:#ffffff80}.uvf-mode-pill.active{background:#fff;color:#1d4ed8;box-shadow:0 2px 8px #00000014}.uvf-rapid-banner{background:linear-gradient(135deg,#eff6ff,#e0f2fe);border:1px solid #bfdbfe;border-radius:10px;padding:10px 14px;margin-bottom:12px;display:flex;align-items:center;gap:8px;color:#1e40af;font-size:13px;font-weight:600}@keyframes uvf-field-glow{0%{box-shadow:0 0 0 4px #3b82f633,0 2px 6px #3b82f61a}50%{box-shadow:0 0 0 7px #3b82f659,0 4px 14px #3b82f640}to{box-shadow:0 0 0 4px #3b82f633,0 2px 6px #3b82f61a}}.uvf-inline-mic-wrapper{position:relative;display:flex;align-items:center}.uvf-inline-mic-btn{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;border:1px solid #cbd5e1;background:#fff;color:#475569;cursor:pointer;padding:0;margin-left:8px;transition:all .2s ease;flex-shrink:0}.uvf-inline-mic-btn:hover{background:#f1f5f9;border-color:#94a3b8;color:#1e293b}.uvf-inline-mic-btn.listening{background:#ef4444;border-color:#dc2626;color:#fff;animation:uvf-inline-pulse 1.4s infinite}@keyframes uvf-inline-pulse{0%{box-shadow:0 0 #ef444480}70%{box-shadow:0 0 0 8px #ef444400}to{box-shadow:0 0 #ef444400}}.uvf-voice-command-toast{position:fixed;bottom:84px;right:24px;background:linear-gradient(135deg,#0f172a,#1e293b);color:#f8fafc;padding:10px 18px;border-radius:999px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:8px;box-shadow:0 10px 25px #00000040,0 0 0 1.5px #38bdf866;z-index:100002;animation:uvfToastSlideUp .25s cubic-bezier(.16,1,.3,1);pointer-events:none}@keyframes uvfToastSlideUp{0%{opacity:0;transform:translateY(12px) scale(.95)}to{opacity:1;transform:translateY(0) scale(1)}}.uvf-field-cleared{border-color:#f59e0b!important;box-shadow:0 0 0 3px #f59e0b4d!important;background-color:#fffbeb!important;transition:all .2s ease!important}.uvf-wake-badge{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:700;color:#0369a1;background:#e0f2fe;border:1px solid #bae6fd;padding:3px 8px;border-radius:8px}';
let It = null, ft = null;
function Yi() {
  if (typeof document > "u") return;
  const o = "uvf-injected-styles";
  if (!document.getElementById(o)) {
    const e = document.createElement("style");
    e.id = o, e.textContent = Tr, document.head.appendChild(e);
  }
}
function di(o, e = {}) {
  if (typeof document > "u") return null;
  if (Yi(), !(typeof o == "string" ? document.querySelector(o) : o) && document.readyState === "loading")
    return document.addEventListener("DOMContentLoaded", () => {
      di(o, e);
    }), null;
  ft || (ft = document.createElement("div"), ft.id = "uvf-root-container", document.body.appendChild(ft)), It || (It = ii(ft));
  let t = e.mode || "interview";
  const i = () => {
    const r = {
      form: o,
      mode: t,
      language: e.language || "hi",
      position: e.position || "bottom-right",
      theme: e.theme || "auto",
      autoShowQrOnMic: e.autoShowQrOnMic ?? !0,
      onFieldFilled: e.onFieldFilled,
      onComplete: e.onComplete,
      onError: e.onError
    };
    It.render(ea.createElement(vr, r));
  };
  return i(), {
    destroy: () => {
      It && (It.unmount(), It = null), ft && (ft.remove(), ft = null);
    },
    setMode: (r) => {
      t = r, i();
    }
  };
}
if (typeof window < "u" && typeof customElements < "u" && !customElements.get("voice-form")) {
  class o extends HTMLElement {
    connectedCallback() {
      const n = this.getAttribute("target") || this.getAttribute("form") || this.getAttribute("selector") || "form", t = this.getAttribute("mode") || "interview", i = this.getAttribute("language") || "hi", r = this.getAttribute("position") || "bottom-right", a = this.getAttribute("theme") || "auto";
      this._controller = di(n, {
        mode: t,
        language: i,
        position: r,
        theme: a
      });
    }
    disconnectedCallback() {
      var n, t;
      (t = (n = this._controller) == null ? void 0 : n.destroy) == null || t.call(n);
    }
  }
  customElements.define("voice-form", o);
}
typeof window < "u" && (window.UniversalVoiceForm = window.UniversalVoiceForm || {}, window.UniversalVoiceForm.attach = di, window.UniversalVoiceForm.injectStyles = Yi);
function Lr(o = {}) {
  const {
    onTranscript: e,
    language: n = "en-US",
    continuous: t = !0,
    interimResults: i = !0,
    autoPunctuation: r = !0,
    smartNumbers: a = !0,
    autoRestart: s = !0,
    baseText: c = "",
    disabled: h = !1
  } = o, [u, l] = z(!1), [b, y] = z(!1), [d, f] = z(null), [x, v] = z(c), [m, p] = z(""), [k, T] = z(""), [I, D] = z(c), L = Y(null), C = Y(!1), q = Y(c), K = Y(o);
  K.current = o, Ee(() => {
    c && !q.current && (q.current = c, v(c), D(c));
  }, [c]), Ee(() => {
    y(at.isSupported());
  }, []);
  const ne = _e((j) => {
    const O = j || "";
    q.current = O, v(O), D(O);
  }, []), M = _e(() => {
    q.current = "", v(""), p(""), T(""), D("");
  }, []), pe = _e((j) => {
    const O = q.current ? q.current.trim() : "", B = j ? j.trim() : "";
    return O ? B ? `${O} ${B}` : O : B;
  }, []), Q = _e(() => {
    C.current = !1, l(!1), L.current && L.current.stop();
  }, []), me = _e(() => {
    if (h || !at.isSupported()) {
      at.isSupported() || f("SpeechRecognition API is not supported in this browser.");
      return;
    }
    f(null), Q(), L.current || (L.current = new at()), C.current = !0, l(!0), L.current.start({
      lang: n,
      continuous: t,
      interimResults: i,
      autoPunctuation: r,
      smartNumbers: a,
      autoRestart: s,
      onStart: () => {
        l(!0), C.current = !0;
      },
      onInterimResult: (j) => {
        const O = ge.format(j, {
          autoPunctuation: r,
          smartNumbers: a
        });
        T(O);
        const B = m ? m.trim() : "", H = B ? `${B} ${O}` : O, ie = pe(H);
        D(ie), K.current.onTranscript && K.current.onTranscript(ie, !1);
      },
      onFinalResult: (j) => {
        const O = ge.format(j, {
          autoPunctuation: r,
          smartNumbers: a
        });
        p((B) => {
          const H = B ? `${B.trim()} ${O}` : O, ie = pe(H);
          return D(ie), T(""), K.current.onTranscript && K.current.onTranscript(ie, !0), H;
        });
      },
      onError: (j) => {
        f(j.message || "Speech recognition encountered an error."), j.code === "MIC_PERMISSION_DENIED" && (l(!1), C.current = !1);
      },
      onEnd: () => {
        (!s || !C.current) && (l(!1), C.current = !1);
      }
    });
  }, [
    h,
    n,
    t,
    i,
    r,
    a,
    s,
    m,
    pe,
    Q
  ]), xe = _e(() => {
    C.current ? Q() : me();
  }, [me, Q]);
  return Ee(() => () => {
    C.current = !1, L.current && (L.current.abort(), L.current = null);
  }, []), {
    isListening: u,
    isSupported: b,
    error: d,
    transcript: I,
    interimTranscript: k,
    finalTranscript: m,
    baseText: x,
    startListening: me,
    stopListening: Q,
    toggleListening: xe,
    clearTranscript: M,
    setBaseText: ne,
    setTranscript: D
  };
}
function Rr(o, e = {}) {
  const {
    language: n = "hinglish",
    autoStart: t = !1,
    onFieldFilled: i,
    onComplete: r,
    onError: a,
    onStateChange: s
  } = e, [c, h] = z(P.IDLE), [u, l] = z(null), [b, y] = z(null), [d, f] = z({ current: 0, total: 0 }), [x, v] = z({}), [m, p] = z(!0), k = Y(null), T = Y(e);
  T.current = e, Ee(() => {
    var me, xe;
    if (!o && typeof document > "u") return;
    let M = null;
    if (typeof o == "string" ? M = document.querySelector(o) : o && o.current ? M = o.current : o && typeof o == "object" && (M = o), !M) return;
    const pe = M.nodeType ? { type: "html", element: M } : M, Q = new Ai({ language: n });
    k.current = Q, Q.on("stateChange", (j) => {
      h(j), s == null || s(j);
    }), Q.on("question", ({ field: j, question: O }) => {
      y(j), l(O), Q.session && f({
        current: Q.session.currentFieldIndex + 1,
        total: Q.session.fields.length
      });
    }), Q.on("fieldCompleted", ({ field: j, value: O }) => {
      var B, H, ie, J;
      v((ae) => ({
        ...ae,
        [j.name || j.id]: O
      })), (H = (B = T.current).onFieldFilled) == null || H.call(B, j.id, O, j), j.name && j.name !== j.id && ((J = (ie = T.current).onFieldFilled) == null || J.call(ie, j.name, O, j));
    }), Q.on("complete", (j) => {
      var O, B;
      (B = (O = T.current).onComplete) == null || B.call(O, j);
    }), Q.on("error", (j) => {
      var O, B;
      (B = (O = T.current).onError) == null || B.call(O, j);
    });
    try {
      const j = Q.initialize(pe, { language: n });
      f({ current: 1, total: j.fields.length }), t && Q.start();
    } catch (j) {
      (xe = (me = T.current).onError) == null || xe.call(me, j);
    }
    return () => {
      Q.destroy(), k.current = null;
    };
  }, [o, n, t]);
  const I = _e(() => {
    k.current && (c === P.PAUSED ? k.current.resume() : k.current.start());
  }, [c]), D = _e(() => {
    var M;
    (M = k.current) == null || M.stop();
  }, []), L = _e(() => {
    var M;
    (M = k.current) == null || M.pause();
  }, []), C = _e(() => {
    var M;
    (M = k.current) == null || M.resume();
  }, []), q = _e(() => {
    k.current && b && k.current._speakFieldQuestion(b);
  }, [b]), K = _e(() => {
    var M;
    if ((M = k.current) != null && M.session) {
      const pe = k.current.session.getActiveField();
      pe && !pe.required && (k.current.session.setFieldSkipped(pe.id), k.current.session.nextField(), k.current._runTurn());
    }
  }, []), ne = _e((M, pe) => {
    var Q;
    if ((Q = k.current) != null && Q.session) {
      const me = k.current.session.fields.find(
        (xe) => xe.id === M || xe.name === M
      );
      me && me.element && (Ae.fill(me.element, pe, me), k.current.manualInputFallback(me.id, pe), v((xe) => ({ ...xe, [me.name || me.id]: pe })));
    }
  }, []);
  return {
    start: I,
    stop: D,
    pause: L,
    resume: C,
    repeat: q,
    skip: K,
    setAnswer: ne,
    state: c,
    isListening: c === P.LISTENING,
    isSpeaking: c === P.SPEAKING,
    currentQuestion: u,
    currentField: b,
    progress: d,
    answers: x,
    isSupported: m
  };
}
export {
  V as AnswerProcessor,
  dn as CG_DISTRICTS,
  ye as CONFIDENCE_LEVELS,
  bi as ConfidenceManager,
  P as ENGINE_STATES,
  _r as FALLBACK_TEMPLATES,
  Fn as FIELD_DICTIONARY,
  ai as FieldClassifier,
  Ht as FieldValidator,
  gi as FormDetector,
  Ai as FormEngine,
  Ae as FormFiller,
  na as FormNotFoundError,
  Hn as FormSession,
  Ze as HTMLFormDetector,
  xr as InlineVoiceInput,
  Sa as LanguageManager,
  _a as MultiTabManager,
  Nt as ONES_DICTIONARY,
  ua as POLICE_VOCABULARY,
  ln as PROMPT_TEMPLATES,
  oa as PUNCTUATION_MAP,
  qe as PoliceLexicon,
  Aa as ProgressBar,
  Ia as QuestionDisplay,
  Me as QuestionGenerator,
  gt as RemoteMicBridge,
  yr as RemoteMicModal,
  Cr as RemoteMicView,
  Ca as ReviewScreen,
  Un as SCALES_DICTIONARY,
  Nr as SELECT_TEMPLATES,
  E as SEMANTIC_TYPES,
  En as SPEECH_LOCALES,
  zn as SUBTEXT_TEMPLATES,
  Ar as SUPPORTED_LANGUAGES,
  un as SYSTEM_MESSAGES,
  Ta as SpeechAdapter,
  ge as SpeechFormatter,
  at as SpeechToText,
  jn as TENS_DICTIONARY,
  Sn as TextToSpeech,
  Re as VALIDATION_ERRORS,
  oe as VOICE_COMMANDS,
  kt as VoiceCommandHandler,
  vr as VoiceForm,
  Ir as VoiceFormField,
  Na as VoiceInputButton,
  di as attach,
  vr as default,
  Yi as injectStyles,
  Rr as useVoiceForm,
  Lr as useVoiceInput
};
