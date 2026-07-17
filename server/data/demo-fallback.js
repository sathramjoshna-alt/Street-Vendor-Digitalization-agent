'use strict';

/**
 * Demo fallback data — returned when IBM Granite credentials are not configured
 * or when the live AI request fails. Clearly labelled as demo content.
 */

const DEMO_ADVISOR = {
  demo_mode: true,
  business_overview: "Your fruit vending business in Pune's Camp area has excellent growth potential. The area has high foot traffic from offices and residential buildings. Digitalization can help you build a loyal customer base and access working capital loans.",
  pricing_tips: "Track your daily purchase costs and ensure a 30-40% margin on perishables. Offer bundle pricing (e.g., 'Mixed Fruit Plate at Rs. 80') to increase per-transaction value. Display prices clearly to build customer trust.",
  digital_payment_guide: "1. Download PhonePe or Google Pay on your smartphone. 2. Link your bank account. 3. Create a merchant QR code. 4. Print and laminate the QR code at your stall. 5. Display 'We Accept PhonePe, GPay, Paytm' clearly. You get instant payment notifications and build a transaction record for bank loans.",
  recommended_schemes: [
    {
      name: "PM SVANidhi",
      benefit: "Working capital loan starting at Rs. 10,000 with 7% interest subsidy and up to Rs. 1,200 cashback for digital payments",
      how_to_apply: "Visit pmsvanidhi.mohua.gov.in or any nearby bank. Bring Aadhaar card and Certificate of Vending from your local municipal office."
    },
    {
      name: "MUDRA Shishu Loan",
      benefit: "Collateral-free loan up to Rs. 50,000 for small business expansion",
      how_to_apply: "Visit any public sector bank (SBI, Bank of Baroda, etc.) with Aadhaar, PAN, business address proof and last 6 months bank statement."
    }
  ],
  local_seo_strategy: "1. Create a free Google Business Profile at business.google.com — enter your stall location on the map. 2. Add 10 photos of your fresh fruits and stall. 3. Ask satisfied customers to give a Google rating. 4. Set up WhatsApp Business with your product catalog. 5. Post WhatsApp Status photos of fresh stock daily.",
  customer_engagement_tips: "1. Create a WhatsApp group for regular customers — share daily fresh stock photos. 2. Offer a simple loyalty card (stamp after every Rs. 100 purchase, free item at 10 stamps). 3. Remember customer preferences and greet them by name. 4. Send festival greetings with special offers.",
  promotional_content: "🍎 Taj Fresh Fruits — Camp Area, Pune\nAaj ke special: Alphonso Mango Rs. 80/dozen, Watermelon Rs. 20/kg\n📱 Order via WhatsApp: Save our number and message 'Order'\n✅ Fresh Daily | Digital Payment Accepted",
  next_actions: [
    "Download PhonePe and create a merchant QR code today",
    "Visit Pune Municipal Corporation to get Certificate of Vending for PM SVANidhi",
    "Create Google Business Profile — add your exact location on Maps",
    "Set up WhatsApp Business and create a product catalog with prices",
    "Download OkCredit or Khata app to track daily sales and expenses"
  ]
};

const DEMO_PROFILE = {
  demo_mode: true,
  business_name_suggestions: ["Fresh Daily Co.", "Hari Om Fresh Fruits", "Camp Corner Fruits & Veggies"],
  short_description: "Fresh fruits & vegetables daily — Camp Area, Pune",
  detailed_profile: "We are a family-run fresh produce business serving the Camp area of Pune for over 5 years. We source directly from Pune's APMC market every morning to ensure the freshest quality. We accept all digital payments and offer home delivery for bulk orders.",
  tagline: "Fresh From Farm, Daily To You",
  listing_description: "Fresh fruits vegetables daily Camp Pune | Digital payment accepted | Bulk orders welcome",
  social_media_bio: "🍎 Fresh fruits & veggies | Camp, Pune | Daily fresh | UPI accepted 🛒"
};

