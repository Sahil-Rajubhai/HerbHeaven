import { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext();

// UI labels for static text
export const uiLabels = {
  en: {
    home: "Home",
    explorePlants: "Explore Plants",
    aiPlantsIdentification: "AI Plants Identification",
    sage: "Sage",
    language: "Language",
    english: "English",
    hindi: "हिंदी",
    family: "Family",
    genus: "Genus",
    size: "Size",
    viewMore: "View More",
    plantSize: "Plant Size",
    nativeRegion: "Native Region",
    preferredClimate: "Preferred Climate",
    requiredSunlight: "Required Sunlight",
    requiredSoil: "Required Soil",
    ayushApplication: "AYUSH Application",
    healthBenefits: "Health Benefits",
    ayurveda: "Ayurveda",
    unani: "Unani",
    siddha: "Siddha",
    partUsedInMedicinal: "Part used in medicinal",
    activeCompoundsInPlants: "Active compounds in plants",
    therapeuticPropertiesInPlants: "Therapeutic properties in plants",
    dosageForm: "Dosage Form",
    images: "Images",
    videos: "Videos",
    "3dView": "3D View",
    dayNightMode: "Day/Night Mode",
    aiSuggested: "AI Suggested",
    searchPlaceholder: "Search your herbal plant by name!",
    search: "Search",
    noPlantFound: "No plant found!",
    exploreHealing: "Explore the Healing Power of Plants and Herbs",
    scientificName: "Scientific Name",
    matchFound: "Match Found!",
    identificationResults: "Identification Results",
    viewFullDetails: "View Full Details",
    therapeuticProperties: "Therapeutic Properties",
    myLearning: "My Learning",
    bookmarks: "Bookmarks",
    notes: "Notes",
    loginRequired: "Login Required",
    loginToAccess: "Please login to access your notes and bookmarks.",
    signIn: "Sign In",
    noBookmarks:
      "No bookmarks yet. Explore plants and bookmark your favorites!",
    noNotes: "No notes yet. Start taking notes as you learn about plants!",
    newNote: "New Note",
    addNewNote: "Add a New Note",
    selectPlant: "Select a plant...",
    writeNote: "Write your note here...",
    save: "Save",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    addNote: "Add Note",
    saving: "Saving...",
    // Auth
    welcomeBack: "Welcome Back",
    signInToAccount: "Sign in to your HerbHeaven account",
    email: "Email",
    password: "Password",
    signingIn: "Signing in...",
    dontHaveAccount: "Don't have an account?",
    createOne: "Create one",
    createAccount: "Create Account",
    joinHerbHeaven: "Join HerbHeaven to explore medicinal plants",
    fullName: "Full Name",
    iAmA: "I am a",
    student: "Student",
    researcher: "Researcher",
    generalUser: "General User",
    institution: "Institution",
    optional: "optional",
    confirmPassword: "Confirm Password",
    creatingAccount: "Creating account...",
    alreadyHaveAccount: "Already have an account?",
    passwordsDoNotMatch: "Passwords do not match.",
    // Profile
    profile: "Profile",
    security: "Security",
    logout: "Logout",
    personalDetails: "Personal Details",
    role: "Role",
    bio: "Bio",
    bioPlaceholder: "Tell us a bit about yourself...",
    profileUpdated: "Profile updated successfully!",
    passwordChanged: "Password changed successfully!",
    saveChanges: "Save Changes",
    changePassword: "Change Password",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmNewPassword: "Confirm New Password",
    changing: "Changing...",
    // Navbar
    login: "Login",
    // Plant Details
    removeBookmark: "Remove bookmark",
    bookmarkThisPlant: "Bookmark this plant",
    addANote: "Add a note",
    // Plant Visuals
    close: "Close",
    plantKnowledgeOnPlay: "Plant Knowledge on Play",
    // Landing
    greenVerse: "GreenVerse",
    herbHeaven: "HerbHeaven",
    discoverHealing: "Discover the Healing Power of Nature!",
    exploreVirtualGarden: "Explore a Virtual Herbal Garden and",
    uncoverSecrets: "Uncover the Secrets",
    ancientHealing: "of Ancient Healing Practices.",
    findPlant: "Find your herbal plant!",
    explore: "Explore",
    model3d: "3D Model",
    // Plant Identifier
    plantIdentifier: "Plant Identifier",
    captureOrUpload: "Capture or upload an image to identify plants instantly",
    uploadImage: "Upload Image",
    camera: "Camera",
    cameraError:
      "Unable to access camera. Please check permissions or use upload mode.",
    startingCamera: "Starting camera...",
    capture: "Capture",
    cancelCapture: "Cancel",
    selectImageFirst: "Please select or capture an image first",
    identifying: "Identifying...",
    identifyPlant: "Identify Plant",
    clear: "Clear",
    analyzingImage: "Analyzing your plant image...",
    commonName: "Common name",
    noResultsReturned: "No results returned.",
    confidence: "Confidence",
    // Sage
    sageAssistant: "Sage AI Assistant",
    askSage: "Ask Sage anything...",
    somethingWentWrong: "Sorry, something went wrong. Please try again.",
    // Admin
    adminPanel: "Admin Panel",
    adminDashboard: "Dashboard",
    adminManageUsers: "Manage Users",
    adminTotalUsers: "Total Users",
    adminTotalPlants: "Total Plants",
    adminTotalBookmarks: "Total Bookmarks",
    adminTotalNotes: "Total Notes",
    adminRecentSignups: "Recent Signups (7d)",
    adminRoleBreakdown: "Role Breakdown",
    adminUserName: "Name",
    adminJoined: "Joined",
    adminActions: "Actions",
    adminLoading: "Loading admin data...",
    adminNoUsers: "No users found.",
    adminDeleteConfirm: "Are you sure you want to delete",
    adminUserDeleted: "User deleted successfully.",
    adminRoleUpdated: "Role updated successfully.",
    // Plant Management
    adminManagePlants: "Manage Plants",
    adminNoPlants: "No plants found.",
    plantFormSearch: "Search plants...",
    plantFormAddTitle: "Add Plant",
    plantFormEditTitle: "Edit Plant",
    plantFormId: "ID",
    plantFormPlantName: "Plant Name",
    plantFormBasicInfo: "Basic Information",
    plantFormScientificName: "Scientific Name",
    plantFormCommonNames: "Common Names",
    plantFormCommonNamesHi: "Common Names (Hindi)",
    plantFormCommaSep: "comma separated",
    plantFormFamily: "Family",
    plantFormGenus: "Genus",
    plantFormDescription: "Description",
    plantFormSize: "Size",
    plantFormHabitat: "Habitat & Distribution",
    plantFormNativeRegion: "Native Region",
    plantFormClimate: "Preferred Climate",
    plantFormSoil: "Soil Requirements",
    plantFormSunlight: "Sunlight Needs",
    plantFormMedicinal: "Medicinal Uses",
    plantFormTherapeutic: "Therapeutic Properties",
    plantFormPartUsed: "Part Used",
    plantFormAyush: "Applications in AYUSH",
    plantFormPhytochem: "Phytochemistry",
    plantFormCompounds: "Active Compounds",
    plantFormBenefits: "Health Benefits",
    plantFormDosage: "Dosage Forms",
    plantFormImages: "Images",
    plantFormExistingImages: "Current images (hover to remove)",
    plantFormNewImages: "New images to upload",
    plantFormUploadImages: "Upload Images",
    plantFormSaving: "Saving...",
    plantFormUpdate: "Update Plant",
    plantFormAdd: "Add Plant",
    plantFormRequired: "Scientific name and common names are required.",
    plantFormUpdated: "Plant updated successfully.",
    plantFormAdded: "Plant added successfully.",
    plantFormDeleted: "Plant deleted successfully.",
  },
  hi: {
    home: "होम",
    explorePlants: "पौधों का अन्वेषण करें",
    aiPlantsIdentification: "AI पौधा पहचान",
    sage: "सेज",
    language: "भाषा",
    english: "English",
    hindi: "हिंदी",
    family: "परिवार",
    genus: "वंश",
    size: "आकार",
    viewMore: "और देखें",
    plantSize: "पौधे का आकार",
    nativeRegion: "मूल क्षेत्र",
    preferredClimate: "पसंदीदा जलवायु",
    requiredSunlight: "आवश्यक धूप",
    requiredSoil: "आवश्यक मिट्टी",
    ayushApplication: "आयुष अनुप्रयोग",
    healthBenefits: "स्वास्थ्य लाभ",
    ayurveda: "आयुर्वेद",
    unani: "यूनानी",
    siddha: "सिद्ध",
    partUsedInMedicinal: "औषधि में प्रयुक्त भाग",
    activeCompoundsInPlants: "पौधों में सक्रिय यौगिक",
    therapeuticPropertiesInPlants: "पौधों में चिकित्सीय गुण",
    dosageForm: "खुराक का रूप",
    images: "चित्र",
    videos: "वीडियो",
    "3dView": "3D दृश्य",
    dayNightMode: "दिन/रात मोड",
    aiSuggested: "AI सुझाव",
    searchPlaceholder: "अपने जड़ी-बूटी पौधे को नाम से खोजें!",
    search: "खोजें",
    noPlantFound: "कोई पौधा नहीं मिला!",
    exploreHealing: "पौधों और जड़ी-बूटियों की उपचार शक्ति का अन्वेषण करें",
    scientificName: "वैज्ञानिक नाम",
    matchFound: "मिलान मिला!",
    identificationResults: "पहचान परिणाम",
    viewFullDetails: "पूर्ण विवरण देखें",
    therapeuticProperties: "चिकित्सीय गुण",
    myLearning: "मेरी शिक्षा",
    bookmarks: "बुकमार्क",
    notes: "नोट्स",
    loginRequired: "लॉगिन आवश्यक",
    loginToAccess: "अपने नोट्स और बुकमार्क तक पहुँचने के लिए कृपया लॉगिन करें।",
    signIn: "साइन इन",
    noBookmarks:
      "अभी तक कोई बुकमार्क नहीं। पौधों का अन्वेषण करें और अपने पसंदीदा बुकमार्क करें!",
    noNotes:
      "अभी तक कोई नोट नहीं। पौधों के बारे में सीखते हुए नोट्स लेना शुरू करें!",
    newNote: "नया नोट",
    addNewNote: "नया नोट जोड़ें",
    selectPlant: "एक पौधा चुनें...",
    writeNote: "अपना नोट यहाँ लिखें...",
    save: "सहेजें",
    cancel: "रद्द करें",
    edit: "संपादित करें",
    delete: "हटाएं",
    addNote: "नोट जोड़ें",
    saving: "सहेज रहे हैं...",
    // Auth
    welcomeBack: "वापस स्वागत है",
    signInToAccount: "अपने HerbHeaven खाते में साइन इन करें",
    email: "ईमेल",
    password: "पासवर्ड",
    signingIn: "साइन इन हो रहा है...",
    dontHaveAccount: "खाता नहीं है?",
    createOne: "बनाएं",
    createAccount: "खाता बनाएं",
    joinHerbHeaven: "औषधीय पौधों का अन्वेषण करने के लिए HerbHeaven से जुड़ें",
    fullName: "पूरा नाम",
    iAmA: "मैं हूँ",
    student: "छात्र",
    researcher: "शोधकर्ता",
    generalUser: "सामान्य उपयोगकर्ता",
    institution: "संस्थान",
    optional: "वैकल्पिक",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    creatingAccount: "खाता बनाया जा रहा है...",
    alreadyHaveAccount: "पहले से खाता है?",
    passwordsDoNotMatch: "पासवर्ड मेल नहीं खाते।",
    // Profile
    profile: "प्रोफ़ाइल",
    security: "सुरक्षा",
    logout: "लॉगआउट",
    personalDetails: "व्यक्तिगत विवरण",
    role: "भूमिका",
    bio: "परिचय",
    bioPlaceholder: "अपने बारे में कुछ बताएं...",
    profileUpdated: "प्रोफ़ाइल सफलतापूर्वक अपडेट हुई!",
    passwordChanged: "पासवर्ड सफलतापूर्वक बदला गया!",
    saveChanges: "बदलाव सहेजें",
    changePassword: "पासवर्ड बदलें",
    currentPassword: "वर्तमान पासवर्ड",
    newPassword: "नया पासवर्ड",
    confirmNewPassword: "नए पासवर्ड की पुष्टि करें",
    changing: "बदल रहे हैं...",
    // Navbar
    login: "लॉगिन",
    // Plant Details
    removeBookmark: "बुकमार्क हटाएं",
    bookmarkThisPlant: "इस पौधे को बुकमार्क करें",
    addANote: "नोट जोड़ें",
    // Plant Visuals
    close: "बंद करें",
    plantKnowledgeOnPlay: "पौधे का ज्ञान सुनें",
    // Landing
    greenVerse: "ग्रीनवर्स",
    herbHeaven: "HerbHeaven",
    discoverHealing: "प्रकृति की उपचार शक्ति खोजें!",
    exploreVirtualGarden: "एक आभासी जड़ी-बूटी उद्यान का अन्वेषण करें और",
    uncoverSecrets: "रहस्यों को उजागर करें",
    ancientHealing: "प्राचीन उपचार पद्धतियों के।",
    findPlant: "अपना जड़ी-बूटी पौधा खोजें!",
    explore: "अन्वेषण करें",
    model3d: "3D मॉडल",
    // Plant Identifier
    plantIdentifier: "पौधा पहचानकर्ता",
    captureOrUpload: "पौधों की तुरंत पहचान के लिए चित्र खींचें या अपलोड करें",
    uploadImage: "चित्र अपलोड करें",
    camera: "कैमरा",
    cameraError:
      "कैमरा एक्सेस करने में असमर्थ। कृपया अनुमतियाँ जाँचें या अपलोड मोड का उपयोग करें।",
    startingCamera: "कैमरा शुरू हो रहा है...",
    capture: "कैप्चर",
    cancelCapture: "रद्द करें",
    selectImageFirst: "कृपया पहले एक चित्र चुनें या कैप्चर करें",
    identifying: "पहचान हो रही है...",
    identifyPlant: "पौधा पहचानें",
    clear: "साफ़ करें",
    analyzingImage: "आपके पौधे के चित्र का विश्लेषण हो रहा है...",
    commonName: "सामान्य नाम",
    noResultsReturned: "कोई परिणाम नहीं मिला।",
    confidence: "विश्वसनीयता",
    // Sage
    sageAssistant: "सेज AI सहायक",
    askSage: "सेज से कुछ भी पूछें...",
    somethingWentWrong: "क्षमा करें, कुछ गलत हो गया। कृपया पुनः प्रयास करें।",
    // Admin
    adminPanel: "व्यवस्थापक पैनल",
    adminDashboard: "डैशबोर्ड",
    adminManageUsers: "उपयोगकर्ता प्रबंधन",
    adminTotalUsers: "कुल उपयोगकर्ता",
    adminTotalPlants: "कुल पौधे",
    adminTotalBookmarks: "कुल बुकमार्क",
    adminTotalNotes: "कुल नोट्स",
    adminRecentSignups: "हाल के साइनअप (7 दिन)",
    adminRoleBreakdown: "भूमिका विवरण",
    adminUserName: "नाम",
    adminJoined: "शामिल हुए",
    adminActions: "कार्यवाही",
    adminLoading: "व्यवस्थापक डेटा लोड हो रहा है...",
    adminNoUsers: "कोई उपयोगकर्ता नहीं मिला।",
    adminDeleteConfirm: "क्या आप इस उपयोगकर्ता को हटाना चाहते हैं",
    adminUserDeleted: "उपयोगकर्ता सफलतापूर्वक हटाया गया।",
    adminRoleUpdated: "भूमिका सफलतापूर्वक अपडेट की गई।",
    // Plant Management
    adminManagePlants: "पौधे प्रबंधन",
    adminNoPlants: "कोई पौधा नहीं मिला।",
    plantFormSearch: "पौधे खोजें...",
    plantFormAddTitle: "पौधा जोड़ें",
    plantFormEditTitle: "पौधा संपादित करें",
    plantFormId: "आईडी",
    plantFormPlantName: "पौधे का नाम",
    plantFormBasicInfo: "मूल जानकारी",
    plantFormScientificName: "वैज्ञानिक नाम",
    plantFormCommonNames: "सामान्य नाम",
    plantFormCommonNamesHi: "सामान्य नाम (हिंदी)",
    plantFormCommaSep: "अल्पविराम से अलग",
    plantFormFamily: "कुल",
    plantFormGenus: "वंश",
    plantFormDescription: "विवरण",
    plantFormSize: "आकार",
    plantFormHabitat: "आवास और वितरण",
    plantFormNativeRegion: "मूल क्षेत्र",
    plantFormClimate: "पसंदीदा जलवायु",
    plantFormSoil: "मिट्टी की आवश्यकताएं",
    plantFormSunlight: "सूर्य प्रकाश की आवश्यकता",
    plantFormMedicinal: "औषधीय उपयोग",
    plantFormTherapeutic: "चिकित्सीय गुण",
    plantFormPartUsed: "उपयोग किया जाने वाला भाग",
    plantFormAyush: "आयुष में अनुप्रयोग",
    plantFormPhytochem: "फाइटोकेमिस्ट्री",
    plantFormCompounds: "सक्रिय यौगिक",
    plantFormBenefits: "स्वास्थ्य लाभ",
    plantFormDosage: "खुराक के रूप",
    plantFormImages: "चित्र",
    plantFormExistingImages: "मौजूदा चित्र (हटाने के लिए होवर करें)",
    plantFormNewImages: "अपलोड करने के लिए नए चित्र",
    plantFormUploadImages: "चित्र अपलोड करें",
    plantFormSaving: "सहेजा जा रहा है...",
    plantFormUpdate: "पौधा अपडेट करें",
    plantFormAdd: "पौधा जोड़ें",
    plantFormRequired: "वैज्ञानिक नाम और सामान्य नाम आवश्यक हैं।",
    plantFormUpdated: "पौधा सफलतापूर्वक अपडेट किया गया।",
    plantFormAdded: "पौधा सफलतापूर्वक जोड़ा गया।",
    plantFormDeleted: "पौधा सफलतापूर्वक हटाया गया।",
  },
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    // Check localStorage for saved preference
    if (typeof window !== "undefined") {
      return localStorage.getItem("app-language") || "en";
    }
    return "en";
  });

  useEffect(() => {
    localStorage.setItem("app-language", language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "hi" : "en"));
  };

  const t = (key) => {
    return uiLabels[language]?.[key] || uiLabels.en[key] || key;
  };

  // Helper to get plant data in current language
  // Plant data structure: field_hi for Hindi, field for English
  const getPlantText = (plant, field) => {
    if (!plant) return "";
    if (language === "hi") {
      const hiField = `${field}_hi`;
      if (plant[hiField]) return plant[hiField];
    }
    return plant[field] || "";
  };

  // For nested objects like habitat_distribution
  const getNestedPlantText = (plant, parentField, childField) => {
    if (!plant || !plant[parentField]) return "";
    const parent = plant[parentField];
    if (language === "hi") {
      const hiField = `${childField}_hi`;
      if (parent[hiField]) return parent[hiField];
    }
    return parent[childField] || "";
  };

  // For arrays like therapeutic_properties
  const getPlantArray = (plant, parentField, arrayField) => {
    if (!plant || !plant[parentField]) return [];
    const parent = plant[parentField];
    if (language === "hi") {
      const hiField = `${arrayField}_hi`;
      if (parent[hiField] && Array.isArray(parent[hiField])) {
        return parent[hiField];
      }
    }
    return parent[arrayField] || [];
  };

  // For deeply nested objects like applications_in_ayush
  const getDeepNestedText = (plant, field1, field2, field3) => {
    if (!plant?.[field1]?.[field2]) return "";
    const obj = plant[field1][field2];
    if (language === "hi") {
      const hiField = `${field3}_hi`;
      if (obj[hiField]) return obj[hiField];
    }
    return obj[field3] || "";
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        toggleLanguage,
        t,
        getPlantText,
        getNestedPlantText,
        getPlantArray,
        getDeepNestedText,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
