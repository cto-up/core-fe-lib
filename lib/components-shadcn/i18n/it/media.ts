// The microphone check (MicCheck.vue): pick the input, then see it heard.
export default {
  mic: {
    label: "Microfono",
    default: "Microfono predefinito",
    test: "Prova il microfono",
    stopTest: "Interrompi la prova",
    level: "Livello del microfono",
    couldNotOpen: "Impossibile aprire questo microfono",
    noInput: "Non stiamo captando alcun suono.",
    noInputMulti:
      "Scegli un altro microfono sopra e controlla che non sia disattivato.",
    noInputSingle:
      "Controlla che il microfono non sia disattivato e che il volume sia alzato.",
    listening: "Parla per provare…",
    hearing: "Ti sentiamo",
  },
  // SpeakerCheck.vue: pick where the voices play, then hear it.
  speaker: {
    label: "Altoparlante",
    default: "Altoparlante predefinito",
    test: "Prova l'altoparlante",
    playing: "Riproduzione…",
    couldNotPlay: "Impossibile riprodurre su questo altoparlante",
    unsupported:
      "Questo browser riproduce l'audio sull'uscita scelta nelle impostazioni del dispositivo.",
  },
};
