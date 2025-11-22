import { useSQLiteContext } from "expo-sqlite";
import { FotoComprovanteDatabase, useFotoComprovanteDatabase } from "./useFotoDatabase";

export type NotaFiscalDatabase = {
  compCanhId: number;
  empCodigo: number;
  numeroNota: string;
  tipoNota: string;
  chaveNota: string;
};

export function useNotaDatabase() {
  const database = useSQLiteContext();
  const { create: createFotoComprovante } = useFotoComprovanteDatabase(); 

  async function createNotaFiscalComFotos(data: Omit<NotaFiscalDatabase, "compCanhId">, fotos: string[]) {
    let notaFiscalId: number | null = null;

    try {
      // Criação da nota fiscal
      const statementNotaFiscal = await database.prepareAsync(
        "INSERT INTO notaFiscal (empCodigo, numeroNota, tipoNota, chaveNota) VALUES ($empCodigo, $numeroNota, $tipoNota, $chaveNota)"
      );

      const resultNotaFiscal = await statementNotaFiscal.executeAsync({
        $empCodigo: data.empCodigo,
        $numeroNota: data.numeroNota,
        $tipoNota: data.tipoNota,
        $chaveNota: data.chaveNota,
      });

      notaFiscalId = resultNotaFiscal.lastInsertRowId; // Armazena o ID da nota fiscal

      // Adiciona as fotos associadas à nota fiscal
      for (const foto of fotos) {
        await createFotoComprovante({
          nomeFoto: "foto" + Date.now(),
          imagemCanhoto: foto,
          comprovanteId: notaFiscalId, // Relaciona a foto à nota fiscal
        });
      }

      return { insertedRowId: notaFiscalId.toString() };
    } catch (error) {
      throw error;
    }
  }

  // Criar uma nova nota fiscal
  async function create(data: Omit<NotaFiscalDatabase, "compCanhId">) {
    const statement = await database.prepareAsync(
      "INSERT INTO notaFiscal (empCodigo, numeroNota, tipoNota, chaveNota) VALUES ($empCodigo, $numeroNota, $tipoNota, $chaveNota)"
    );

    try {
      const result = await statement.executeAsync({
        $empCodigo: data.empCodigo,
        $numeroNota: data.numeroNota,
        $tipoNota: data.tipoNota,
        $chaveNota: data.chaveNota,
      });

      const insertedRowId = result.lastInsertRowId.toLocaleString();
      return { insertedRowId };
    } catch (error) {
      throw error;
    } finally {
      await statement.finalizeAsync();
    }
  }

  // Buscar todas as notas fiscais
  async function searchAll() {
    try {
      const query = "SELECT * FROM notaFiscal";
      const response = await database.getAllAsync<NotaFiscalDatabase>(query);
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Buscar nota fiscal pelo número
  async function searchByName(numeroNota: string) {
    try {
      const query = "SELECT * FROM notaFiscal WHERE numeroNota LIKE ?";
      const response = await database.getAllAsync<NotaFiscalDatabase>(query, `%${numeroNota}%`);
      
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Atualizar dados de uma nota fiscal existente
  async function update(data: NotaFiscalDatabase) {
    const statement = await database.prepareAsync(
      "UPDATE notaFiscal SET empCodigo = $empCodigo, numeroNota = $numeroNota, tipoNota = $tipoNota, chaveNota = $chaveNota WHERE compCanhId = $compCanhId"
    );

    try {
      await statement.executeAsync({
        $compCanhId: data.compCanhId,
        $empCodigo: data.empCodigo,
        $numeroNota: data.numeroNota,
        $tipoNota: data.tipoNota,
        $chaveNota: data.chaveNota,
      });
    } catch (error) {
      throw error;
    } finally {
      await statement.finalizeAsync();
    }
  }

  // Remover uma nota fiscal pelo ID
  async function remove(id: number) {
    try {
      await database.execAsync("DELETE FROM notaFiscal WHERE compCanhId = " + id);
    } catch (error) {
      throw error;
    }
  }

  // Buscar uma nota fiscal pelo ID
  async function show(id: number) {
    try {
      const query = "SELECT * FROM notaFiscal WHERE compCanhId = ?";
      const response = await database.getFirstAsync<NotaFiscalDatabase>(query, [id]);
      return response;
    } catch (error) {
      throw error;
    }
  }

  async function deleteNotaComFotos(notaId: number) {
    
    try {
      // Primeiro, excluir as fotos associadas à nota
      const response = await database.execAsync("Delete FROM FotosComprovante WHERE comprovanteId = " + notaId);

      console.log("response")
      console.log(response)
      
      await deleteNota(notaId)
  
      console.log(`Nota com ID ${notaId} e suas fotos excluídas com sucesso`);
    } catch (error) {
      console.error(`Erro ao excluir nota com ID ${notaId} e suas fotos:`, error);
      throw error; // Lançando o erro para ser tratado em outros lugares, se necessário
    }
  }

  async function deleteNota(notaId: number) {
    console.log("deleteNota")
    try {
      
     // Preparando a query de exclusão
     const statement = await database.prepareAsync(
      "DELETE FROM notaFiscal WHERE compCanhId = ?"
    );

    // Executando a query com o parâmetro vinculado
    await statement.executeAsync([notaId]);

      console.log(`Nota com ID ${notaId} e suas fotos excluídas com sucesso`);
    } catch (error) {
      console.error(`Erro ao excluir nota com ID ${notaId} e suas fotos:`, error);
      throw error; // Lançando o erro para ser tratado em outros lugares, se necessário
    }
  }

  return { createNotaFiscalComFotos, create, searchAll, searchByName, update, remove, show, deleteNotaComFotos };
}
