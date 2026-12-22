// The microphone check (MicCheck.vue): pick the input, then see it heard.
export default {
  mic: {
    label: "Micrófono",
    default: "Micrófono predeterminado",
    test: "Probar el micrófono",
    stopTest: "Detener la prueba",
    level: "Nivel del micrófono",
    couldNotOpen: "No se pudo abrir este micrófono",
    noInput: "No estamos captando ningún sonido.",
    noInputMulti:
      "Elige otro micrófono arriba y comprueba que no esté silenciado.",
    noInputSingle:
      "Comprueba que tu micrófono no esté silenciado y que el volumen de entrada esté alto.",
    listening: "Habla para probar…",
    hearing: "Te oímos",
  },
  // SpeakerCheck.vue: pick where the voices play, then hear it.
  speaker: {
    label: "Altavoz",
    default: "Altavoz predeterminado",
    test: "Probar el altavoz",
    playing: "Reproduciendo…",
    couldNotPlay: "No se pudo reproducir en este altavoz",
    unsupported:
      "Este navegador reproduce el sonido en la salida elegida en los ajustes de tu dispositivo.",
  },
};
