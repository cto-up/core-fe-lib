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
  // SpeakerCheck.vue: pick where the voices play, then hear it.
  speaker: {
    label: "Lautsprecher",
    default: "Standardlautsprecher",
    test: "Lautsprecher testen",
    playing: "Wiedergabe…",
    couldNotPlay: "Wiedergabe auf diesem Lautsprecher nicht möglich",
    unsupported:
      "Dieser Browser gibt den Ton auf dem Ausgang wieder, der in den Einstellungen Ihres Geräts gewählt ist.",
  },
};
