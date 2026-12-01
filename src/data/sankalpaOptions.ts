export const DEFAULT_RASHI = "Shubha Rashi (ಶುಭ ರಾಶಿ)";
export const DEFAULT_NAKSHATRA = "Shubha Nakshatra (ಶುಭ ನಕ್ಷತ್ರ)";

/** All 12 Hindu Rashis in order, followed by Shubha Rashi at the end. */
export const RASHI_OPTIONS: readonly string[] = [
  "Mesha (ಮೇಷ)",
  "Vrishabha (ವೃಷಭ)",
  "Mithuna (ಮಿಥುನ)",
  "Karkataka (ಕರ್ಕಾಟಕ)",
  "Simha (ಸಿಂಹ)",
  "Kanya (ಕನ್ಯಾ)",
  "Tula (ತುಲಾ)",
  "Vrischika (ವೃಶ್ಚಿಕ)",
  "Dhanu (ಧನು)",
  "Makara (ಮಕರ)",
  "Kumbha (ಕುಂಭ)",
  "Meena (ಮೀನ)",
  DEFAULT_RASHI,
] as const;

/** All 27 Hindu Nakshatras in order, followed by Shubha Nakshatra at the end. */
export const NAKSHATRA_OPTIONS: readonly string[] = [
  "Ashwini (ಅಶ್ವಿನಿ)",
  "Bharani (ಭರಣಿ)",
  "Krittika (ಕೃತ್ತಿಕಾ)",
  "Rohini (ರೋಹಿಣಿ)",
  "Mrigashira (ಮೃಗಶಿರಾ)",
  "Ardra (ಆರ್ದ್ರಾ)",
  "Punarvasu (ಪುನರ್ವಸು)",
  "Pushya (ಪುಷ್ಯ)",
  "Ashlesha (ಆಶ್ಲೇಷಾ)",
  "Magha (ಮಘಾ)",
  "Purva Phalguni (ಪೂರ್ವ ಫಲ್ಗುಣಿ)",
  "Uttara Phalguni (ಉತ್ತರ ಫಲ್ಗುಣಿ)",
  "Hasta (ಹಸ್ತ)",
  "Chitra (ಚಿತ್ರಾ)",
  "Swati (ಸ್ವಾತಿ)",
  "Vishakha (ವಿಶಾಖಾ)",
  "Anuradha (ಅನುರಾಧಾ)",
  "Jyeshtha (ಜ್ಯೇಷ್ಠಾ)",
  "Mula (ಮೂಲಾ)",
  "Purva Ashadha (ಪೂರ್ವಾಷಾಢಾ)",
  "Uttara Ashadha (ಉತ್ತರಾಷಾಢಾ)",
  "Shravana (ಶ್ರಾವಣ)",
  "Dhanishta (ಧನಿಷ್ಠಾ)",
  "Shatabhisha (ಶತಭಿಷಾ)",
  "Purva Bhadrapada (ಪೂರ್ವ ಭಾದ್ರಪದ)",
  "Uttara Bhadrapada (ಉತ್ತರ ಭಾದ್ರಪದ)",
  "Revati (ರೇವತಿ)",
  DEFAULT_NAKSHATRA,
] as const;
