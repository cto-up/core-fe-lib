// The microphone check (MicCheck.vue): pick the input, then see it heard.
export default {
  mic: {
    label: "Microfone",
    default: "Microfone predefinido",
    test: "Testar o microfone",
    stopTest: "Parar o teste",
    level: "Nível do microfone",
    couldNotOpen: "Não foi possível abrir este microfone",
    noInput: "Não estamos a captar qualquer som.",
    noInputMulti:
      "Escolha outro microfone acima e verifique se não está sem som.",
    noInputSingle:
      "Verifique se o microfone não está sem som e o volume de entrada está alto.",
    listening: "Fale para testar…",
    hearing: "Estamos a ouvir",
  },
  // SpeakerCheck.vue: pick where the voices play, then hear it.
  speaker: {
    label: "Altifalante",
    default: "Altifalante predefinido",
    test: "Testar o altifalante",
    playing: "A reproduzir…",
    couldNotPlay: "Não foi possível reproduzir neste altifalante",
    unsupported:
      "Este navegador reproduz o som na saída escolhida nas definições do dispositivo.",
  },
};
