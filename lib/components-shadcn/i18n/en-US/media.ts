// The microphone check (MicCheck.vue): pick the input, then see it heard.
export default {
  mic: {
    label: "Microphone",
    default: "Default microphone",
    test: "Test microphone",
    stopTest: "Stop test",
    level: "Microphone level",
    couldNotOpen: "Could not open this microphone",
    noInput: "We are not picking up any sound.",
    noInputMulti: "Pick another microphone above, and check it is not muted.",
    noInputSingle:
      "Check your microphone is not muted and its input volume is up.",
    listening: "Speak to test…",
    hearing: "We hear you",
  },
};
