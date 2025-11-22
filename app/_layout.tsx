import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { initializeDatabase } from "../data/initializeDatabase";

export default function RootLayout(){
    return(
        <SQLiteProvider databaseName="orcamento.db" onInit={initializeDatabase}>
            <Stack >
                <Stack.Screen name="index" options={{ title: 'home', headerShown: false}} />
                <Stack.Screen name="about" options={{ title: 'about'}} />
                <Stack.Screen name="tirarFoto" options={{ title: 'TirarFoto'}} />
                <Stack.Screen name="criarNota" options={{ title: 'CriarNota'}} />
            </Stack>
        </SQLiteProvider>
    )
}