import React, { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, Alert, Image, Button, FlatList, ScrollView, Modal, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRouter, useLocalSearchParams } from 'expo-router'; // Use router, não route
import { Link } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useNotaDatabase } from "../data/useNotaDatabase";
import { useFotoComprovanteDatabase } from "../data/useFotoDatabase";
import { Picker } from "@react-native-picker/picker";
import DropDownPicker from "react-native-dropdown-picker";


type Query ={
    foto?:string;
}

export default function CriarNota() {
  const [empresa, setEmpresa] = useState("");
  const [numeroNota, setNumeroNota] = useState("");
  
  const [chaveNota, setChaveNota] = useState("");
  const [fotos, setFotos] = useState<string[]>([]); // Initialize as an empty array, not null
  const [photoFile, setPhotoFile] = useState<string | undefined>(undefined);
  const [permission, requestPermission] = useCameraPermissions()
  const [cameraReady, setCameraReady] = useState(false);
  
  const [open, setOpen] = useState(false);
  const [tipoNota, setTipoNota] = useState("");
  
  const { createNotaFiscalComFotos: createNotaFiscalComFotos } = useNotaDatabase();
  const { create: createFotoComprovante } = useFotoComprovanteDatabase();

  const codigoBarraLock = useRef(false)

  const [modalIsVisible, setModalIsVisible] = useState(false)
  const [modalIsVisibleFoto, setModalIsVisibleFoto] = useState(false)

  const { foto } = useLocalSearchParams<Query>()
  const navigation = useNavigation();
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();  // Use o router para navegar

    React.useEffect(() => {
    
    if (foto) {
        setFotos((prevFotos) => [...prevFotos, foto]);
    }
    }, [foto]);  // Isso será executado sempre que "photoUri" mudar

  // Adiciona a foto tirada à lista de fotos
  const handleAddPhoto = (photoUri: string) => {
    setFotos((prevFotos) => [...prevFotos, photoUri]);
  };

    // Método para lidar com as mudanças no dropdown
    const handleTipoNotaChange = (value: string) => {
      
      setTipoNota(value); // Atualiza o estado com o valor selecionado
    };

  const handleCameraReady = () => {
    setCameraReady(true);
  };

  // Função para escanear QR Code
 const handleQRCodeScan = async () => {
    
    try {
      const { granted } = await requestPermission()

      if(!granted){
        return Alert.alert("Camera", "Você precisa habilitar o uso da camera")
      }

      setModalIsVisible(true)
      codigoBarraLock.current = false
    } catch (error) {
      console.error(error)
    }
  };

  function handleFecharCamera(){
    setModalIsVisibleFoto(false)
  }

  function handleCodeBarra(data: string){
    
    setChaveNota(data);
    setModalIsVisible(false)
  }

  // Função para salvar os dados
  const saveData = async () => {
    if (!empresa || !numeroNota || !tipoNota ) {
      Alert.alert("Todos os campos são obrigatórios!");
      return;
    }
    
    try {
      
      const novaNotaFiscal = {
        empCodigo: Number(empresa),
        numeroNota,
        tipoNota,
        chaveNota,
      };

      // Chamando o método createNotaFiscalComFotos para salvar a nota fiscal e fotos
      const { insertedRowId } = await createNotaFiscalComFotos(novaNotaFiscal, fotos);

      Alert.alert("Dados salvos com sucesso!");
      navigation.goBack();
    } catch (error : any ) {
      Alert.alert("Erro ao salvar dados.", error.message);
    }
    
    
  };

  // Navegação para a tela de tirar foto
  const goToTirarFoto = () => {
    setModalIsVisibleFoto(true)
      
  };

  const handleTakePicture = async () => {
    if (cameraReady && cameraRef.current) {
      const options = {
        quality: 0.7,
        base64: true,
      };
      const foto = await cameraRef.current.takePictureAsync(options);
  
      if (foto && foto.base64) {
        setFotos((prevFoto): string[] => [
          ...prevFoto , // Spread previous photos (always an array)
          foto.base64,  // Add the new base64 string
        ]);
      }
      setModalIsVisibleFoto(false)
    }
  };
  
  const handleDeletePhoto = (index: number) => {
    setFotos((prevFotos) => prevFotos.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
          <View style={styles.primeiraLinha}>
              <View style={styles.empresa}>
                <TextInput
                  style={styles.input}
                  placeholder="Código da Empresa"
                  value={empresa}
                  onChangeText={setEmpresa}
                  keyboardType="numeric"
                />
              </View>
                <View style={styles.nota}>
                <TextInput
                  style={styles.input}
                  placeholder="Número da Nota"
                  value={numeroNota}
                  keyboardType="numeric"
                  onChangeText={setNumeroNota}
                />
            </View>
            
    </View>
    <View style={styles.segundaLinha}>
    
              <DropDownPicker
                open={open}
                value={tipoNota}
                items={[
                  { label: "NFE", value: "NFE" },
                  { label: "NFCE", value: "NFCE" },
                  { label: "SAT", value: "SAT" },
                  { label: "SEM NOTA", value: "SEM NOTA" },
                ]}
                setOpen={setOpen}
                setValue={(callback) => {
                  const newValue = typeof callback === "function" ? callback(tipoNota) : callback;
                  handleTipoNotaChange(newValue); // Chama a função de debug
                }}
                placeholder="Selecione o tipo da nota"
                style={styles.input} // Aplicando mesmo estilo dos outros campos
                dropDownContainerStyle={styles.dropdown} // Estilo da lista
              />
          </View>
          <View style={styles.terceiraLinha}>
            <TextInput
              style={styles.inputChave}
              placeholder="Chave da Nota"
              value={chaveNota}
              onChangeText={setChaveNota}
              keyboardType="numeric"
            />
          
            <Pressable style={styles.botaoCodigoBarra} onPress={handleQRCodeScan}>
              <Ionicons name="barcode" size={24} color="white" />
          </Pressable>
      </View>


      <View style={styles.container}>
        <Text style={styles.title}>Fotos Salvas</Text>

            <FlatList
              data={fotos}
              keyExtractor={(item, index) => `foto-${item}`}
              horizontal={true} // Habilita o deslizamento horizontal
              renderItem={({ item, index }) => (
                <View style={styles.imageContainer}>
                  <Image
                    source={{ uri: `data:image/jpeg;base64,${item}` }}
                    style={styles.image}
                  />
                  <TouchableOpacity 
                    style={styles.deleteButton} 
                    onPress={() => handleDeletePhoto(index)}
                  >
                    <Ionicons name="trash-outline" size={30} color="white" />
                  </TouchableOpacity>
                </View>
              )}
              contentContainerStyle={styles.listContainer}
              ListEmptyComponent={<Text>Nenhuma foto salva. Adicione uma!</Text>}
            />
    </View>


      <Modal visible={modalIsVisible} style={{ flex: 1}} >
        <CameraView style={{flex: 1}} 
                    facing="back" 
                    onBarcodeScanned={({data}) => {
                      if(data && !codigoBarraLock.current){
                          codigoBarraLock.current = true
                          setTimeout(() => handleCodeBarra(data), 500)
                      }
                    }}/>
        <View style={styles.footer}>
            <Button title="Cancelar" onPress={() => setModalIsVisible(false)} />
        </View>
      </Modal>

      <Modal visible={modalIsVisibleFoto} style={{ flex: 1 }}>
        <CameraView 
          style={{ flex: 1 }} 
          facing="back" 
          ref={cameraRef} 
          onCameraReady={handleCameraReady} 
        />
        
        <View style={styles.footerBotoesFoto}>
          <Pressable style={styles.botaoCancelar} onPress={handleFecharCamera}>
            <Ionicons name="close" size={30} color="white" />
          </Pressable>
          
          <Pressable style={styles.botaoTirarFoto} onPress={handleTakePicture}>
            <Ionicons name="camera" size={30} color="white" />
          </Pressable>
        </View>
      </Modal>

      <View style={styles.actionsContainer}>
        <Pressable
          style={styles.button}
          onPress={goToTirarFoto}  // Navegação para a tela de tirar foto
          >
            <Ionicons name="camera" size={24} color="white" />
            <Text style={styles.buttonText}>Tirar Foto</Text>
        </Pressable>
        <Pressable style={styles.button} onPress={saveData}>
          <Ionicons name="save" size={24} color="white" />
          <Text style={styles.buttonText}>Salvar</Text>
        </Pressable>
        <Link href="/" asChild style={[styles.button, styles.cancelButton]}>
          <Pressable>
            <Ionicons name="close" size={24} color="white" />
            <Text style={styles.buttonText}>Cancelar</Text>
          </Pressable>
        </Link>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f8f8f8",
  },
  primeiraLinha: {
    
    flexDirection: 'row'
  },
  empresa: {
    flex: 1,
  },
  nota: {
    flex: 1
  },
  segundaLinha: {
    
    flexDirection: 'row'
  },
  terceiraLinha:{
    flexDirection: 'row',
    alignItems: 'center'
  },
  inputChave:{
    width: "85%",
    height: 50,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingLeft: 10,
    marginBottom: 5,
  },
  botaoCodigoBarra: {
    width: 50,  // Tamanho fixo para o botão
    height: 50,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginLeft: 10,  // Dá um espaçamento entre o input e o ícone
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    paddingLeft: 10,
    marginBottom: 5,
  },
  button: {
    width: "100%",
    height: 50,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginVertical: 10,
    flexDirection: "row",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    marginLeft: 8,
  },
  cancelButton: {
    backgroundColor: "#FF6347",
  },
  actionsContainer: {
    flexDirection: "column",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 20,
  },
  imagePreview: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginVertical: 10,
    resizeMode: 'cover', // Garantindo que a imagem não fique distorcida
  },
  imageContainer: {
    marginHorizontal: 10, // Espaço entre as imagens no carrossel
    position: 'relative', // Necessário para o botão de excluir
  },
  listContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 300, // Tamanho das imagens
    height: 300,
    borderRadius: 10,
  },
  footer: {
    position: "absolute",
    bottom: 32,
    left: 32,
    right: 32
  },
  botaoTirarFoto: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',  // Branco com transparência
    borderRadius: 25,  // Fazendo o botão ficar redondo
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerBotoesFoto: {
    position: 'absolute',  // Fixando a barra de botões na parte inferior
    bottom: 20,  // Distância do fundo da tela (ajustável conforme necessário)
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',  // Espaçamento entre os botões
    paddingHorizontal: 20,  // Espaçamento para os botões não colarem nas bordas
    zIndex: 1,  // Garante que os botões fiquem acima da câmera
    alignItems: 'center',  // Alinha verticalmente os botões
  },
  botaoCancelar: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',  // Branco com transparência
    borderRadius: 25,  // Fazendo o botão ficar redondo
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    position: 'absolute',
    bottom: 10, // Posição do botão de lixeira
    right: 10, // Alinha à direita
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Fundo semitransparente
    borderRadius: 25, // Redondo
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  dropdown: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
  },
  
});
