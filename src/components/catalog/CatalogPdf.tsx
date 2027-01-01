import Image from "next/image";
import { CatalogDownloadButton } from "./CatalogDownloadButton";

export function CatalogPdf({ total, className = "" }: { total: number; className?: string }) {
  return (
    <div className={`pdf-piece ${className}`}>
      <Image
        src="/catalog/capa.webp"
        alt=""
        width={312}
        height={367}
        unoptimized
        className="pdf-piece-cover"
      />
      <div className="pdf-piece-copy">
        <h3 className="font-display text-display-md">Catálogo em PDF</h3>
        <p className="mt-2 text-body-md">
          Os {total.toLocaleString("pt-BR")} itens com código, para consultar sem
          internet.
        </p>
      </div>
      <CatalogDownloadButton
        variant="solid"
        label="Baixar PDF (3 MB)"
        className="pdf-piece-button"
      />
    </div>
  );
}