const DEMO_SCHEMES = [
  {
    demo_mode: true,
    scheme_name: "PM SVANidhi (PM Street Vendor's AtmaNirbhar Nidhi)",
    summary: "Central government micro-credit scheme giving working capital loans to street vendors starting at Rs. 10,000 with 7% interest subsidy.",
    eligibility: "Street vendors operating in urban areas on or before March 24, 2020, with Certificate of Vending or Letter of Recommendation from Urban Local Body.",
    benefits: "Rs. 10,000 first loan, Rs. 20,000 second loan, Rs. 50,000 third loan. 7% interest subsidy. Up to Rs. 1,200 per year cashback for digital payments.",
    required_documents: ["Aadhaar card", "Certificate of Vending OR Letter of Recommendation from ULB", "Bank account details", "Passport size photo"],
    application_guidance: "1. Visit pmsvanidhi.mohua.gov.in 2. Click Apply for Loan 3. Enter mobile number and OTP 4. Fill vendor details 5. Select nearby lending institution",
    official_source: "Ministry of Housing and Urban Affairs — pmsvanidhi.mohua.gov.in",
    verification_note: "Verify current eligibility and amounts from pmsvanidhi.mohua.gov.in as policies may be updated."
  },
  {
    demo_mode: true,
    scheme_name: "MUDRA Loan — Shishu Category",
    summary: "Pradhan Mantri MUDRA Yojana provides collateral-free loans to micro businesses. Shishu category offers up to Rs. 50,000.",
    eligibility: "Non-farm income generating micro businesses. No minimum business vintage required for Shishu category.",
    benefits: "Collateral-free loan up to Rs. 50,000. Lower interest rates than informal lenders. Builds credit history.",
    required_documents: ["Aadhaar card", "PAN card", "Bank statements (6 months)", "Business address proof", "2 passport photos"],
    application_guidance: "Visit any public sector bank, private bank, cooperative bank, or MFI. Ask for MUDRA Shishu loan application form.",
    official_source: "MUDRA Bank — mudra.org.in",
    verification_note: "Loan terms vary by lending institution. Verify current interest rates directly with your bank."
  }
];

const DEMO_MARKETING = {
  demo_mode: true,
  whatsapp_message: "🍎 Fresh Fruits Special Today! Watermelon Rs.20/kg, Mango Rs.80/doz. Digital payment accepted. Visit us! 📍Camp, Pune",
  social_caption: "Fresh from farm to your table! 🌿 Get the freshest fruits in Camp area. Daily stock. Fair prices. Visit us today! #FreshFruits #Pune #CampArea #StreetFood #LocalVendor",
  customer_offer: "🎁 Today's Special: Buy Rs. 200 worth of fruits and get a free coconut! Only while stocks last.",
  festival_promotion: "🪔 Diwali Special: Fresh dry fruits and seasonal fruits for your puja thali. Order your Diwali hamper now! Call or WhatsApp: [your number]",
  poster_text: "FRESH FRUITS DAILY\nWatermelon • Mango • Papaya • Grapes\nFair Prices • Digital Payment Accepted\nCamp Area, Pune — Open 7AM to 8PM"
};

const DEMO_CUSTOMER_MESSAGES = {
  welcome: "Welcome to our shop! 🙏 We're happy to serve you fresh fruits daily. Save our WhatsApp number for daily stock updates and special offers!",
  thank_you: "Thank you for your purchase! 🙏 We hope you enjoy the fresh fruits. Please visit us again. Your support means everything to us!",
  repeat_customer_offer: "🎁 Special offer just for you, our loyal customer! Get 10% off on your next purchase of Rs. 100 or more. Valid this week only. Thank you for your continued support!",
  review_request: "Thank you for shopping with us! 😊 Could you please give us a Google rating? It takes just 1 minute and helps us grow. We'll send you the link. Your feedback matters!",
  festival_greeting: "🪔 Wishing you and your family a very Happy Diwali! 🪔 Our stall is open with special festival offers. Fresh fruits and dry fruits available. Visit us!",
  customer_reengagement: "Hi! We miss seeing you at our stall 😊 We have fresh stock daily and have added new varieties. Come visit us — special discount for you this week! See you soon!"
};

const DEMO_TRANSLATE = (text, lang) => ({
  demo_mode: true,
  translated_text: `[Demo Mode — actual translation to ${lang} requires IBM Granite credentials]\n\nOriginal text: ${text}`,
  target_language: lang
});

module.exports = {
  DEMO_ADVISOR,
  DEMO_PROFILE,
  DEMO_SCHEMES,
  DEMO_MARKETING,
  DEMO_CUSTOMER_MESSAGES,
  DEMO_TRANSLATE,
};
