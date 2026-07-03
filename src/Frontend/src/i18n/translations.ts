export type Language = 'en' | 'hi' | 'gu';

export const translations = {
  en: {
    title: 'e-Setu Platform',
    subtitle: 'National Enterprise e-Waste Exchange & Traceability System',
    nav: {
      dashboard: 'Dashboard',
      listings: 'e-Waste Listings',
      pickups: 'Pickup & Tracking',
      compliance: 'EPR Compliance',
      dbSchema: 'Database Schema & ERD',
      payments: 'Invoices & Payouts',
      kyc: 'KYC & Verification',
      admin: 'Admin Console'
    },
    roles: {
      admin: 'System Admin',
      corporate: 'Corporate Producer',
      recycler: 'Authorized Recycler',
      collector: 'Logistics Collector',
      consumer: 'Individual Consumer'
    },
    metrics: {
      totalCollected: 'Total e-Waste Recycled',
      activeListings: 'Active Listings',
      co2Saved: 'CO2 Offset',
      eprFulfillment: 'EPR Target Met',
      greenCertificates: 'Green Certificates'
    },
    buttons: {
      createListing: 'Create New Listing',
      schedulePickup: 'Schedule Pickup',
      verifyChain: 'Verify Chain of Custody',
      scanQr: 'Scan QR Code',
      issueCertificate: 'Issue EPR Certificate',
      downloadPdf: 'Download Report'
    }
  },
  hi: {
    title: 'ई-सेतु मंच',
    subtitle: 'राष्ट्रीय एंटरप्राइज ई-कचरा विनिमय एवं पता लगाने की प्रणाली',
    nav: {
      dashboard: 'डैशबोर्ड',
      listings: 'ई-कचरा सूची',
      pickups: 'पिकअप और ट्रैकिंग',
      compliance: 'ईपीआर अनुपालन',
      dbSchema: 'डेटाबेस स्कीमा और ERD',
      payments: 'चालान और भुगतान',
      kyc: 'केवाईसी और सत्यापन',
      admin: 'एडमिन कंसोल'
    },
    roles: {
      admin: 'सिस्टम प्रशासक',
      corporate: 'कॉर्पोरेट निर्माता',
      recycler: 'अधिकृत पुनर्चक्रणकर्ता',
      collector: 'लॉजिस्टिक्स संग्रहकर्ता',
      consumer: 'व्यक्तिगत उपभोक्ता'
    },
    metrics: {
      totalCollected: 'कुल पुनर्नवीनीकरण ई-कचरा',
      activeListings: 'सक्रिय सूचियां',
      co2Saved: 'CO2 उत्सर्जन की बचत',
      eprFulfillment: 'ईपीआर लक्ष्य पूरा',
      greenCertificates: 'हरित प्रमाण पत्र'
    },
    buttons: {
      createListing: 'नई सूची बनाएं',
      schedulePickup: 'पिकअप निर्धारित करें',
      verifyChain: 'कस्टडी श्रृंखला सत्यापित करें',
      scanQr: 'क्यूआर स्कैन करें',
      issueCertificate: 'ईपीआर प्रमाण पत्र जारी करें',
      downloadPdf: 'रिपोर्ट डाउनलोड करें'
    }
  },
  gu: {
    title: 'ઈ-સેતુ પ્લેટફોર્મ',
    subtitle: 'રાષ્ટ્રીય એન્ટરપ્રાઇઝ ઈ-વેસ્ટ વિનિમય અને ટ્રેસેબિલિટી સિસ્ટમ',
    nav: {
      dashboard: 'ડેશબોર્ડ',
      listings: 'ઈ-વેસ્ટ યાદીઓ',
      pickups: 'પિકઅપ અને ટ્રેકિંગ',
      compliance: 'ઈપીઆર પાલન',
      dbSchema: 'ડેટાબેઝ સ્કીમા અને ERD',
      payments: 'ઇન્વૉઇસ અને ચૂકવણી',
      kyc: 'કેવાયસી અને ચકાસણી',
      admin: 'એડમિન કન્સોલ'
    },
    roles: {
      admin: 'સિસ્ટમ એડમિનિસ્ટ્રેટર',
      corporate: 'કોર્પોરેટ ઉત્પાદક',
      recycler: 'અધિકૃત રિસાયકલર',
      collector: 'લોજિસ્ટિક્સ કલેક્ટર',
      consumer: 'વ્યક્તિગત ગ્રાહક'
    },
    metrics: {
      totalCollected: 'કુલ રિસાયકલ થયેલ ઈ-વેસ્ટ',
      activeListings: 'સક્રિય યાદીઓ',
      co2Saved: 'CO2 બચાવેલ',
      eprFulfillment: 'ઈપીઆર ટાર્ગેટ પ્રાપ્ત',
      greenCertificates: 'ગ્રીન સર્ટિફિકેટ્સ'
    },
    buttons: {
      createListing: 'નવી યાદી બનાવો',
      schedulePickup: 'પિકઅપ શિડ્યુલ કરો',
      verifyChain: 'કસ્ટડી ચેઈન ચકાસો',
      scanQr: 'ક્યુઆર સ્કેન કરો',
      issueCertificate: 'ઈપીઆર સર્ટિફિકેટ ઇશ્યુ કરો',
      downloadPdf: 'રિપોર્ટ ડાઉનલોડ કરો'
    }
  }
};
