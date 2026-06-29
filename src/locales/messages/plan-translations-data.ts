import type { Locale } from '../config';
import type { PlanMessageOverride } from '../plan-messages';

// Locale-specific overrides for the plan namespace the library now owns. English
// is NOT stored here — it is derived from upgrade-matrix.ts (canonical) in
// plan-messages.ts, and is the fallback for any key absent below.
//
// Provenance:
//   • plans.*.description and features.*  — extracted from the app's
//     messages/<locale>.json (human translations carried over verbatim).
//   • plans.*.tagline / plans.*.oneLiner / capabilities.*  — added in the library
//     (these had no app translation and were English fallbacks before).
//
// To change any plan copy or its translation, edit here and republish — no
// main-codebase change required.

export const PLAN_MESSAGE_TRANSLATIONS: Partial<Record<Locale, PlanMessageOverride>> = {
  "da": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Frigør AI-drevet produktivitet",
        "oneLiner": "bring generativ AI direkte ind i de Microsoft 365-apps, folk bruger hver dag",
        "description": "Alt-i-én AI -produktivitetsopgradering, indbygget i de apps, folk bruger hver dag."
      },
      "copilotBusinessSecurity": {
        "tagline": "Frigør sikker AI-transformation",
        "oneLiner": "kombinér AI-drevet produktivitet og stærke sikkerhedskontroller i én løsning",
        "description": "AI-drevet produktivitet og sikkerhed i én samlet løsning."
      },
      "businessE5": {
        "tagline": "Styrk sikkerhed og AI-produktivitet",
        "oneLiner": "levér den mest sikre AI-oplevelse til dine medarbejdere, og beskyt automatisk følsomme data",
        "description": "Den mest sikre AI -løsning til virksomheder."
      },
      "businessPremium": {
        "tagline": "Løft sikkerhed og overholdelse",
        "oneLiner": "styrk sikkerheden på tværs af enheder, e-mail, identiteter og apps",
        "description": "Forbedret sikkerhed på tværs af enheder, e-mail, identiteter og apps til SMB pris."
      },
      "complianceE5": {
        "tagline": "Løft trusselsbeskyttelse",
        "oneLiner": "sikr, styr og overhold reglerne på tværs af hele dit datamiljø",
        "description": "Ensartet tilgang til datasikkerhed, overholdelse og ledelse."
      },
      "businessSecurityCompliance": {
        "tagline": "Løft overholdelse og styring",
        "oneLiner": "opbyg sikkerhed og overholdelse på virksomhedsniveau, mens du optimerer licensomkostninger med op til 68 %",
        "description": "Alt-i-én-beskyttelse mod interne og eksterne trusler, samtidig med at der spares op til 68% i omkostninger."
      }
    },
    "features": {
      "webMobileDesktop": "Web-, mobil- og desktopversioner af produktivitetsapps",
      "aiSolutionGrounded": "Alt-i-én AI -løsning baseret på arbejdsdata med chat, agenter og søgning",
      "builtInProtections": "Indbyggede beskyttelsesfunktioner som kryptering og multifaktor-login",
      "everythingBusinessStandardCopilot": "Alt i Business Standard og Copilot Business",
      "conditionalAccess": "Politikker for betinget adgang baseret på identitet, enhed, placering og netværk",
      "enhancedCyberthreat": "Forbedret beskyttelse mod cybertrusler",
      "manualSensitivityLabels": "Manuelle mærkater for datafølsomhed og opbevaring",
      "everythingPremiumCopilot": "Alt i Business Premium og Copilot Business",
      "userSessionRisk": "Risiko- og adgangskontrol for brugere og sessioner",
      "automaticSensitivityLabels": "Automatiske følsomheds- og opbevaringsmærker.",
      "advancedDataSecurity": "Avanceret datasikkerhed og compliance-kontrol",
      "detectionRiskyUsage": "Detektion og undersøgelse af risikabel brug",
      "everythingPremium": "Alt i Business Premium",
      "comprehensiveXdr": "Omfattende XDR-funktioner",
      "aiIdentityRisk": "AI-drevet identitetsrisikodetektion og automatiseret respons",
      "aiEndpointSecurity": "AI-drevet endpoint-sikkerhed",
      "aiPhishingProtection": "Forbedret AI-drevet phishing-beskyttelse",
      "security400Apps": "Sikkerhed på tværs af mere end 400 AI-apps",
      "aiDataLossPrevention": "AI-drevet forebyggelse af datatab på tværs af e-mails, filer og apps",
      "automatedClassification": "Automatiseret klassificering, mærkning og arkivstyring",
      "simplifiedCompliance": "Forenklet compliance-status",
      "insiderRiskDetection": "Detektering og afhjælpning af insiderrisici",
      "unifiedDataSecurity": "Samlet løsning til datasikkerhed, overholdelse og ledelse",
      "comprehensiveXdrLayered": "Omfattende XDR med lagdelt trusselsbeskyttelse",
      "advancedComplianceIdentity": "Avanceret compliance og identitetsstyring",
      "endToEndGovernance": "End-to-end governance-funktioner"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "Alt-i-én AI-løsning baseret på unikke arbejdsdata for svar, der er relevante for organisationens kontekst",
      "aiBuiltIntoApps": "AI indbygget i de apps, folk bruger hver dag, såsom Word, PowerPoint, Excel, Teams og Outlook",
      "buildAgentsCopilotStudio": "Mulighed for at bygge agenter med Copilot Studio",
      "builtInProtections": "Indbygget beskyttelse som kryptering og multifaktor-login",
      "enhancedSecurityConditionalAccess": "Forbedret sikkerhed med betinget adgangspolitikker, integreret cybersikkerhed og manuelle etiketter for datafølsomhed og opbevaring",
      "mostAdvancedSecurityOversharing": "Den mest avancerede sikkerhed til at forhindre overdeling af data, datalæk og manglende overholdelse",
      "unifiedDataSecurityGovernance": "Samlet løsning til at forenkle datasikkerhed, overholdelse og styring",
      "comprehensiveXdrLayered": "Omfattende XDR med lagdelt trusselsbeskyttelse på tværs af enheder, e-mail, identiteter og apps",
      "costSavings68": "Op til 68 % omkostningsbesparelser med en konsolideret løsning, der erstatter punktsikkerhedsløsninger",
      "comprehensiveXdrCapabilities": "Omfattende XDR-funktioner på tværs af enheder, e-mail, identiteter og apps",
      "machineSpeedDefence": "Forsvar i maskinhastighed med AI-drevet registrering af identitetsrisici og respons",
      "preventativeControlsPosture": "Indbyggede forebyggende kontroller og funktioner til styring af sikkerhedsposition",
      "costSavings65": "Op til 65 % omkostningsbesparelser med en konsolideret løsning, der erstatter punktsikkerhedsløsninger",
      "aiDataLossPrevention": "AI-drevet beskyttelse mod datatab på tværs af e-mail, filer og apps",
      "automatedClassificationRecords": "Automatiseret klassificering, mærkning og journalstyring",
      "integratedComplianceTools": "Integrerede overholdelsesværktøjer til at strømline undersøgelser og håndhæve juridiske tilbageholdelser",
      "costSavings47": "Op til 47 % omkostningsbesparelser med en konsolideret løsning, der erstatter punktsikkerhedsløsninger"
    }
  },
  "nl": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Ontketen AI-gedreven productiviteit",
        "oneLiner": "breng generatieve AI rechtstreeks in de Microsoft 365-apps die mensen elke dag gebruiken",
        "description": "Alles-in-één AI-productiviteitsupgrade, geïntegreerd in de apps die mensen dagelijks gebruiken."
      },
      "copilotBusinessSecurity": {
        "tagline": "Ontketen veilige AI-transformatie",
        "oneLiner": "combineer AI-gedreven productiviteit en sterke beveiligingscontroles in één oplossing",
        "description": "AI-gestuurde productiviteit en beveiliging in één allesomvattende oplossing."
      },
      "businessE5": {
        "tagline": "Versterk beveiliging en AI-productiviteit",
        "oneLiner": "lever de veiligste AI-ervaring aan uw medewerkers en bescherm gevoelige gegevens automatisch",
        "description": "De meest veilige AI-oplossing voor bedrijven."
      },
      "businessPremium": {
        "tagline": "Til beveiliging en compliance naar een hoger niveau",
        "oneLiner": "versterk de beveiliging van apparaten, e-mail, identiteiten en apps",
        "description": "Verbeterde beveiliging voor apparaten, e-mail, identiteiten en apps tegen SMB-prijs."
      },
      "complianceE5": {
        "tagline": "Til dreigingsbeveiliging naar een hoger niveau",
        "oneLiner": "beveilig, beheer en waarborg compliance in uw volledige gegevensomgeving",
        "description": "Geïntegreerde aanpak voor databeveiliging, compliance en governance."
      },
      "businessSecurityCompliance": {
        "tagline": "Til compliance en governance naar een hoger niveau",
        "oneLiner": "bouw beveiliging en compliance op ondernemingsniveau en optimaliseer tegelijk de licentiekosten met tot wel 68%",
        "description": "Alles-in-één bescherming tegen interne en externe bedreigingen met een kostenbesparing tot 68%."
      }
    },
    "features": {
      "webMobileDesktop": "Web-, mobiele en desktopversies van productiviteitsapps",
      "aiSolutionGrounded": "Alles-in-één AI-oplossing gebaseerd op werkdata met chat, agents en zoeken",
      "builtInProtections": "Ingebouwde beveiliging zoals encryptie en multifactoraanmelding",
      "everythingBusinessStandardCopilot": "Alles in Business Standard en Copilot Business",
      "conditionalAccess": "Voorwaardelijke toegangsbeleid op basis van identiteit, apparaat, locatie en netwerk",
      "enhancedCyberthreat": "Verbeterde bescherming tegen cyberdreigingen",
      "manualSensitivityLabels": "Handmatige labels voor gegevensgevoeligheid en bewaarbeleid",
      "everythingPremiumCopilot": "Alles in Business Premium en Copilot Business",
      "userSessionRisk": "Risico- en toegangsbeheer voor gebruikers en sessies",
      "automaticSensitivityLabels": "Automatische labels voor gevoeligheid en bewaarbeleid",
      "advancedDataSecurity": "Geavanceerde controle op databeveiliging en compliance",
      "detectionRiskyUsage": "Detectie en onderzoek van risicovol gebruik",
      "everythingPremium": "Alles in Business Premium",
      "comprehensiveXdr": "Uitgebreide XDR-mogelijkheden",
      "aiIdentityRisk": "AI-gestuurde detectie van identiteitsrisico’s en geautomatiseerde respons",
      "aiEndpointSecurity": "AI-gestuurde endpointbeveiliging",
      "aiPhishingProtection": "Verbeterde AI-gestuurde phishingbescherming",
      "security400Apps": "Beveiliging voor meer dan 400 AI-apps",
      "aiDataLossPrevention": "AI-gestuurde preventie van gegevensverlies voor e-mail, bestanden en apps",
      "automatedClassification": "Geautomatiseerde classificatie, labeling en archiefbeheer",
      "simplifiedCompliance": "Vereenvoudigde compliancestatus",
      "insiderRiskDetection": "Detectie en mitigatie van insider-risico’s",
      "unifiedDataSecurity": "Geïntegreerde oplossing voor databeveiliging, compliance en governance",
      "comprehensiveXdrLayered": "Uitgebreide XDR met gelaagde dreigingsbescherming",
      "advancedComplianceIdentity": "Geavanceerd compliance- en identiteitsbeheer",
      "endToEndGovernance": "End-to-end governance-mogelijkheden"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "Alles-in-één AI-oplossing, gebaseerd op unieke werkgegevens voor antwoorden die relevant zijn voor de context van de organisatie",
      "aiBuiltIntoApps": "AI ingebouwd in apps die mensen elke dag gebruiken, zoals Word, PowerPoint, Excel, Teams en Outlook",
      "buildAgentsCopilotStudio": "Mogelijkheid om agents te bouwen met Copilot Studio",
      "builtInProtections": "Ingebouwde bescherming zoals versleuteling en aanmelding met meervoudige verificatie",
      "enhancedSecurityConditionalAccess": "Verbeterde beveiliging met beleid voor voorwaardelijke toegang, geïntegreerde cyberbeveiliging en handmatige labels voor gegevensgevoeligheid en bewaring",
      "mostAdvancedSecurityOversharing": "De meest geavanceerde beveiliging om het overdelen van gegevens, gegevenslekken en niet-naleving te voorkomen",
      "unifiedDataSecurityGovernance": "Geïntegreerde oplossing om gegevensbeveiliging, compliance en governance te vereenvoudigen",
      "comprehensiveXdrLayered": "Uitgebreide XDR met gelaagde dreigingsbeveiliging voor apparaten, e-mail, identiteiten en apps",
      "costSavings68": "Tot 68% kostenbesparing met een geconsolideerde oplossing die afzonderlijke beveiligingsoplossingen vervangt",
      "comprehensiveXdrCapabilities": "Uitgebreide XDR-mogelijkheden voor apparaten, e-mail, identiteiten en apps",
      "machineSpeedDefence": "Verdediging op machinesnelheid met AI-gedreven detectie van en respons op identiteitsrisico's",
      "preventativeControlsPosture": "Ingebouwde preventieve controles en mogelijkheden voor postuurbeheer",
      "costSavings65": "Tot 65% kostenbesparing met een geconsolideerde oplossing die afzonderlijke beveiligingsoplossingen vervangt",
      "aiDataLossPrevention": "AI-gedreven preventie van gegevensverlies voor e-mail, bestanden en apps",
      "automatedClassificationRecords": "Geautomatiseerde classificatie, labeling en archiefbeheer",
      "integratedComplianceTools": "Geïntegreerde compliancetools om onderzoeken te stroomlijnen en juridische bewaringen af te dwingen",
      "costSavings47": "Tot 47% kostenbesparing met een geconsolideerde oplossing die afzonderlijke beveiligingsoplossingen vervangt"
    }
  },
  "ms": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Bebaskan produktiviti berkuasa AI",
        "oneLiner": "bawa AI generatif terus ke dalam aplikasi Microsoft 365 yang digunakan orang setiap hari",
        "description": "Naik taraf produktiviti AI semua dalam satu, dibina ke dalam aplikasi yang digunakan orang ramai setiap hari."
      },
      "copilotBusinessSecurity": {
        "tagline": "Bebaskan transformasi AI yang selamat",
        "oneLiner": "gabungkan produktiviti berkuasa AI dan kawalan keselamatan yang kukuh dalam satu penyelesaian",
        "description": "Produktiviti dan keselamatan dikuasakan AI dalam satu penyelesaian yang komprehensif."
      },
      "businessE5": {
        "tagline": "Tingkatkan keselamatan dan produktiviti AI",
        "oneLiner": "sampaikan pengalaman AI paling selamat kepada pekerja anda dan lindungi data sensitif secara automatik",
        "description": "Penyelesaian AI yang paling selamat untuk perniagaan."
      },
      "businessPremium": {
        "tagline": "Tingkatkan keselamatan dan pematuhan",
        "oneLiner": "perkukuh keselamatan merentas peranti, e-mel, identiti dan aplikasi",
        "description": "Keselamatan dipertingkat merentasi peranti, e-mel, identiti, dan aplikasi pada harga SMB."
      },
      "complianceE5": {
        "tagline": "Tingkatkan perlindungan ancaman",
        "oneLiner": "lindungi, tadbir dan pastikan pematuhan merentas seluruh estet data anda",
        "description": "Pendekatan bersepadu terhadap keselamatan data, pematuhan, dan tadbir urus."
      },
      "businessSecurityCompliance": {
        "tagline": "Tingkatkan pematuhan dan tadbir urus",
        "oneLiner": "bina keselamatan dan pematuhan bertaraf perusahaan sambil mengoptimumkan kos pelesenan sehingga 68%",
        "description": "Perlindungan semua-dalam-satu merentasi ancaman dalaman dan luaran sambil menjimatkan kos sehingga 68%."
      }
    },
    "features": {
      "webMobileDesktop": "Versi Web, Mudah Alih, dan Desktop bagi aplikasi produktiviti",
      "aiSolutionGrounded": "Penyelesaian AI semua dalam satu berasaskan data kerja dengan sembang, ejen, dan carian",
      "builtInProtections": "Perlindungan terbina dalam seperti penyulitan & daftar masuk berbilang faktor",
      "everythingBusinessStandardCopilot": "Segalanya dalam Business Standard dan Copilot Business",
      "conditionalAccess": "Dasar akses bersyarat berdasarkan identiti, peranti, lokasi, dan rangkaian",
      "enhancedCyberthreat": "Perlindungan ancaman siber dipertingkat",
      "manualSensitivityLabels": "Label sensitiviti dan penahanan data manual",
      "everythingPremiumCopilot": "Segalanya dalam Business Premium dan Copilot Business.",
      "userSessionRisk": "Risiko pengguna dan sesi serta kawalan akses",
      "automaticSensitivityLabels": "Label sensitiviti dan penahanan automatik.",
      "advancedDataSecurity": "Keselamatan data lanjutan dan kawalan pematuhan",
      "detectionRiskyUsage": "Pengesan dan penyiasatan penggunaan berisiko",
      "everythingPremium": "Segalanya dalam Business Premium",
      "comprehensiveXdr": "Kebolehupayaan XDR menyeluruh",
      "aiIdentityRisk": "Pengesanan risiko Identiti dikuasakan AI dan tindak balas automatik",
      "aiEndpointSecurity": "Keselamatan titik akhir dikuasakan AI",
      "aiPhishingProtection": "Perlindungan pancingan data dikuasakan AI yang dipertingkatkan",
      "security400Apps": "Keselamatan merentasi 400+ aplikasi AI",
      "aiDataLossPrevention": "Pencegahan kehilangan data yang dikuasakan AI merentasi e-mel, fail dan aplikasi.",
      "automatedClassification": "Pelabelan klasifikasi automatik, dan pengurusan rekod",
      "simplifiedCompliance": "Postur pematuhan yang dipermudah",
      "insiderRiskDetection": "Pengesanan dan pemulihan risiko dalaman",
      "unifiedDataSecurity": "Penyelesaian bersepadu keselamatan data, pematuhan, dan tadbir urus",
      "comprehensiveXdrLayered": "XDR menyeluruh dengan perlindungan ancaman berlapis",
      "advancedComplianceIdentity": "Pematuhan lanjutan dan pengurusan identiti",
      "endToEndGovernance": "Keupayaan tadbir urus hujung-ke-hujung"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "Penyelesaian AI semua dalam satu, berasaskan data kerja yang unik untuk respons yang relevan dengan konteks organisasi",
      "aiBuiltIntoApps": "AI terbina dalam aplikasi yang digunakan orang setiap hari seperti Word, PowerPoint, Excel, Teams dan Outlook",
      "buildAgentsCopilotStudio": "Keupayaan untuk membina ejen dengan Copilot Studio",
      "builtInProtections": "Perlindungan terbina dalam seperti penyulitan dan log masuk berbilang faktor",
      "enhancedSecurityConditionalAccess": "Keselamatan dipertingkat dengan dasar akses bersyarat, keselamatan siber bersepadu serta label sensitiviti dan pengekalan data secara manual",
      "mostAdvancedSecurityOversharing": "Keselamatan paling canggih untuk mencegah perkongsian data berlebihan, kebocoran data dan ketidakpatuhan",
      "unifiedDataSecurityGovernance": "Penyelesaian bersepadu untuk memudahkan keselamatan data, pematuhan dan tadbir urus",
      "comprehensiveXdrLayered": "XDR menyeluruh dengan perlindungan ancaman berlapis merentas peranti, e-mel, identiti dan aplikasi",
      "costSavings68": "Penjimatan kos sehingga 68% dengan penyelesaian disatukan bagi menggantikan penyelesaian keselamatan berasingan",
      "comprehensiveXdrCapabilities": "Keupayaan XDR menyeluruh merentas peranti, e-mel, identiti dan aplikasi",
      "machineSpeedDefence": "Pertahanan pada kelajuan mesin dengan pengesanan dan tindak balas risiko identiti dipacu AI",
      "preventativeControlsPosture": "Kawalan pencegahan terbina dalam dan keupayaan pengurusan postur",
      "costSavings65": "Penjimatan kos sehingga 65% dengan penyelesaian disatukan bagi menggantikan penyelesaian keselamatan berasingan",
      "aiDataLossPrevention": "Pencegahan kehilangan data dipacu AI merentas e-mel, fail dan aplikasi",
      "automatedClassificationRecords": "Pengelasan, pelabelan dan pengurusan rekod automatik",
      "integratedComplianceTools": "Alat pematuhan bersepadu untuk memperkemas siasatan dan menguatkuasakan penahanan undang-undang",
      "costSavings47": "Penjimatan kos sehingga 47% dengan penyelesaian disatukan bagi menggantikan penyelesaian keselamatan berasingan"
    }
  },
  "de": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Entfesseln Sie AI-gestützte Produktivität",
        "oneLiner": "bringen Sie generative AI direkt in die Microsoft 365-Apps, die Menschen täglich nutzen",
        "description": "All-in-One-AI-Produktivitätsupgrade, integriert in die Anwendungen, die täglich genutzt werden"
      },
      "copilotBusinessSecurity": {
        "tagline": "Entfesseln Sie sichere AI-Transformation",
        "oneLiner": "kombinieren Sie AI-gestützte Produktivität und starke Sicherheitskontrollen in einer Lösung",
        "description": "AI-gestützte Produktivität und Sicherheit in einer umfassenden Lösung"
      },
      "businessE5": {
        "tagline": "Stärken Sie Sicherheit und AI-Produktivität",
        "oneLiner": "bieten Sie Ihren Mitarbeitern das sicherste AI-Erlebnis und schützen Sie sensible Daten automatisch",
        "description": "Die sicherste AI-Lösung für Unternehmen"
      },
      "businessPremium": {
        "tagline": "Heben Sie Sicherheit und Compliance auf ein neues Niveau",
        "oneLiner": "stärken Sie die Sicherheit über Geräte, E-Mail, Identitäten und Apps hinweg",
        "description": "Erhöhte Sicherheit für Geräte, E-Mails, Identitäten und Anwendungen zu SMB-Preisen"
      },
      "complianceE5": {
        "tagline": "Heben Sie den Bedrohungsschutz auf ein neues Niveau",
        "oneLiner": "schützen, verwalten und gewährleisten Sie Compliance in Ihrer gesamten Datenlandschaft",
        "description": "Einheitlicher Ansatz für Datensicherheit, Compliance und Governance"
      },
      "businessSecurityCompliance": {
        "tagline": "Heben Sie Compliance und Governance auf ein neues Niveau",
        "oneLiner": "bauen Sie Sicherheit und Compliance auf Unternehmensniveau auf und optimieren Sie gleichzeitig die Lizenzkosten um bis zu 68 %",
        "description": "All-in-One-Schutz vor internen und externen Bedrohungen bei gleichzeitiger Kostenersparnis von bis zu 68%."
      }
    },
    "features": {
      "webMobileDesktop": "Web-, Mobil- und Desktopversionen der Produktivitätsanwendungen",
      "aiSolutionGrounded": "All-in-One-AI-Lösung basierend auf Arbeitsdaten mit Chat, Agenten und Suche",
      "builtInProtections": "Integrierte Schutzmechanismen wie Verschlüsselung und mehrstufige Anmeldung",
      "everythingBusinessStandardCopilot": "Alles in Business Standard und Copilot Business enthalten",
      "conditionalAccess": "Bedingte Zugriffsrichtlinien basierend auf Identität, Gerät, Standort und Netzwerk",
      "enhancedCyberthreat": "Erweiterter Schutz vor Cyberbedrohungen",
      "manualSensitivityLabels": "Manuelle Kennzeichnung von Datenklassifizierung und Aufbewahrungsrichtlinien",
      "everythingPremiumCopilot": "Alles in Business Premium und Copilot Business enthalten",
      "userSessionRisk": "Benutzer- und Sitzungsrisikobewertung sowie Zugriffskontrolle",
      "automaticSensitivityLabels": "Automatische Klassifizierungs- und Aufbewahrungskennzeichnungen",
      "advancedDataSecurity": "Erweiterte Datensicherheits- und Compliancekontrollen",
      "detectionRiskyUsage": "Erkennung und Analyse riskanter Nutzung",
      "everythingPremium": "Alles in Business Premium enthalten",
      "comprehensiveXdr": "Umfassende XDR-Funktionen",
      "aiIdentityRisk": "AI-gestützte Erkennung von Identitätsrisiken und automatisierte Reaktion",
      "aiEndpointSecurity": "AI-gestützte Endpunktsicherheit",
      "aiPhishingProtection": "Erweiterter AI-gestützter Phishing-Schutz",
      "security400Apps": "Sicherheit für über 400 AI-Anwendungen",
      "aiDataLossPrevention": "AI-gestützte Verhinderung von Datenverlust über E-Mails, Dateien und Anwendungen hinweg",
      "automatedClassification": "Automatisierte Klassifizierung, Kennzeichnung und Datensatzverwaltung",
      "simplifiedCompliance": "Vereinfachte Compliance-Struktur",
      "insiderRiskDetection": "Erkennung und Behebung von Insider-Risiken",
      "unifiedDataSecurity": "Einheitliche Lösung für Datensicherheit, Compliance und Governance",
      "comprehensiveXdrLayered": "Umfassende XDR mit mehrschichtigem Bedrohungsschutz",
      "advancedComplianceIdentity": "Erweiterte Compliance- und Identitätsverwaltung",
      "endToEndGovernance": "End-to-End-Governance-Funktionen"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "All-in-One-AI-Lösung, basierend auf einzigartigen Arbeitsdaten für Antworten, die für den Kontext der Organisation relevant sind",
      "aiBuiltIntoApps": "AI integriert in Apps, die Menschen täglich nutzen, wie Word, PowerPoint, Excel, Teams und Outlook",
      "buildAgentsCopilotStudio": "Möglichkeit, Agenten mit Copilot Studio zu erstellen",
      "builtInProtections": "Integrierter Schutz wie Verschlüsselung und Anmeldung mit Multi-Faktor-Authentifizierung",
      "enhancedSecurityConditionalAccess": "Erweiterte Sicherheit mit Richtlinien für bedingten Zugriff, integrierter Cybersicherheit sowie manuellen Vertraulichkeits- und Aufbewahrungsbezeichnungen",
      "mostAdvancedSecurityOversharing": "Modernste Sicherheit zur Vermeidung von übermäßiger Datenfreigabe, Datenlecks und Non-Compliance",
      "unifiedDataSecurityGovernance": "Einheitliche Lösung zur Vereinfachung von Datensicherheit, Compliance und Governance",
      "comprehensiveXdrLayered": "Umfassendes XDR mit mehrschichtigem Bedrohungsschutz über Geräte, E-Mail, Identitäten und Apps hinweg",
      "costSavings68": "Bis zu 68 % Kosteneinsparungen mit einer konsolidierten Lösung, die einzelne Sicherheitslösungen ersetzt",
      "comprehensiveXdrCapabilities": "Umfassende XDR-Funktionen über Geräte, E-Mail, Identitäten und Apps hinweg",
      "machineSpeedDefence": "Abwehr in Maschinengeschwindigkeit mit AI-gestützter Erkennung von und Reaktion auf Identitätsrisiken",
      "preventativeControlsPosture": "Integrierte präventive Kontrollen und Funktionen zum Sicherheitsstatus-Management",
      "costSavings65": "Bis zu 65 % Kosteneinsparungen mit einer konsolidierten Lösung, die einzelne Sicherheitslösungen ersetzt",
      "aiDataLossPrevention": "AI-gestützte Verhinderung von Datenverlust über E-Mail, Dateien und Apps hinweg",
      "automatedClassificationRecords": "Automatisierte Klassifizierung, Bezeichnung und Datensatzverwaltung",
      "integratedComplianceTools": "Integrierte Compliance-Tools zur Optimierung von Untersuchungen und Durchsetzung von Beweissicherungen",
      "costSavings47": "Bis zu 47 % Kosteneinsparungen mit einer konsolidierten Lösung, die einzelne Sicherheitslösungen ersetzt"
    }
  },
  "nb": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Frigjør AI-drevet produktivitet",
        "oneLiner": "bring generativ AI direkte inn i Microsoft 365-appene folk bruker hver dag",
        "description": "Alt-i-ett AI-produktivitetsoppgradering, innebygd i appene folk bruker hver dag."
      },
      "copilotBusinessSecurity": {
        "tagline": "Frigjør sikker AI-transformasjon",
        "oneLiner": "kombiner AI-drevet produktivitet og sterke sikkerhetskontroller i én løsning",
        "description": "AI-drevet produktivitet og sikkerhet i én omfattende løsning."
      },
      "businessE5": {
        "tagline": "Styrk sikkerhet og AI-produktivitet",
        "oneLiner": "lever den sikreste AI-opplevelsen til de ansatte og beskytt sensitive data automatisk",
        "description": "Den sikreste AI-løsningen for bedrifter."
      },
      "businessPremium": {
        "tagline": "Løft sikkerhet og samsvar",
        "oneLiner": "styrk sikkerheten på tvers av enheter, e-post, identiteter og apper",
        "description": "Forbedret sikkerhet på tvers av enheter, e-post, identiteter og apper til SMB-pris."
      },
      "complianceE5": {
        "tagline": "Løft trusselbeskyttelse",
        "oneLiner": "sikre, styr og oppretthold samsvar på tvers av hele datamiljøet ditt",
        "description": "Enhetlig tilnærming til datasikkerhet, samsvar og styring."
      },
      "businessSecurityCompliance": {
        "tagline": "Løft samsvar og styring",
        "oneLiner": "bygg sikkerhet og samsvar på bedriftsnivå samtidig som du optimaliserer lisenskostnadene med opptil 68 %",
        "description": "Alt-i-ett-beskyttelse mot interne og eksterne trusler, samtidig som du sparer opptil 68% av kostnaden."
      }
    },
    "features": {
      "webMobileDesktop": "Nett-, mobil- og skrivebordsversjoner av produktivitetsapper",
      "aiSolutionGrounded": "Alt-i-ett AI-løsning basert på arbeidsdata med chat, agenter og søk",
      "builtInProtections": "Innebygd beskyttelse som kryptering og flertrinns-pålogging",
      "everythingBusinessStandardCopilot": "Alt i Business Standard og Copilot Business",
      "conditionalAccess": "Retningslinjer for betinget tilgang basert på identitet, enhet, plassering og nettverk",
      "enhancedCyberthreat": "Forbedret beskyttelse mot cybertrusler",
      "manualSensitivityLabels": "Manuell datasensitivitet og oppbevaringsetikett",
      "everythingPremiumCopilot": "Alt i Business Premium og Copilot Business.",
      "userSessionRisk": "Bruker- og øktrisiko og tilgangskontroll",
      "automaticSensitivityLabels": "Automatisk sensitivitet og oppbevaringsetiketter.",
      "advancedDataSecurity": "Avansert datasikkerhet og samsvarskontroll",
      "detectionRiskyUsage": "Deteksjon og undersøkelse av risikabel bruk",
      "everythingPremium": "Alt i Business Premium",
      "comprehensiveXdr": "Omfattende XDR-funksjoner",
      "aiIdentityRisk": "AI-drevet identitetsrisikodeteksjon og automatisert respons",
      "aiEndpointSecurity": "AI-drevet endepunktsikkerhet",
      "aiPhishingProtection": "Forbedret AI-drevet phishing-beskyttelse",
      "security400Apps": "Sikkerhet på tvers av over 400 AI-apper",
      "aiDataLossPrevention": "AI-drevet forebygging av datatap på tvers av e-poster, filer og apper",
      "automatedClassification": "Automatisert klassifiseringsmerking og arkivhåndtering",
      "simplifiedCompliance": "Forenklet samsvarsstatus",
      "insiderRiskDetection": "Deteksjon og utbedring av innsiderisiko",
      "unifiedDataSecurity": "Enhetlig løsning for datasikkerhet, samsvar og styring",
      "comprehensiveXdrLayered": "Omfattende XDR med lagdelt trusselbeskyttelse",
      "advancedComplianceIdentity": "Avansert samsvar og identitetshåndtering",
      "endToEndGovernance": "End-to-end-styringsfunksjoner"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "Alt-i-ett AI-løsning basert på unike arbeidsdata for svar som er relevante for organisasjonens kontekst",
      "aiBuiltIntoApps": "AI innebygd i apper folk bruker hver dag, som Word, PowerPoint, Excel, Teams og Outlook",
      "buildAgentsCopilotStudio": "Mulighet til å bygge agenter med Copilot Studio",
      "builtInProtections": "Innebygd beskyttelse som kryptering og flerfaktorpålogging",
      "enhancedSecurityConditionalAccess": "Forbedret sikkerhet med policyer for betinget tilgang, integrert cybersikkerhet og manuelle etiketter for datasensitivitet og oppbevaring",
      "mostAdvancedSecurityOversharing": "Den mest avanserte sikkerheten for å forhindre overdeling av data, datalekkasjer og manglende samsvar",
      "unifiedDataSecurityGovernance": "Samlet løsning for å forenkle datasikkerhet, samsvar og styring",
      "comprehensiveXdrLayered": "Omfattende XDR med lagdelt trusselbeskyttelse på tvers av enheter, e-post, identiteter og apper",
      "costSavings68": "Opptil 68 % kostnadsbesparelser med en konsolidert løsning som erstatter enkeltstående sikkerhetsløsninger",
      "comprehensiveXdrCapabilities": "Omfattende XDR-funksjoner på tvers av enheter, e-post, identiteter og apper",
      "machineSpeedDefence": "Forsvar i maskinhastighet med AI-drevet deteksjon av og respons på identitetsrisiko",
      "preventativeControlsPosture": "Innebygde forebyggende kontroller og funksjoner for sikkerhetsstyring",
      "costSavings65": "Opptil 65 % kostnadsbesparelser med en konsolidert løsning som erstatter enkeltstående sikkerhetsløsninger",
      "aiDataLossPrevention": "AI-drevet forhindring av datatap på tvers av e-post, filer og apper",
      "automatedClassificationRecords": "Automatisert klassifisering, merking og journalføring",
      "integratedComplianceTools": "Integrerte samsvarsverktøy for å effektivisere undersøkelser og håndheve juridiske oppbevaringer",
      "costSavings47": "Opptil 47 % kostnadsbesparelser med en konsolidert løsning som erstatter enkeltstående sikkerhetsløsninger"
    }
  },
  "sv": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Frigör AI-driven produktivitet",
        "oneLiner": "ta in generativ AI direkt i de Microsoft 365-appar som folk använder varje dag",
        "description": "Allt-i-ett AI-produktivitetsuppgradering, inbyggd i de appar som människor använder varje dag."
      },
      "copilotBusinessSecurity": {
        "tagline": "Frigör säker AI-transformation",
        "oneLiner": "kombinera AI-driven produktivitet och starka säkerhetskontroller i en lösning",
        "description": "AI-driven produktivitet och säkerhet i en heltäckande lösning."
      },
      "businessE5": {
        "tagline": "Stärk säkerhet och AI-produktivitet",
        "oneLiner": "leverera den säkraste AI-upplevelsen till dina medarbetare och skydda känsliga data automatiskt",
        "description": "Den säkraste AI-lösningen för företag."
      },
      "businessPremium": {
        "tagline": "Lyft säkerhet och efterlevnad",
        "oneLiner": "stärk säkerheten över enheter, e-post, identiteter och appar",
        "description": "Förbättrad säkerhet för enheter, e-post, identiteter och appar till SMB-pris."
      },
      "complianceE5": {
        "tagline": "Lyft hotskydd",
        "oneLiner": "skydda, styr och säkerställ efterlevnad i hela din datamiljö",
        "description": "Enhetlig strategi för datasäkerhet, efterlevnad och styrning."
      },
      "businessSecurityCompliance": {
        "tagline": "Lyft efterlevnad och styrning",
        "oneLiner": "bygg säkerhet och efterlevnad på företagsnivå samtidigt som du optimerar licenskostnaderna med upp till 68 %",
        "description": "Allt-i-ett-skydd för interna och externa hot samtidigt som du sparar upp till 68 % av kostnaderna."
      }
    },
    "features": {
      "webMobileDesktop": "Webb-, mobil- och skrivbordsversioner av produktivitetsappar",
      "aiSolutionGrounded": "Allt-i-ett AI-lösning grundad i arbetsdata med chatt, agenter och sökning",
      "builtInProtections": "Inbyggda skydd som kryptering och inloggning med flera faktorer",
      "everythingBusinessStandardCopilot": "Allt inom Business Standard och Copilot Business",
      "conditionalAccess": "Principer för villkorad åtkomst baserade på identitet, enhet, plats och nätverk",
      "enhancedCyberthreat": "Förbättrat skydd mot cyberhot",
      "manualSensitivityLabels": "Etiketter för manuell datakänslighet och bevarande av data.",
      "everythingPremiumCopilot": "Allt i Business Premium och Copilot Business.",
      "userSessionRisk": "Användar- och sessionsrisk och åtkomstkontroll",
      "automaticSensitivityLabels": "Automatisk känslighet och retentionsetiketter.",
      "advancedDataSecurity": "Avancerad datasäkerhet och efterlevnadskontroll",
      "detectionRiskyUsage": "Upptäckt och undersökning av riskfylld användning",
      "everythingPremium": "Allt inom Business Premium",
      "comprehensiveXdr": "Omfattande XDR-funktioner",
      "aiIdentityRisk": "AI-driven identifiering av identitetsrisker och automatiserad respons",
      "aiEndpointSecurity": "AI-driven slutpunktssäkerhet",
      "aiPhishingProtection": "Förbättrat AI-drivet phishing-skydd",
      "security400Apps": "Säkerhet över 400+ AI-appar",
      "aiDataLossPrevention": "AI-drivet skydd mot dataförlust i e-post, filer och appar",
      "automatedClassification": "Automatiserad klassificering, märkning och dokumenthantering",
      "simplifiedCompliance": "Förenklad compliance-hållning",
      "insiderRiskDetection": "Upptäckt och åtgärdande av insiderrisker",
      "unifiedDataSecurity": "Enhetlig lösning för datasäkerhet, efterlevnad och styrning",
      "comprehensiveXdrLayered": "Omfattande XDR med skydd mot hot i flera lager",
      "advancedComplianceIdentity": "Avancerad efterlevnads- och identitetshantering",
      "endToEndGovernance": "Heltäckande styrningsmöjligheter"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "Allt-i-ett AI-lösning, grundad i unika arbetsdata för svar som är relevanta för organisationens kontext",
      "aiBuiltIntoApps": "AI inbyggd i appar som folk använder varje dag, såsom Word, PowerPoint, Excel, Teams och Outlook",
      "buildAgentsCopilotStudio": "Möjlighet att bygga agenter med Copilot Studio",
      "builtInProtections": "Inbyggda skydd som kryptering och inloggning med flerfaktorsautentisering",
      "enhancedSecurityConditionalAccess": "Förbättrad säkerhet med principer för villkorlig åtkomst, integrerad cybersäkerhet och manuella etiketter för datakänslighet och kvarhållning",
      "mostAdvancedSecurityOversharing": "Den mest avancerade säkerheten för att förhindra överdelning av data, dataläckor och bristande efterlevnad",
      "unifiedDataSecurityGovernance": "Enhetlig lösning för att förenkla datasäkerhet, efterlevnad och styrning",
      "comprehensiveXdrLayered": "Omfattande XDR med skiktat hotskydd över enheter, e-post, identiteter och appar",
      "costSavings68": "Upp till 68 % kostnadsbesparingar med en konsoliderad lösning som ersätter separata säkerhetslösningar",
      "comprehensiveXdrCapabilities": "Omfattande XDR-funktioner över enheter, e-post, identiteter och appar",
      "machineSpeedDefence": "Försvar i maskinhastighet med AI-driven identifiering av och respons på identitetsrisker",
      "preventativeControlsPosture": "Inbyggda förebyggande kontroller och funktioner för säkerhetsstatushantering",
      "costSavings65": "Upp till 65 % kostnadsbesparingar med en konsoliderad lösning som ersätter separata säkerhetslösningar",
      "aiDataLossPrevention": "AI-driven förhindring av dataförlust över e-post, filer och appar",
      "automatedClassificationRecords": "Automatiserad klassificering, märkning och arkivhantering",
      "integratedComplianceTools": "Integrerade efterlevnadsverktyg för att effektivisera utredningar och tillämpa rättsliga spärrar",
      "costSavings47": "Upp till 47 % kostnadsbesparingar med en konsoliderad lösning som ersätter separata säkerhetslösningar"
    }
  },
  "fr": {
    "plans": {
      "copilotBusiness": {
        "tagline": "Libérez une productivité optimisée par l'IA",
        "oneLiner": "intégrez l'IA générative directement dans les applications Microsoft 365 utilisées au quotidien",
        "description": "Mise à niveau tout-en-un de la productivité IA, intégrée dans les applications utilisées au quotidien."
      },
      "copilotBusinessSecurity": {
        "tagline": "Libérez une transformation sécurisée par l'IA",
        "oneLiner": "combinez la productivité optimisée par l'IA et de solides contrôles de sécurité dans une seule solution",
        "description": "Productivité et sécurité optimisées par l’IA dans une solution complète."
      },
      "businessE5": {
        "tagline": "Renforcez la sécurité et la productivité de l'IA",
        "oneLiner": "offrez l'expérience d'IA la plus sécurisée à vos employés et protégez automatiquement les données sensibles",
        "description": "La solution IA la plus sécurisée pour les entreprises."
      },
      "businessPremium": {
        "tagline": "Rehaussez la sécurité et la conformité",
        "oneLiner": "renforcez la sécurité sur les appareils, les courriels, les identités et les applications",
        "description": "Sécurité renforcée sur les appareils, les courriels, les identités et les applications au prix PME."
      },
      "complianceE5": {
        "tagline": "Rehaussez la protection contre les menaces",
        "oneLiner": "sécurisez, gérez et assurez la conformité dans l'ensemble de votre patrimoine de données",
        "description": "Approche unifiée de la sécurité des données, de la conformité et de la gouvernance."
      },
      "businessSecurityCompliance": {
        "tagline": "Rehaussez la conformité et la gouvernance",
        "oneLiner": "bâtissez une sécurité et une conformité de calibre entreprise tout en optimisant les coûts de licence jusqu'à 68 %",
        "description": "Protection tout-en-un contre les menaces internes et externes avec des économies allant jusqu’à 68 %."
      }
    },
    "features": {
      "webMobileDesktop": "Versions Web, mobile et bureau des applications de productivité",
      "aiSolutionGrounded": "Solution IA tout-en-un ancrée dans les données professionnelles avec clavardage, agents et recherche",
      "builtInProtections": "Protections intégrées comme le chiffrement et la connexion multifacteur",
      "everythingBusinessStandardCopilot": "Tout ce qui est inclus dans Business Standard et Copilot Business",
      "conditionalAccess": "Politiques d’accès conditionnel basées sur l’identité, l’appareil, l’emplacement et le réseau",
      "enhancedCyberthreat": "Protection renforcée contre les cybermenaces",
      "manualSensitivityLabels": "Étiquettes manuelles de sensibilité et de conservation des données",
      "everythingPremiumCopilot": "Tout ce qui est inclus dans Business Premium et Copilot Business",
      "userSessionRisk": "Contrôle des risques d’utilisateur et de session et contrôle d’accès",
      "automaticSensitivityLabels": "Étiquettes automatiques de sensibilité et de conservation.",
      "advancedDataSecurity": "Contrôle avancé de la sécurité des données et de la conformité",
      "detectionRiskyUsage": "Détection et investigation des utilisations à risque",
      "everythingPremium": "Tout ce qui est inclus dans Business Premium",
      "comprehensiveXdr": "Capacités XDR complètes",
      "aiIdentityRisk": "Détection des risques d’identité pilotée par l’IA et réponse automatisée",
      "aiEndpointSecurity": "Sécurité des terminaux optimisée par l’IA",
      "aiPhishingProtection": "Protection anti-hameçonnage renforcée par l’IA",
      "security400Apps": "Sécurité sur plus de 400 applications IA",
      "aiDataLossPrevention": "Prévention des pertes de données optimisée par l’IA pour les courriels, les fichiers et les applications",
      "automatedClassification": "Étiquetage de classification automatisé et gestion des documents",
      "simplifiedCompliance": "Posture de conformité simplifiée",
      "insiderRiskDetection": "Détection et correction des risques internes",
      "unifiedDataSecurity": "Solution unifiée de sécurité des données, de conformité et de gouvernance",
      "comprehensiveXdrLayered": "XDR complet avec protection multicouche contre les menaces",
      "advancedComplianceIdentity": "Gestion avancée de la conformité et de l’identité",
      "endToEndGovernance": "Capacités de gouvernance de bout en bout"
    },
    "capabilities": {
      "aiSolutionGroundedContext": "Solution d'IA tout-en-un, ancrée dans des données professionnelles uniques pour des réponses pertinentes au contexte de l'organisation",
      "aiBuiltIntoApps": "IA intégrée aux applications utilisées au quotidien comme Word, PowerPoint, Excel, Teams et Outlook",
      "buildAgentsCopilotStudio": "Possibilité de créer des agents avec Copilot Studio",
      "builtInProtections": "Protections intégrées comme le chiffrement et la connexion multifacteur",
      "enhancedSecurityConditionalAccess": "Sécurité renforcée avec des stratégies d'accès conditionnel, une cybersécurité intégrée et des étiquettes manuelles de sensibilité et de conservation des données",
      "mostAdvancedSecurityOversharing": "La sécurité la plus avancée pour prévenir le partage excessif de données, les fuites de données et la non-conformité",
      "unifiedDataSecurityGovernance": "Solution unifiée pour simplifier la sécurité des données, la conformité et la gouvernance",
      "comprehensiveXdrLayered": "XDR complet avec protection multicouche contre les menaces sur les appareils, les courriels, les identités et les applications",
      "costSavings68": "Jusqu'à 68 % d'économies grâce à une solution consolidée qui remplace les solutions de sécurité ponctuelles",
      "comprehensiveXdrCapabilities": "Capacités XDR complètes sur les appareils, les courriels, les identités et les applications",
      "machineSpeedDefence": "Défense à la vitesse de la machine avec détection et réponse aux risques d'identité optimisées par l'IA",
      "preventativeControlsPosture": "Contrôles préventifs intégrés et capacités de gestion de la posture",
      "costSavings65": "Jusqu'à 65 % d'économies grâce à une solution consolidée qui remplace les solutions de sécurité ponctuelles",
      "aiDataLossPrevention": "Prévention des pertes de données optimisée par l'IA sur les courriels, les fichiers et les applications",
      "automatedClassificationRecords": "Classification, étiquetage et gestion des dossiers automatisés",
      "integratedComplianceTools": "Outils de conformité intégrés pour rationaliser les enquêtes et appliquer les conservations à des fins juridiques",
      "costSavings47": "Jusqu'à 47 % d'économies grâce à une solution consolidée qui remplace les solutions de sécurité ponctuelles"
    }
  }
};
