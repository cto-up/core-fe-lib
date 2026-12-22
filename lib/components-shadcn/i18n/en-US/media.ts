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
  // SpeakerCheck.vue: pick where the voices play, then hear it.
  speaker: {
    label: "Speaker",
    default: "Default speaker",
    test: "Test speaker",
    playing: "Playing…",
    couldNotPlay: "Could not play on this speaker",
    unsupported:
      "This browser plays sound on the output chosen in your device's settings.",
  },
};
