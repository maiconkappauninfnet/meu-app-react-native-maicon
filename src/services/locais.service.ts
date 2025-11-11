import { KEYS_STORAGE } from "@/constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LatLng } from "react-native-maps";

export interface LocalVisitado {
    id: string;
    nome: string;
    dataVisita: string;
    nota: number;
    comentario: string;
    marker?: {
        coordinator: LatLng;
        title?: string;
        description?: string;
    };
}

export async function getLocais(): Promise<LocalVisitado[]> {
    try {
        const data = await AsyncStorage.getItem(KEYS_STORAGE.LOCAIS);
        if (data) return JSON.parse(data);
    } catch (e) {
        console.error(e);
    }
    return [];
}

export async function getLocalById(id: string): Promise<LocalVisitado | undefined> {
    const locais = await getLocais();
    return locais.find((item) => item.id === id);
}

export async function removeLocalById(id: string): Promise<boolean> {
    try {
        const locais = await getLocais();
        const novos = locais.filter((item) => item.id !== id);
        await AsyncStorage.setItem(KEYS_STORAGE.LOCAIS, JSON.stringify(novos));
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

export async function createLocal(newLocal: Omit<LocalVisitado, "id">): Promise<boolean> {
    const novoComId = { ...newLocal, id: new Date().getTime().toString() };
    try {
        const locais = await getLocais();
        locais.push(novoComId);
        await AsyncStorage.setItem(KEYS_STORAGE.LOCAIS, JSON.stringify(locais));
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}

export async function updateLocal(local: LocalVisitado): Promise<boolean> {
    try {
        const locais = await getLocais();
        const atualizados = locais.map((item) => (item.id === local.id ? local : item));
        await AsyncStorage.setItem(KEYS_STORAGE.LOCAIS, JSON.stringify(atualizados));
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}
