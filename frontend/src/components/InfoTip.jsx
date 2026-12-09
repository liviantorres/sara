import React, { useRef, useState } from "react";
import { Info } from "lucide-react";

// Ícone (i) que mostra, ao passar o mouse ou ao focar com o teclado,
// o que um indicador significa e como é calculado.
// A caixa abre para o lado que tiver espaço, para não ser cortada na borda da tela.
export default function InfoTip({ text }) {
    const ref = useRef(null);
    const [lado, setLado] = useState("centro");

    if (!text) return null;

    const posicionar = () => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        if (r.right > window.innerWidth - 170) setLado("direita");
        else if (r.left < 170) setLado("esquerda");
        else setLado("centro");
    };

    const posicao =
        lado === "direita"
            ? "right-0"
            : lado === "esquerda"
                ? "left-0"
                : "left-1/2 -translate-x-1/2";

    return (
        <span
            ref={ref}
            className="group relative inline-flex items-center"
            onMouseEnter={posicionar}
            onFocus={posicionar}
        >
            <button
                type="button"
                aria-label="Como este número é calculado"
                className="text-gray-400 hover:text-[#1D4ED8] focus:text-[#1D4ED8] focus:outline-none"
            >
                <Info size={15} />
            </button>
            <span
                role="tooltip"
                className={`pointer-events-none invisible absolute top-6 z-50 w-72 whitespace-pre-line rounded-md border border-gray-200 bg-white p-3 text-left text-xs font-normal leading-5 text-gray-700 opacity-0 shadow-lg transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 ${posicao}`}
            >
                {text}
            </span>
        </span>
    );
}
