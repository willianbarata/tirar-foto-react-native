// hooks/useFotoComprovanteDatabase.ts
import { useSQLiteContext } from "expo-sqlite";

export type FotoComprovanteDatabase = {
  imgCompId: number;
  nomeFoto: string;
  imagemCanhoto: string;
  comprovanteId: number;
};

export function useFotoComprovanteDatabase() {
  const database = useSQLiteContext();

  // Criar uma nova foto comprovante
  async function create(data: Omit<FotoComprovanteDatabase, "imgCompId">) {
    const statement = await database.prepareAsync(
      "INSERT INTO fotosComprovante (nomeFoto, imagemCanhoto, comprovanteId) VALUES ($nomeFoto, $imagemCanhoto, $comprovanteId)"
    );

    try {
      const result = await statement.executeAsync({
        $nomeFoto: data.nomeFoto,
        $imagemCanhoto: data.imagemCanhoto,
        $comprovanteId: data.comprovanteId,
      });

      const insertedRowId = result.lastInsertRowId.toLocaleString();
      return { insertedRowId };
    } catch (error) {
      throw error;
    } finally {
      await statement.finalizeAsync();
    }
  }

  // Buscar todas as fotos de um comprovante pelo ID da nota fiscal (comprovanteId)
  async function searchByComprovanteId(comprovanteId: number) {
    try {
      const query = "SELECT * FROM fotosComprovante WHERE comprovanteId = ?";
      const response = await database.getAllAsync<FotoComprovanteDatabase>(query, [comprovanteId]);
      
      return response;
    } catch (error) {
      throw error;
    }
  }


  // Atualizar os dados de uma foto comprovante
  async function update(data: FotoComprovanteDatabase) {
    const statement = await database.prepareAsync(
      "UPDATE fotosComprovante SET nomeFoto = $nomeFoto, imagemCanhoto = $imagemCanhoto, comprovanteId = $comprovanteId WHERE imgCompId = $imgCompId"
    );

    try {
      await statement.executeAsync({
        $imgCompId: data.imgCompId,
        $nomeFoto: data.nomeFoto,
        $imagemCanhoto: data.imagemCanhoto,
        $comprovanteId: data.comprovanteId,
      });
    } catch (error) {
      throw error;
    } finally {
      await statement.finalizeAsync();
    }
  }

  // Remover uma foto comprovante pelo ID
  async function remove(id: number) {
    try {
      await database.execAsync("DELETE FROM fotosComprovante WHERE imgCompId = " + id);
    } catch (error) {
      throw error;
    }
  }

  // Buscar uma foto comprovante pelo ID
  async function show(id: number) {
    try {
      const query = "SELECT * FROM fotosComprovante WHERE imgCompId = ?";
      const response = await database.getFirstAsync<FotoComprovanteDatabase>(query, [id]);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Função para remover uma foto do banco de dados pelo ID
async function deleteFotoComprovante(id: number) {
  try {
    await database.execAsync("DELETE FROM FotosComprovante WHERE imgCompId = " + id);
    
  } catch (error) {
    
    throw error; // Lançando o erro para ser tratado em outros lugares, se necessário
  }
}


  return { create, searchByComprovanteId, update, remove, show, deleteFotoComprovante };
}
