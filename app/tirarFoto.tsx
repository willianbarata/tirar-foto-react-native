import React, { useState, useRef } from "react";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Text, Button, StyleSheet, View, Image } from "react-native";
import { useRouter } from "expo-router"; // Usando useSearchParams

export default function TirarFoto() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false);
  const [photoFile, setPhotoFile] = useState<string | undefined>(undefined);

  const router = useRouter();  // Usando o router para navegação

  const cameraRef = useRef<CameraView>(null);

  
  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View>
        <Text>Você precisa dar permissão para acessar a câmera.</Text>
        <Button title="Pedir permissão" onPress={requestPermission} />
      </View>
    );
  }

  const handleCameraReady = () => {
    setCameraReady(true);
  };

  const handleTakePicture = async () => {
    if (cameraReady && cameraRef.current) {
      const options = {
        quality: 0.7,
        base64: true,
      };
      const foto = await cameraRef.current.takePictureAsync(options);

      if (foto) {
        setPhotoFile(foto.base64);
      }
    }
  };

  const handleSavePhoto = () => {

    router.navigate({
        pathname: "criarNota",
        params: { foto: photoFile }, // Passando o parâmetro como um objeto
      });
  };

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        onCameraReady={handleCameraReady}
      />
      <Button title="Tirar Foto" onPress={handleTakePicture} />
      {photoFile && (
        <View>
          <Image source={{ uri: `data:image/jpeg;base64,${photoFile}` }} style={styles.photo} />
          <Button title="Salvar Foto" onPress={handleSavePhoto} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    width: "100%",
    height: 500,
  },
  photo: {
    width: 150,
    height: 150,
  },
});
