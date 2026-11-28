// The microphone check (MicCheck.vue): pick the input, then see it heard.
export default {
  mic: {
    label: "Mikrofon",
    default: "Standardmikrofon",
    test: "Mikrofon testen",
    stopTest: "Test beenden",
    level: "Mikrofonpegel",
    couldNotOpen: "Dieses Mikrofon konnte nicht geöffnet werden",
    noInput: "Wir nehmen keinen Ton auf.",
    noInputMulti:
      "Wählen Sie oben ein anderes Mikrofon und prüfen Sie, dass es nicht stummgeschaltet ist.",
    noInputSingle:
      "Prüfen Sie, dass Ihr Mikrofon nicht stummgeschaltet und der Eingangspegel hoch ist.",
    listening: "Sprechen Sie zum Testen…",
    hearing: "Wir hören Sie",
  },
};
