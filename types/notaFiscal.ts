import { FotoComprovante } from './fotoComprovante';
export type NotaFiscal = {
    compCanhId: number;  // ID único da nota fiscal
    empCodigo: number;   // Código da empresa
    numeroNota: string;  // Número da nota fiscal
    tipoNota: string;    // Tipo de nota fiscal
    chaveNota: string;   // Chave de acesso da nota fiscal
    fotosComprovante: FotoComprovante[];
  };
  