/**
 * FieldDictionary (MOD-UND-02)
 * Comprehensive deterministic dictionary of synonyms, tokens, and multi-word phrases
 * covering English, Hindi (Devanagari), and Hinglish across all canonical semantic types.
 */

export const SEMANTIC_TYPES = Object.freeze({
  PERSON_FULL_NAME: 'PERSON_FULL_NAME',
  PERSON_FIRST_NAME: 'PERSON_FIRST_NAME',
  PERSON_LAST_NAME: 'PERSON_LAST_NAME',
  FATHER_NAME: 'FATHER_NAME',
  MOTHER_NAME: 'MOTHER_NAME',
  SPOUSE_NAME: 'SPOUSE_NAME',
  DATE_OF_BIRTH: 'DATE_OF_BIRTH',
  AGE: 'AGE',
  GENDER: 'GENDER',
  PHONE_MOBILE: 'PHONE_MOBILE',
  EMAIL_ADDRESS: 'EMAIL_ADDRESS',
  STREET_ADDRESS: 'STREET_ADDRESS',
  CITY: 'CITY',
  STATE: 'STATE',
  POSTAL_PINCODE: 'POSTAL_PINCODE',
  GOVT_ID_AADHAAR: 'GOVT_ID_AADHAAR',
  GOVT_ID_PAN: 'GOVT_ID_PAN',
  FREEFORM_NOTES: 'FREEFORM_NOTES',
  MULTI_SELECT_TAGS: 'MULTI_SELECT_TAGS',
  FILE_ATTACHMENT: 'FILE_ATTACHMENT',
  GENERIC_SELECT: 'GENERIC_SELECT',
  GENERIC_CONFIRMATION: 'GENERIC_CONFIRMATION',
  GENERIC_TEXT: 'GENERIC_TEXT'
});

