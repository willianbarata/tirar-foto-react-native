import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Alert, ActivityIndicator } from "react-native";
import { Link } from "expo-router";
import { useNotaDatabase } from "../data/useNotaDatabase";
import { useFotoComprovanteDatabase } from "../data/useFotoDatabase";
import NetInfo from "@react-native-community/netinfo";
import axios from "axios";
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';

// Definir a URL da API de envio
//const API_URL = "http://solucaosistemasctdv.ddns.net:8091/api/ComprovanteCanhoto/adicionar";
const API_URL = "https://cm2.redes.webdisk.net.br:9443/api/ComprovanteCanhoto/adicionar";
const API_CEP = "https://viacep.com.br/ws/15805205/json/";

// Função para verificar a conexão com a internet
const verificarConexao = async () => {
  const estadoConexao = await NetInfo.fetch();
  return estadoConexao.isConnected;
};

// Função para enviar as notas
export default function Screen() {
  const [notas, setNotas] = useState<any[]>([]);

  const { searchAll } = useNotaDatabase();
  const { searchByComprovanteId, deleteFotoComprovante } = useFotoComprovanteDatabase();
  const { deleteNotaComFotos } = useNotaDatabase()

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchNotas = async () => {
      try {
        const allNotas = await searchAll(); // Buscando todas as notas no banco de dados
        const notasComFotos = await Promise.all(
          allNotas.map(async (nota) => {
            // Para cada nota, buscar as fotos associadas
            const fotos = await searchByComprovanteId(nota.compCanhId); 
            return { ...nota, fotos: fotos.map(foto => foto.imagemCanhoto) };
          })
        );
        setNotas(notasComFotos); // Atualiza o estado com as notas e suas fotos
      } catch (error) {
        Alert.alert("Erro", "Não foi possível carregar as notas e fotos.");
      }
    };

    fetchNotas();
  }, [searchAll]);


  // Função para excluir uma nota e suas fotos
  const excluirNota = async (compCanhId: number) => {
    try {

        console.log("Excluir nota 00000001")
      // Excluir a nota fiscal do banco de dados
      await deleteNota(compCanhId);

      console.log(`Nota excluída com sucesso: ${compCanhId}`);

      // Recarregar as notas após exclusão
      const allNotas = await searchAll();
      setNotas(allNotas);
      Alert.alert("Sucesso", "Nota e suas fotos foram excluídas com sucesso!");
    } catch (error) {
      console.error("Erro ao excluir nota:", error);
      Alert.alert("Erro", "Erro ao excluir nota e fotos.");
    }
  };

  // Função para excluir a nota fiscal do banco de dados
  const deleteNota = async (compCanhId: number) => {
    try {
      // Excluir a nota fiscal do banco de dados
      console.log(`Excluindo nota com ID: ${compCanhId}`);
      // Implementar a exclusão no banco
      const retorno = await deleteNotaComFotos(compCanhId)
    } catch (error) {
      console.error("Erro ao excluir nota:", error);
    }
  };

  const consultaAPI = async () => {

    const notaParaEnvio = {
      compCanhId: 0,
      empCodigo: 1,
      numeroNota: "333333333",
      chaveNota: "",
      tipoNota: "NFE",
      fotosComprovante: [
        {
          imgCompId: 0,
          imagemCanhoto: "hafsuhfpsduashfpushas .... ",
          nomeFoto: "foto0.8845393830277102",
          comprovanteId: 0,
        }
      ],
    };

      try {
    // Requisição POST com axios
    const response = await axios.post(API_URL, notaParaEnvio, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json' // Cabeçalho Content-Type para JSON
      },
    });

    // Verificar resposta da API
        if (response.status === 200) {
          console.log("Nota enviada com sucesso:", response.data);
          Alert.alert("Sucesso", "Nota enviada com sucesso!");
        } else {
          console.error("Erro na resposta da API:", response.status);
          Alert.alert("Erro", `Erro na resposta da API: ${response.status}`);
        }
      } catch (error) {
        console.error("Erro ao enviar a nota:", error.response?.data || error.message);
        if (error.response?.status === 400) {
          Alert.alert("Erro", "Dados inválidos ou incompletos.");
        } else {
          Alert.alert("Erro", "Erro ao comunicar com a API.");
        }
      }

  }

  // Função para enviar as notas
  const enviarNotasEmBloco = async () => {

    setIsLoading(true);

    const temInternet = await verificarConexao();

    if (!temInternet) {
      setIsLoading(false);
      Alert.alert("Sem Conexão", "Você não está conectado à internet.");
      return;
    }
  
    if (notas.length === 0) {
      setIsLoading(false);
      Alert.alert("Erro", "Nenhuma nota fiscal encontrada.");
      return;
    }

    try {
      // Enviar uma nota por vez
      for (const nota of notas) {
      const notaParaEnvio = {
          compCanhId: 0,
          empCodigo: nota.empCodigo,
          numeroNota: nota.numeroNota,
          chaveNota: nota.chaveNota || "",
          tipoNota: nota.tipoNota,
          fotosComprovante: (nota.fotos || []).map((foto: any) => ({
            imgCompId: 0,
            imagemCanhoto: foto,
            nomeFoto: `foto${Math.random()}`,
            comprovanteId: 0,
          })),
        };

        try {
          
          const response = await axios.post(API_URL, notaParaEnvio, {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
			        'Accept': 'application/json'
            },
          });
  
          if (response.status === 200) {
            Alert.alert(`Nota enviada com sucesso: ${nota.compCanhId}`);
           
            await deleteNota(nota.compCanhId);
          } else {
            console.error(`Erro ao enviar nota ${nota.compCanhId}:`, response.status);
            Alert.alert("Erro", `A API retornou um status inesperado: ${response.status}`);
          }
        } catch (error: any) {
          console.error(`Erro ao enviar nota ${nota.compCanhId}:`, error.response?.data || error.message);
          
          if (error.response?.status === 400) {
            Alert.alert("Erro", `Nota ${nota.compCanhId} não pôde ser enviada. Verifique os dados.`);
          } else {
            Alert.alert("Erro", `Erro ao comunicar com a API para nota ${nota.compCanhId}. Nota envio compCanhId: ${notaParaEnvio.compCanhId} FotosComprovante imgCompId: ${notaParaEnvio.fotosComprovante[0].imgCompId} Foto comprovante comprovanteId. ${notaParaEnvio.fotosComprovante[0].comprovanteId}`);
          }
        }
      }
  
      
    } catch (error) {
      console.error("Erro ao processar notas:", error);
      Alert.alert("Erro", "Erro ao processar as notas.");
    } finally {
      setIsLoading(false); // Sempre desativar o carregamento no final
    }
  };
  

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notas Fiscais Cadastradas</Text>

      {/* Botão para criar uma nova nota */}
      <Link href="/criarNota" asChild>
        <Pressable style={styles.createButton}>
          <Text style={styles.createButtonText}>Criar Nova Nota</Text>
        </Pressable>
      </Link>

      {isLoading ? (
        // Exibir indicador de carregamento enquanto aguarda
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      ) : <></> }

