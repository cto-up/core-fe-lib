// The microphone check (MicCheck.vue): pick the input, then see it heard.
export default {
  mic: {
    label: "Micro",
    default: "Micro par défaut",
    test: "Tester le micro",
    stopTest: "Arrêter le test",
    level: "Niveau du micro",
    couldNotOpen: "Impossible d'ouvrir ce micro",
    noInput: "Nous ne captons aucun son.",
    noInputMulti:
      "Choisissez un autre micro ci-dessus et vérifiez qu'il n'est pas coupé.",
    noInputSingle:
      "Vérifiez que votre micro n'est pas coupé et que son volume est monté.",
    listening: "Parlez pour tester…",
    hearing: "On vous entend",
  },
  // SpeakerCheck.vue: pick where the voices play, then hear it.
  speaker: {
    label: "Haut-parleur",
    default: "Haut-parleur par défaut",
    test: "Tester le haut-parleur",
    playing: "Lecture…",
    couldNotPlay: "Impossible de jouer sur ce haut-parleur",
    unsupported:
      "Ce navigateur joue le son sur la sortie choisie dans les réglages de votre appareil.",
  },
};