export const FIELD_DICTIONARY = Object.freeze({
  [SEMANTIC_TYPES.FATHER_NAME]: {
    exactTokens: [
      'father',
      'fathers',
      'fathername',
      'fathersname',
      'father_name',
      'fathers_name',
      'pita',
      'pitaji',
      'pitakanaam',
      'pita_ka_naam',
      'walid'
    ],
    phrases: [
      "father's name",
      'father name',
      'fathers name',
      'pita ka naam',
      'pitaji ka naam',
      'पिता का नाम',
      'पिता'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.MOTHER_NAME]: {
    exactTokens: [
      'mother',
      'mothers',
      'mothername',
      'mothersname',
      'mother_name',
      'mothers_name',
      'mata',
      'maata',
      'mataji',
      'matakanaam',
      'mata_ka_naam',
      'valida'
    ],
    phrases: [
      "mother's name",
      'mother name',
      'mothers name',
      'mata ka naam',
      'maata ka naam',
      'माता का नाम',
      'माता'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.SPOUSE_NAME]: {
    exactTokens: [
      'spouse',
      'spousename',
      'spouse_name',
      'husband',
      'wife',
      'pati',
      'patni',
      'jeevansathi',
      'shohar',
      'begum'
    ],
    phrases: [
      'spouse name',
      "husband's name",
      "wife's name",
      'husband name',
      'wife name',
      'pati ka naam',
      'patni ka naam',
      'पति का नाम',
      'पत्नी का नाम'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.PERSON_FIRST_NAME]: {
    exactTokens: [
      'firstname',
      'first_name',
      'fname',
      'pehla_naam',
      'givenname',
      'forename'
    ],
    phrases: [
      'first name',
      'given name',
      'forename',
      'pehla naam',
      'पहला नाम'
    ],
    negativeTokens: ['father', 'mother', 'spouse', 'husband', 'wife', 'last', 'sur', 'pita', 'mata', 'middle']
  },

  [SEMANTIC_TYPES.PERSON_LAST_NAME]: {
    exactTokens: [
      'lastname',
      'last_name',
      'lname',
      'surname',
      'familyname',
      'family_name',
      'upnaam',
      'aakhri_naam'
    ],
    phrases: [
      'last name',
      'sur name',
      'surname',
      'family name',
      'upnaam',
      'aakhri naam',
      'उपनाम',
      'आखिरी नाम'
    ],
    negativeTokens: ['father', 'mother', 'spouse', 'husband', 'wife', 'first', 'pehla', 'pita', 'mata']
  },

  [SEMANTIC_TYPES.PERSON_FULL_NAME]: {
    exactTokens: [
      'name',
      'fullname',
      'full_name',
      'applicantname',
      'applicant_name',
      'candidatename',
      'candidate_name',
      'customername',
      'customer_name',
      'studentname',
      'student_name',
      'personname',
      'person_name',
      'naam',
      'poora_naam',
      'pooranaam',
      'puranaam'
    ],
    phrases: [
      'full name',
      'applicant name',
      'candidate name',
      'customer name',
      'student name',
      'your name',
      'person name',
      'poora naam',
      'apna naam',
      'pura naam',
      'पूरा नाम',
      'नाम'
    ],
    negativeTokens: [
      'father',
      'mother',
      'spouse',
      'husband',
      'wife',
      'pita',
      'mata',
      'pati',
      'patni',
      'first',
      'last',
      'sur',
      'middle',
      'company',
      'school',
      'college',
      'institute',
      'user',
      'org',
      'file',
      'court',
      'न्यायालय',
      'courtname',
      'accused',
      'आरोपी',
      'accusedname',
      'investigator',
      'विवेचक',
      'io',
      'officer',
      'अधिकारी',
      'witness',
      'गवाह',
      'victim',
      'पीड़ित',
      'hospital',
      'अस्पताल',
      'bank',
      'बैंक',
      'shop',
      'दुकान',
      'doctor',
      'वकील',
      'advocate',
      'judge'
    ]
  },

  [SEMANTIC_TYPES.DATE_OF_BIRTH]: {
    exactTokens: [
      'dob',
      'dateofbirth',
      'date_of_birth',
      'birthdate',
      'birth_date',
      'bday',
      'birthday',
      'janamtithi',
      'janam_tithi',
      'janamdin',
      'janam_din'
    ],
    phrases: [
      'date of birth',
      'birth date',
      'birth day',
      'birthday',
      'janam tithi',
      'janam din',
      'dob',
      'जन्म तिथि',
      'जन्मदिन'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.AGE]: {
    exactTokens: [
      'age',
      'umar',
      'umr',
      'aayu',
      'varsh'
    ],
    phrases: [
      'age in years',
      'your age',
      'umar',
      'aayu',
      'उम्र',
      'आयु'
    ],
    negativeTokens: ['agent', 'percentage', 'coverage']
  },

  [SEMANTIC_TYPES.GENDER]: {
    exactTokens: [
      'gender',
      'sex',
      'biologicalsex',
      'biological',
      'ling',
      'linga'
    ],
    phrases: [
      'gender',
      'select gender',
      'biological sex',
      'biologicalsex',
      'sex',
      'ling',
      'लिंग'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.PHONE_MOBILE]: {
    exactTokens: [
      'phone',
      'mobile',
      'mob',
      'telephone',
      'contact',
      'contactnumber',
      'contactno',
      'contact_number',
      'contact_no',
      'cell',
      'cellphone',
      'whatsapp',
      'whatsappnumber',
      'phonenumber',
      'phone_number',
      'mobile_number',
      'mobileno',
      'mobile_no',
      'doorbhash'
    ],
    phrases: [
      'mobile number',
      'phone number',
      'contact number',
      'contact no',
      'mobile no',
      'phone no',
      'whatsapp number',
      'cell phone',
      'telephone number',
      'मोबाइल नंबर',
      'फ़ोन नंबर',
      'दूरभाष'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.EMAIL_ADDRESS]: {
    exactTokens: [
      'email',
      'e_mail',
      'emailaddress',
      'email_address',
      'emailid',
      'email_id',
      'mail',
      'mailid'
    ],
    phrases: [
      'email address',
      'email id',
      'e-mail',
      'email',
      'mail id',
      'इमेल',
      'ईमेल'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.STREET_ADDRESS]: {
    exactTokens: [
      'address',
      'street',
      'streetaddress',
      'street_address',
      'addressline',
      'address_line1',
      'address_line2',
      'addressline1',
      'addressline2',
      'residentialaddress',
      'permanentaddress',
      'currentaddress',
      'patta',
      'pata',
      'makaan'
    ],
    phrases: [
      'street address',
      'permanent address',
      'residential address',
      'home address',
      'postal address',
      'current address',
      'address line',
      'पता',
      'आवासीय पता',
      'घर का पता'
    ],
    negativeTokens: ['email', 'ip', 'mac']
  },

  [SEMANTIC_TYPES.CITY]: {
    exactTokens: [
      'city',
      'town',
      'district',
      'dist',
      'shahar',
      'shehar',
      'jila',
      'zilla',
      'nagarpalika'
    ],
    phrases: [
      'city',
      'town',
      'district',
      'shahar',
      'shehar',
      'jila',
      'शहर',
      'ज़िला',
      'जिला'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.STATE]: {
    exactTokens: [
      'state',
      'province',
      'region',
      'rajya',
      'prant'
    ],
    phrases: [
      'state',
      'province',
      'select state',
      'rajya',
      'राज्य',
      'प्रान्त'
    ],
    negativeTokens: ['statement', 'united']
  },

  [SEMANTIC_TYPES.POSTAL_PINCODE]: {
    exactTokens: [
      'pincode',
      'pin_code',
      'pin',
      'postalcode',
      'postal_code',
      'zip',
      'zipcode',
      'zip_code'
    ],
    phrases: [
      'pin code',
      'pincode',
      'postal code',
      'zip code',
      'पिन कोड',
      'पिनकोड'
    ],
    negativeTokens: ['pinned', 'pinpoint']
  },

  [SEMANTIC_TYPES.GOVT_ID_AADHAAR]: {
    exactTokens: [
      'aadhaar',
      'aadhar',
      'uid',
      'uidai',
      'aadhaarnumber',
      'aadharno',
      'aadhaar_no',
      'aadhar_number',
      'aadhaar_card'
    ],
    phrases: [
      'aadhaar number',
      'aadhar number',
      'aadhaar card',
      'aadhar card',
      'आधार कार्ड',
      'आधार नंबर',
      'आधार'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.GOVT_ID_PAN]: {
    exactTokens: [
      'pan',
      'pancard',
      'pan_card',
      'pannumber',
      'pan_number',
      'pan_no'
    ],
    phrases: [
      'pan number',
      'pan card',
      'pan no',
      'पैन कार्ड',
      'पैन नंबर'
    ],
    negativeTokens: ['panel', 'pantry', 'span', 'japan', 'company']
  },

  [SEMANTIC_TYPES.FREEFORM_NOTES]: {
    exactTokens: [
      'notes',
      'remarks',
      'comments',
      'description',
      'feedback',
      'message',
      'instructions',
      'details',
      'suggestion',
      'vivaran',
      'sandesh',
      'tippani',
      'sujhav',
      'freeform',
      'essay',
      'about'
    ],
    phrases: [
      'additional notes',
      'freeform text',
      'your message',
      'feedback',
      'description',
      'remarks',
      'comments',
      'tell us about yourself',
      'टिप्पणी',
      'विवरण',
      'सुझाव',
      'संदेश'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.MULTI_SELECT_TAGS]: {
    exactTokens: [
      'tags',
      'skills',
      'hobbies',
      'categories',
      'interests',
      'pills',
      'chips',
      'technologies'
    ],
    phrases: [
      'select tags',
      'add tags',
      'skills',
      'choose skills',
      'tags',
      'hobbies',
      'interests',
      'टैग',
      'कौशल'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.FILE_ATTACHMENT]: {
    exactTokens: [
      'resume',
      'document',
      'file',
      'attachment',
      'upload',
      'photo',
      'signature',
      'dastavej',
      'cv',
      'pdf'
    ],
    phrases: [
      'upload file',
      'attach resume',
      'upload document',
      'choose file',
      'upload photo',
      'दस्तावेज़',
      'फ़ाइल'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.GENERIC_CONFIRMATION]: {
    exactTokens: [
      'terms',
      'agree',
      'consent',
      'accept',
      'subscribe',
      'newsletter',
      'confirm',
      'declaration'
    ],
    phrases: [
      'terms and conditions',
      'i agree',
      'terms & conditions',
      'accept terms',
      'subscribe to newsletter',
      'declaration',
      'नियम और शर्तें'
    ],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.GENERIC_SELECT]: {
    exactTokens: ['select', 'choice', 'dropdown', 'option', 'category'],
    phrases: ['select option', 'choose', 'chunein', 'चुनें'],
    negativeTokens: []
  },

  [SEMANTIC_TYPES.GENERIC_TEXT]: {
    exactTokens: ['text', 'description', 'notes', 'comments', 'remarks', 'other'],
    phrases: ['other details', 'comments', 'remarks', 'विवरण'],
    negativeTokens: []
  }
});
