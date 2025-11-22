export type FotoComprovante = {
    imgCompId: number;    // ID único da foto
    nomeFoto: string;     // Nome da foto
    imagemCanhoto: string; // Pode ser um caminho ou base64 da imagem
    comprovanteId: number; // ID da nota fiscal (relacionamento)
  };
  