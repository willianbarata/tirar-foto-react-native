import { Link } from "expo-router";
import { View, Text, StyleSheet, Pressable } from "react-native";

export default function Screen(){
    return(
        <View style={styles.container}>
            <Text > Tela Sobre</Text>
             <Link href='/about' asChild> 
                            <Pressable style={styles.button}>
                                <Text> Ir para Sobre</Text>
                            </Pressable>
                        </Link>
        </View>
    );
}

const styles = StyleSheet.create({
    container:{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    button: {
        width: 200,
        height: 40,
        backgroundColor: '#FF0000',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 10
    }
});