import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DadosSlideHero } from "./dados-slides-hero";

interface PropsControlosHero {
  slides: DadosSlideHero[];
  indiceAtual: number;
  emReproducao: boolean;
  aoMudarSlide: (novoIndice: number) => void;
  aoAlternarReproducao: () => void;
  aoRetroceder: () => void;
  aoAvancar: () => void;
}

/**
 * Controlos discretos do Hero: setas laterais em ecrãs maiores;
 * sem pontos inferiores para manter o cartão limpo e livre.
 */
export function ControlosHero({
  aoRetroceder,
  aoAvancar,
}: PropsControlosHero) {
  return (
    <>
      <button
        type="button"
        onClick={aoRetroceder}
        aria-label="Slide anterior"
        className="hidden sm:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 md:w-13 md:h-13 rounded-full bg-black/35 hover:bg-black/65 text-white border border-white/25 backdrop-blur-md shadow-xl items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ChevronLeft className="w-6 h-6 text-white" />
      </button>

      <button
        type="button"
        onClick={aoAvancar}
        aria-label="Próximo slide"
        className="hidden sm:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-30 w-11 h-11 md:w-13 md:h-13 rounded-full bg-black/35 hover:bg-black/65 text-white border border-white/25 backdrop-blur-md shadow-xl items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
      >
        <ChevronRight className="w-6 h-6 text-white" />
      </button>
    </>
  );
}
