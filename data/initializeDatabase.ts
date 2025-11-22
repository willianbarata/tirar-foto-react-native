import { type SQLiteDatabase } from "expo-sqlite";

// Função para inicializar o banco de dados com as tabelas necessárias
export async function initializeDatabase(database: SQLiteDatabase) {
  // Executando comandos SQL para criar as tabelas necessárias no banco de dados
  await database.execAsync(`
    
    -- Tabela para armazenar as informações da nota fiscal
    CREATE TABLE IF NOT EXISTS notaFiscal (
      compCanhId INTEGER PRIMARY KEY AUTOINCREMENT,  -- ID único da nota fiscal
      empCodigo INTEGER NOT NULL,                    -- Código da empresa (referência de empresa)
      numeroNota TEXT NOT NULL,                      -- Número da nota fiscal
      tipoNota TEXT NOT NULL,                        -- Tipo de nota fiscal
      chaveNota TEXT NOT NULL                        -- Chave da nota fiscal (chave de acesso)
    );
    
    -- Tabela para armazenar as fotos associadas à nota fiscal
    CREATE TABLE IF NOT EXISTS fotosComprovante (
      imgCompId INTEGER PRIMARY KEY AUTOINCREMENT,  -- ID único da foto
      nomeFoto TEXT NOT NULL,                       -- Nome da foto (pode ser o nome do arquivo)
      imagemCanhoto BLOB,                           -- Dados binários da imagem (foto em si)
      comprovanteId INTEGER,                        -- ID da nota fiscal (chave estrangeira)
      FOREIGN KEY (comprovanteId) REFERENCES notaFiscal(compCanhId)  -- Relacionamento com a tabela notaFiscal
    );
    
  `);

  const retorno = await database.execAsync("SELECT name FROM sqlite_master WHERE type='table' AND name='fotosComprovante'");
    console.log("Tabela FotosComprovante existe?", retorno);
}
