/* Hindi for the home page, the 404 page and the admission-success page (keys hm_*).
   main.js merges window.KB_I18N_EXTRA into its dictionaries at the first applyLanguage call.
   Every en value is the English the page shows now, so English mode does not change.
   pageNotFound has no hm_ prefix: the 404 heading already carried data-i18n="pageNotFound",
   which main.js never defined. */
(function (X) {
  Object.assign(X.en, {
    hm_letter_open: "<span data-i18n=\"principalWelcome\">Welcome to</span> <span class=\"js-school-name\">Kheema Bisht Inter College</span>.",
    /* home: hero and quick information */
    hm_hero_apply: "Apply / Enquire",
    hm_qi_classes: "Nursery to XII",
    hm_qi_board: "Uttarakhand Board (UBSE), NCERT-based — English & Hindi medium",

    /* home: why choose us */
    hm_why_streams_para: "A complete path from nursery to senior secondary, with <strong>Science (PCM &amp; PCB)</strong> and <strong>Arts</strong> streams in Class 11 &amp; 12, plus free after-school coaching for Class 10 and 12 board students.",

    /* home: academic excellence (hall of fame) */
    hm_fame_para: "Our students have consistently placed in the <strong class=\"hl-mist\">state top 25 merit list of the Uttarakhand Board</strong> every single year. The school has been honoured with the prestigious <strong class=\"hl-brass\">Pandit Deen Dayal Upadhyay Shaikshik Utkrishtata Puraskar</strong> (Academic Excellence Award) multiple times — a state-level recognition awarded by the Uttarakhand Government to schools that demonstrate outstanding board exam performance.",
    hm_fact_pass: "Pass Result — Class 10 & 12, 2026",
    hm_fact_placements: "Placements",
    hm_fact_top25: "In State Top 25, Last 4 Years",
    hm_fact_every_year: "Every Year",
    hm_fact_both: "Without Exception, HS & Inter Both",
    hm_fact_award: "Pt. Deen Dayal Upadhyay Award",
    hm_fact_award_sub: "State Academic Excellence — Multiple Times",

    /* home: merit lists */
    hm_merit_badge: "UK Board Merit",
    hm_merit_inter: "Intermediate (Class XII)",
    hm_new: "NEW",
    hm_session_2025_26: "Session 2025–26",
    hm_session_2024_25: "Session 2024–25",
    hm_session_2023_24: "Session 2023–24",
    hm_session_2022_23: "Session 2022–23",
    hm_rank_7: "7th in State",
    hm_rank_8: "8th in State",
    hm_rank_11: "11th in State",
    hm_rank_12: "12th in State",
    hm_rank_14: "14th in State",
    hm_rank_17: "17th in State",
    hm_rank_19: "19th in State",
    hm_rank_20: "20th in State",
    hm_rank_22: "22nd in State",
    hm_rank_23: "23rd in State",
    hm_rank_24: "24th in State",
    hm_rank_25: "25th in State",

    /* 404 */
    pageNotFound: "Page Not Found",
    hm_404_lede: "The page you're looking for doesn't exist or has been moved. Please return to our home page or explore other sections.",
    hm_404_home: "Back to Home",
    hm_404_contact: "Contact Us",
    hm_404_links: "Useful Links",
    hm_404_about_title: "About Us",
    hm_404_about_text: "Learn more about our school's mission, vision, and values.",
    hm_404_about_btn: "About Page",
    hm_404_adm_title: "Admissions",
    hm_404_adm_text: "Interested in joining our school? Learn about our admission process.",
    hm_404_adm_btn: "Apply Now",
    hm_404_touch_title: "Get in Touch",
    hm_404_touch_text: "Have questions? Contact our team for more information.",
    hm_404_touch_btn: "Contact Page",

    /* admission success: what happens next */
    hm_ok_step1_title: "We call or WhatsApp you",
    hm_ok_step1_text: "Within 24 hours on school days, our admissions team will reach out on the number you shared to answer your questions and suggest the best time to visit.",
    hm_ok_step2_title: "Visit the campus",
    hm_ok_step2_text: "Walk in any working day between 9 AM and 3 PM. Meet the teachers, see the classrooms, and get every question answered in person — no appointment needed.",
    hm_ok_step3_title: "Bring a few documents",
    hm_ok_step3_text: "<strong class=\"doc\">Student's birth certificate</strong> and <strong class=\"doc\">Aadhar card,</strong> <strong class=\"doc\">Aadhar card of both parents,</strong> and <strong class=\"doc\">2 passport-size photos</strong> of the student. If transferring from another school, bring the <strong class=\"doc\">previous report card</strong> too.",
    hm_ok_step4_title: "Collect the welcome kit",
    hm_ok_step4_text: "Once the seat is confirmed, your child officially joins the KBIC family. Our office team will walk you through timings, transport, and everything else in person.",
    hm_ok_whatsapp: "Chat on WhatsApp",
    hm_ok_directions: "Get Directions"
  });
  Object.assign(X.hi, {
    hm_letter_open: "<span class=\"js-school-name\">खीमा बिष्ट इंटर कॉलेज</span> में आपका स्वागत है।",
    /* home: hero and quick information */
    hm_hero_apply: "आवेदन / पूछताछ",
    hm_qi_classes: "नर्सरी से कक्षा 12 तक",
    hm_qi_board: "उत्तराखंड बोर्ड (UBSE), NCERT आधारित — अंग्रेज़ी और हिंदी माध्यम",

    /* home: why choose us */
    hm_why_streams_para: "नर्सरी से वरिष्ठ माध्यमिक तक पूरी पढ़ाई, कक्षा 11 और 12 में <strong>विज्ञान (PCM और PCB)</strong> और <strong>कला</strong> स्ट्रीम, साथ ही कक्षा 10 और 12 के बोर्ड छात्रों के लिए स्कूल के बाद मुफ्त कोचिंग।",

    /* home: academic excellence (hall of fame) */
    hm_fame_para: "हमारे छात्र हर साल लगातार <strong class=\"hl-mist\">उत्तराखंड बोर्ड की राज्य टॉप 25 मेरिट सूची</strong> में जगह बनाते आए हैं। स्कूल को कई बार प्रतिष्ठित <strong class=\"hl-brass\">पंडित दीनदयाल उपाध्याय शैक्षिक उत्कृष्टता पुरस्कार</strong> से सम्मानित किया गया है — यह राज्य स्तर का सम्मान है, जो उत्तराखंड सरकार बोर्ड परीक्षा में शानदार प्रदर्शन करने वाले स्कूलों को देती है।",
    hm_fact_pass: "पास परिणाम — कक्षा 10 और 12, 2026",
    hm_fact_placements: "स्थान",
    hm_fact_top25: "राज्य टॉप 25 में, पिछले 4 वर्षों में",
    hm_fact_every_year: "हर साल",
    hm_fact_both: "बिना किसी अपवाद के, हाई स्कूल और इंटरमीडिएट दोनों में",
    hm_fact_award: "पं. दीनदयाल उपाध्याय पुरस्कार",
    hm_fact_award_sub: "राज्य शैक्षिक उत्कृष्टता — कई बार",

    /* home: merit lists */
    hm_merit_badge: "उत्तराखंड बोर्ड मेरिट",
    hm_merit_inter: "इंटरमीडिएट (कक्षा 12)",
    hm_new: "नया",
    hm_session_2025_26: "सत्र 2025–26",
    hm_session_2024_25: "सत्र 2024–25",
    hm_session_2023_24: "सत्र 2023–24",
    hm_session_2022_23: "सत्र 2022–23",
    hm_rank_7: "राज्य में 7वां स्थान",
    hm_rank_8: "राज्य में 8वां स्थान",
    hm_rank_11: "राज्य में 11वां स्थान",
    hm_rank_12: "राज्य में 12वां स्थान",
    hm_rank_14: "राज्य में 14वां स्थान",
    hm_rank_17: "राज्य में 17वां स्थान",
    hm_rank_19: "राज्य में 19वां स्थान",
    hm_rank_20: "राज्य में 20वां स्थान",
    hm_rank_22: "राज्य में 22वां स्थान",
    hm_rank_23: "राज्य में 23वां स्थान",
    hm_rank_24: "राज्य में 24वां स्थान",
    hm_rank_25: "राज्य में 25वां स्थान",

    /* 404 */
    pageNotFound: "पेज नहीं मिला",
    hm_404_lede: "आप जो पेज ढूंढ रहे हैं, वह मौजूद नहीं है या उसे कहीं और ले जाया गया है। कृपया होम पेज पर लौटें या वेबसाइट के दूसरे भाग देखें।",
    hm_404_home: "होम पर जाएं",
    hm_404_contact: "संपर्क करें",
    hm_404_links: "उपयोगी लिंक",
    hm_404_about_title: "हमारे बारे में",
    hm_404_about_text: "हमारे स्कूल के उद्देश्य, विज़न और मूल्यों के बारे में जानें।",
    hm_404_about_btn: "परिचय पेज",
    hm_404_adm_title: "प्रवेश",
    hm_404_adm_text: "क्या आप हमारे स्कूल से जुड़ना चाहते हैं? हमारी प्रवेश प्रक्रिया के बारे में जानें।",
    hm_404_adm_btn: "अभी आवेदन करें",
    hm_404_touch_title: "हमसे संपर्क करें",
    hm_404_touch_text: "कोई प्रश्न है? अधिक जानकारी के लिए हमारी टीम से संपर्क करें।",
    hm_404_touch_btn: "संपर्क पेज",

    /* admission success: what happens next */
    hm_ok_step1_title: "हम आपको फ़ोन या व्हाट्सऐप करेंगे",
    hm_ok_step1_text: "स्कूल के कार्य दिवसों में 24 घंटे के भीतर हमारी प्रवेश टीम आपके दिए हुए नंबर पर संपर्क करेगी, आपके प्रश्नों के उत्तर देगी और कैंपस आने का सबसे अच्छा समय बताएगी।",
    hm_ok_step2_title: "कैंपस देखने आएं",
    hm_ok_step2_text: "किसी भी कार्य दिवस पर सुबह 9 से दोपहर 3 बजे के बीच आएं। शिक्षकों से मिलें, कक्षाएं देखें और अपने हर प्रश्न का उत्तर आमने-सामने पाएं — पहले से समय लेने की ज़रूरत नहीं।",
    hm_ok_step3_title: "कुछ दस्तावेज़ साथ लाएं",
    hm_ok_step3_text: "<strong class=\"doc\">छात्र का जन्म प्रमाण पत्र</strong> और <strong class=\"doc\">आधार कार्ड,</strong> <strong class=\"doc\">माता-पिता दोनों के आधार कार्ड,</strong> और छात्र की <strong class=\"doc\">2 पासपोर्ट साइज़ फ़ोटो</strong>। अगर बच्चा किसी दूसरे स्कूल से आ रहा है, तो <strong class=\"doc\">पिछला रिपोर्ट कार्ड</strong> भी लाएं।",
    hm_ok_step4_title: "स्वागत किट लें",
    hm_ok_step4_text: "सीट पक्की होते ही आपका बच्चा आधिकारिक रूप से KBIC परिवार का हिस्सा बन जाता है। हमारी कार्यालय टीम समय, परिवहन और बाकी सब बातें आपको आमने-सामने समझाएगी।",
    hm_ok_whatsapp: "व्हाट्सऐप पर चैट करें",
    hm_ok_directions: "रास्ता देखें"
  });
})(window.KB_I18N_EXTRA = window.KB_I18N_EXTRA || { en: {}, hi: {} });
