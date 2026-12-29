import type { FormCDocument, EditorSectionId } from '../types/formC';

export const FSSAI_KIND_OF_BUSINESS_PRESETS = [
  'Trade/Retail - Retailer',
  'Trade/Retail - Wholesaler',
  'Trade/Retail - Distributor',
  'Trade/Retail - Supplier',
  'Food Services - Restaurants',
  'Food Services - Petty Retailer of snacks/tea shops',
  'Food Services - Club/Canteen',
  'Food Services - Caterer',
  'Food Services - Hotel',
  'Manufacturer - General Manufacturing',
  'Manufacturer - Repacker',
  'Manufacturer - Relabeller',
  'Storage - Except Controlled Atmosphere and Cold',
  'Storage - Cold/Refrigerated',
  'Transporter',
  'Importer',
  'E-Commerce',
];

export const LICENSE_CATEGORY_PRESETS = [
  'State License',
  'Central License',
  'Registration',
];

export const ISSUING_AUTHORITY_PRESETS = [
  'State Licensing Authority',
  'Central Licensing Authority',
  'Registering Authority',
];

export const HISTORY_TYPE_PRESETS = [
  'New',
  'Renewal',
  'Modification',
  'Modification*',
];

export const PHOTO_ID_PRESETS = [
  'Pan Card',
  'Aadhaar Card',
  'Voter ID Card',
  'Driving License',
  'Passport',
  'Senior Citizen Card',
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const FSSAI_PRODUCT_CATEGORIES = [
  '01 - Dairy products and analogues, excluding products of food category 2.0',
  '02 - Fats and oils, and fat emulsions',
  '03 - Edible ices, including sherbet and sorbet',
  '04 - Fruits and vegetables (including mushrooms and fungi, roots and tubers, pulses and legumes, and aloe vera), seaweeds, and nuts and seeds',
  '05 - Confectionery',
  '06 - Cereals and cereal products, derived from cereal grains, from roots and tubers, pulses, legumes and pith or soft core of palm tree',
  '07 - Bakery products',
  '08 - Meat and meat products including poultry and game',
  '09 - Fish and fish products, including molluscs, crustaceans, and echinoderms',
  '10 - Eggs and egg products',
  '11 - Sweeteners, including honey',
  '12 - Salts, spices, soups, sauces, salads and protein products',
  '13 - Foodstuffs intended for particular nutritional uses',
  '14 - Beverages, excluding dairy products',
  '15 - Ready-to-eat savouries',
  '16 - Prepared Foods',
  '18 - Indian Sweets and Indian Snacks & Savouries products',
  '99 - Substances added to food',
];

export const EDITOR_SECTIONS: {
  id: EditorSectionId;
  label: string;
  shortLabel: string;
  page: number;
  description: string;
}[] = [
  {
    id: 'form-c',
    label: 'Form C Details',
    shortLabel: 'Form C',
    page: 1,
    description: 'Header, license number, addresses, business kind & officer',
  },
  {
    id: 'notes',
    label: 'Notes & Contacts',
    shortLabel: 'Notes',
    page: 2,
    description: 'Annual fee instructions & FoSCoS masked contact details',
  },
  {
    id: 'products',
    label: 'Product Annexure',
    shortLabel: 'Products',
    page: 3,
    description: 'Food product categories table',
  },
  {
    id: 'history',
    label: 'License History',
    shortLabel: 'History',
    page: 4,
    description: 'Issued dates, fee paid ledger & compliance notes',
  },
  {
    id: 'non-form-c',
    label: 'Non-Form C Annexure',
    shortLabel: 'Non-Form C',
    page: 5,
    description: 'Person in charge & Form IX responsible person details',
  },
  {
    id: 'conditions',
    label: 'Condition of License',
    shortLabel: 'Conditions',
    page: 6,
    description: '14 mandatory FBO operating conditions',
  },
  {
    id: 'other-conditions',
    label: 'Other Condition',
    shortLabel: 'Other',
    page: 7,
    description: '7 additional conditions & oil/flour sub-items',
  },
];

export function createDefaultSpecimen(): FormCDocument {
  return {
    formTitle: 'Form C',
    governmentLine: 'Government of West Bengal',
    departmentLine: 'Department of Health and Family Welfare',
    authorityLine: 'Food Safety and Standards Authority of India',
    actLine: 'License under FSS Act, 2006',

    licenseNumber: '12826015000118',
    licenseCategoryShort: '(State License)',

    licenseeName: 'M/S AAROGYA',
    registeredOfficeAddress:
      'Vill- Bajkul ; Post - Kismat Bajkul PS - Bhupatinagar Dist - East Midnapore State - West Bengal Land mark - Bajkul Post office, Purba Medinipur, West Bengal-721655',
    authorizedPremisesAddress:
      'Vill- Bajkul ; Post - Kismat Bajkul PS - Bhupatinagar Dist - East Midnapore State - West Bengal Land mark - Bajkul Post office, BHAGWANPUR-I, Purba Medinipur, West Bengal-721655',
    kindOfBusiness: 'Trade/Retail - Retailer',
    categoryOfLicense: 'State License',
    legalGrantClause:
      'This license is granted under and is subject to the provisions of FSS Act, 2006 all of which must be complied with by the licensee. / यह अनुज्ञप्ति खाद्य सुरक्षा और मानक अधिनियम, 2006 के अधीन अनुदत्त की गई और वह अधिनियम के उपबंधो के अध्याधीन है जिनका अनुज्ञप्तिधारी द्वारा अवश्य पालन किया जाना चाहिए।',

    place: 'Purba Medinipur',
    issuedOn: '11-08-2026',
    feePaidUpto: '10-08-2027',
    feePaidUptoSuffix: '(For details, refer Annexure)',
    officerDate: '11-08-2026',
    officerTime: '13:36:00',
    officerUserId: '106923',
    officerVerifiedMobile: '94XXXXXX12',

    annexuresList: [
      'Product Annexure',
      'License History Annexure',
      'Non-Form C Annexure',
      'Conditions Of License',
    ],
    qrHeading: "To download 'Food Safety Connect' App, Scan the below QR",

    note1:
      "To keep your License in active status, it is mandatory to pay the annual fee before due date i.e 'Fee paid upto date above'. Kindly login into FSSAI's Food Safety Compliance System ( https://foscos.fssai.gov.in ) with your user id and password for pay the annual fee any time or call us at 1800112100 for any clarification.",
    note2:
      'This License is only to commence or carry on food businesses and not for any other purpose.',
    note3:
      "This is computer generated license and doesn't require any signature or stamp by authority.",
    commEmail1: 'lexxxxxxxxxxxxxxxxxxxxxcom',
    commEmail2: 'lexxxxxxxxxxxxxxxxxxxxxcom',
    commMobile1: '89xxxxx375',
    commMobile2: '89xxxxx375',
    note4Suffix: 'To update these details, visit FoSCoS portal.',

    productAnnexureTitle: 'Product Annexure',
    products: [
      {
        id: 'prod-1',
        slNo: 1,
        category: '13 - Foodstuffs intended for particular nutritional uses',
      },
    ],

    historyAnnexureTitle: 'License History Annexure',
    history: [
      {
        id: 'hist-1',
        issuedOn: '11-08-2026',
        feePaidOn: '11-08-2026',
        feePaidUpto: '10-08-2027',
        feePaid: '5000 INR',
        type: 'New',
        issuingAuthority: 'State Licensing Authority',
      },
    ],
    historyNotes: [
      "To keep your License in active status, it is mandatory to pay the annual fee before due date i.e 'Fee paid upto date above'. Kindly login into FSSAI's Food Safety Compliance System ( https://foscos.fssai.gov.in ) with your user id and password for pay the annual fee any time or call us at 1800112100 for any clarification.",
      'Non-payment of annual fee before the due date shall result in suspension of the license. To revoke the suspension, payment within 180 days of the due date may be accepted, subject to applicable penalties as specified by Food Authority. Where the fee remains unpaid beyond 180 days, the license shall be deemed cancelled and a fresh application for license shall be required.',
      'Any food business activity carried out during such suspension period shall be deemed non-compliant of the provision of the FSS Act, 2006 and the regulations shall attract subsequent action including penalty under the FSS Act, 2006',
      'In the event of closure of business, the food business operator shall, within thirty days from the date of such closure, surrender the registration certificate by login into FSSAI\'s Food Safet Compliance System(https://foscos.fssai.gov.in ) with your user id and password.',
      'Modification* (if any) denotes the change in the Authority. Issuing Authority mentioned along with Modification* is the Jurisdictional Authority with effect from the date of issuance of modified license.',
    ],

    nonFormCAnnexureTitle: 'Non-Form C Annexure',
    personInCharge: {
      name: 'MANMAY SAMANTA',
      qualification: '12TH PASS',
      contactNo: '8910790375',
      mobileNo: '8910790375',
      emailId: 'legalsuccessindia@gmail.com',
      address:
        'Vill- Bajkul ; Post - Kismat Bajkul PS - Bhupatinagar Dist - East Midnapore State - West Bengal Land mark - Bajkul Post office',
      state: 'West Bengal',
      district: 'Purba Medinipur',
      pinCode: '721655',
      photoIdCard: 'Pan Card',
      photoIdNo: 'IKYPS0888E',
      photoIdExpiryDate: 'N/A',
      fostacNo: 'Not Provided',
    },
    sameAsPersonInCharge: true,
    responsiblePerson: {
      name: 'MANMAY SAMANTA',
      qualification: '12TH PASS',
      contactNo: '8910790375',
      mobileNo: '8910790375',
      emailId: 'legalsuccessindia@gmail.com',
      address:
        'Vill- Bajkul ; Post - Kismat Bajkul PS - Bhupatinagar Dist - East Midnapore State - West Bengal Land mark - Bajkul Post office',
      state: 'West Bengal',
      district: 'Purba Medinipur',
      pinCode: '721655',
      photoIdCard: 'Pan Card',
      photoIdNo: 'IKYPS0888E',
      photoIdExpiryDate: 'N/A',
    },
    nonFormCOfficerPlace: 'Purba Medinipur',
    nonFormCIssuedOn: '11-08-2026',
    nonFormCOfficerDateTime: '11-08-2026 13:36:00',
    nonFormCOfficerUserId: '106923',
    nonFormCOfficerMobile: '94XXXXXX12',
    nonFormCNote:
      'Any change in above details shall be immediately communicated to authorities. You can apply for modification of license for updation of details without any cost through Food Safety Compliance System (https://foscos.fssai.gov.in )',

    conditionsTitle: 'Condition of License',
    conditionsIntro:
      'All Food Business operators shall ensure that the following conditions are complied with at all times during the course of its Food Business.',
    conditionsHeading: 'Food Business Operators Shall:',
    conditionsList: [
      'Display a true copy of the license granted in Form C shall at all time at a prominent place in the premises.',
      'Give necessary access to licensing authorities or their authorized personnel to the premises.',
      'Inform authorities about any change or modifications in activities.',
      'Employ at least one technical person to supervise the production process. The person supervising the production process shall possess at least a degree in science with Chemistry/ Bio-chemistry/ Food and nutrition/ Microbiology or a degree or diploma in Food Technology/ Dairy Technology/ Dairy Microbiology/ Dairy chemistry/ Dairy engineering/ Oil technology/ Veterinary science / Hotel management & Catering technology or any degree or diploma in any other discipline related to the specific requirement of the business from a recognized university or institute or equivalent.',
      'Furnish periodic annual return 1st April to 31 st March, with in 31 st May of each year. For collection/ handling/manufacturing of milk and milk product half yearly return also to be furnished as specified.',
      'Ensure that no product other than the product indicated in the license /registration is produced in the unit.',
      "Maintain factory's sanitary and hygienic standards and workers hygiene as specified in the schedule-4 according to the category of food business.",
      'Maintain daily records of production, raw materials utilization and sales separately.',
      'Ensure that the source and standards of raw material used are of optimum quality.',
      'Food business operator shall not manufacture , store or expose for sale or permit the sale of any article of food in any premises not effectively separated to the satisfaction of the licensing authority from any privy, urine, sullage ,drain or place of storage of foul and waste matter',
      'Ensure clean-in-place system (whatever necessary) for regular cleaning of machine & equipment.',
      'Ensure testing of relevant chemical and/or microbiological contaminants in food products in accordance with these regulation as frequency as required on the basis of historical data and risk assessment to ensure production and delivery of safe food through own or NABLaccredited/ FSSAI recognized labs atleast once in six month.',
      'Ensure that as much as possible the required temperature shall be maintained throughout the supply chain from the place of procurement or sourcing till it reaches the end consumer including chilling, transportation, storage etc.',
      'The Manufacturer/ Importer/ Distributer shall buy and sell food products only from, or to , licensed / registered vendors and maintain record thereof.',
    ],

    otherConditionsTitle: 'Other Condition',
    otherConditionsList: [
      'Proprietors of hotels, restaurants and other food stalls who sell or expose for sale savouries, sweets or other article of food shall put up a notice board containing separates lists of the articles which have been cooked in ghee, edible oil, vanaspati and other fats for the information of the intending purchasers.',
      'Food business operator selling cooked or prepared food shall display a notice board containing the nature of articles being exposed for sale.',
      'Every manufacturer (including ghani operator) or wholesale dealer in butter ,ghee ,vanaspti ,edible oils, solvent extracted oil, de oiled meal, edible flour and any other fats shall maintain a register showing the quantity of manufactured, received or sold, nature of oil seed used and quantity of de oiled meal and edible flour used etc. as applicable and the destination of each consignment of the substances sent out from his factory or place of business, and shall present such register for inspection whenever required to do so by the licensing authority.',
      'No producer or manufacturer or vegetable oil ,edible oil and their products shall be eligible for license under this act ,unless he has own laboratory facility for analytical testing of samples',
      "Every sale and movement of stocks of solvents- extracted oil ,'semi refined' or 'raw grade I' , edible groundnut flour or edible coconut flour ,or both by the producer shall be a sale or movement of stocks directly to a registered user and not to any other person ,and no such sale or movement shall be effected through any third party.",
      'Every quantity of solvent-extracted oil ,edible groundnut flour or edible coconut flour ,or both purchased by a registered user shall be used by him in his own factory entirely for the purpose intended and shall not be re-sold or otherwise transferred to any other person :\nProvided that nothing in this sub-clause shall apply to the sale or movement of the following:-',
      'No food business operator shall sell or distribute or offer for sale or dispatch or deliver to any person for purpose of sale any edible oil which is not packed, marked and labeled in the manner specified in the regulations unless specifically exempted from this condition vide notification in the official Gazette issued in the public interest by food safety commissioners in specific circumstances and for a specific period and for reason to be recorded in writing.',
    ],
    otherCondition6SubItems: [
      'Karanjia oil',
      'Kusum oil',
      'Mahua oil',
      'Neem oil',
      'Tamarind seed oil',
      'Edible groundnut flour bearing the I.S.I certification mark',
      'Edible coconut flour bearing the I.S.I certification mark',
    ],
  };
}
