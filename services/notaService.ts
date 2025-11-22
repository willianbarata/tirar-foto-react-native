// services/notaService.ts
import axios from "axios";
import { useSQLiteContext } from "expo-sqlite";
import { FotoComprovanteDatabase } from "../data/useFotoDatabase";

const API_URL = "http://solucaosistemasctdv.ddns.net:8091/api/ComprovanteCanhoto/adicionar";

// Função para enviar as notas fiscais
export async function enviarNotas(notas: any[]) {
  const database = useSQLiteContext();
  console.log("CHEGOU DENTRO DO ENVIAR NOTAS")

  try {

        const query = "SELECT * FROM fotosComprovante WHERE comprovanteId = ?";
        const response = await database.getAllAsync<FotoComprovanteDatabase>(query, [notas[0].compCanhId]);
        
    //const response = await axios.post(API_URL, notas);
    console.log("Enviou")
    
    return null //response.data; // Resposta de sucesso
  } catch (error) {
    console.error("Erro ao enviar notas: ");
    throw new Error("Erro ao enviar notas");
  }
}