<Pressable onPress={enviarNotasEmBloco} style={styles.createButton}>
        <Text style={styles.createButtonText}>Enviar Notas</Text>
      </Pressable>
      

      <Pressable onPress={() => consultaAPI()} style={styles.createButton}>
        <Text style={styles.createButtonText}>consultaAPI</Text>
      </Pressable>
      

      <ScrollView style={styles.notasList}>
        {notas.length === 0 ? (
          <Text>No notes available.</Text>
        ) : (
          notas.map((nota, index) => (
            <View key={index} style={styles.notaItem}>
                 <View style={styles.contentContainer}>
                <View style={styles.notaInfo}>
                <Text style={styles.notaText}>ID: {nota.compCanhId} </Text>
                  <Text style={styles.notaText}>Empresa: {nota.empCodigo}</Text>
                  <Text style={styles.notaText}>Número da Nota: {nota.numeroNota}</Text>
                  <Text style={styles.notaText}>Tipo: {nota.tipoNota}</Text>
                  <Text style={styles.notaText}>Chave nota: {nota.chaveNota} </Text>
                  
                </View>
                <Pressable
                  onPress={() => excluirNota(nota.compCanhId)}
                  style={styles.rightDeleteButton} // Botão alinhado à direita
                >
                  <Ionicons name="trash-outline" size={24} color="white" />
                </Pressable>

              </View>
              <View style={styles.fotosContainer}>
                  
                  <Text > Número Fotos: {nota.fotos.length}</Text>
                </View>
            </View>
          ))
        )}
      </ScrollView>


    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f8f8f8",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  createButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginBottom: 20,
  },
  createButtonText: {
    color: "white",
    fontSize: 18,
  },
  deleteButton: {
    width: "100%",
    height: 50,
    backgroundColor: "#F44336", // Cor vermelha para o botão de excluir
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginTop: 20,
  },
  deleteButtonText: {
    color: "white",
    fontSize: 18,
  },
  notasList: {
    width: "100%",
  },
  notaItem: {
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
  },
  notaText: {
    fontSize: 16,
    marginBottom: 5,
  },
  fotosContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 10,
    margin: 5,
  },
  contentContainer: {
    flexDirection: "row", // Alinha o conteúdo e o botão lado a lado
    alignItems: "center", // Alinha verticalmente
    justifyContent: "space-between", // Espaço entre conteúdo e botão
  },
  notaInfo: {
    flex: 1, // Garante que o texto ocupe o máximo possível
  },
  rightDeleteButton: {
    width: 50, // Tamanho do botão
    height: 50,
    backgroundColor: "#FF6347", // Cor de fundo do botão
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 25, // Botão redondo
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 10,
    color: "#4CAF50",
  }
});
