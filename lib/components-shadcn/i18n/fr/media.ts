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
};
