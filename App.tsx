import { CameraView, useCameraPermissions } from 'expo-camera';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View, Image } from 'react-native';

export default function App() {

  const [permission, requestPermission] = useCameraPermissions();
  const [cameraReady, setCameraReady] = useState(false)
  const [photoFile, setPhotoFile] = useState<string | null>(null)

  const cameraRef = useRef<CameraView>(null)

  if(!permission){
    return <View />
  }

  if(!permission.granted){
    return(
      <View>
        <Text> Você precisa dar permissão para acessar a câmera.</Text>
        <Button title="Pedir permissão" onPress={requestPermission} />
      </View>
    )
  }

  const handleCameraReady = () => {
    setCameraReady(true);
  }

   const handleTakePicture = async () => {
      if(cameraReady && cameraRef.current){
          const options = {
            quality: 0.7,
            base64: true
          }
          const foto = await cameraRef.current.takePictureAsync(options);

          if(foto){
            
            setPhotoFile(foto.uri)
          }
      }
   }

  return (
    <>
      <View style={styles.container}>
        <CameraView 
              ref={cameraRef}
              style={styles.camera}
              onCameraReady={handleCameraReady}
              >
          
        </CameraView>
        
      </View>
      <View>
        <Button title='Tirar foto' onPress={handleTakePicture} />
      </View>
      <View>
      {
          photoFile && 
            <Image source={{uri: photoFile}} style={styles.photo}/>
      }
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  camera:{
    width: '100%',
    height: 500
  },
  photo:{
    width: 150,
    height: 150
  }
});
