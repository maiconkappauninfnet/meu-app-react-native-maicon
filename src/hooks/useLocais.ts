import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";
import { getLocais, LocalVisitado } from "@/services/locais.service";

interface LocaisState {
  isLoading: boolean;
  isError: boolean;
  locais: LocalVisitado[];
}

export const useLocais = () => {
  const [state, setState] = useState<LocaisState>({
    isLoading: true,
    isError: false,
    locais: [],
  });

  const carregarLocais = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, isError: false }));
      const locais = await getLocais();
      setState({ locais, isLoading: false, isError: false });
    } catch (error) {
      console.error("❌ Erro ao carregar locais:", error);
      setState({ locais: [], isLoading: false, isError: true });
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregarLocais();
    }, [carregarLocais])
  );

  return {
    locais: state.locais,
    isLoading: state.isLoading,
    isError: state.isError,
    refetch: carregarLocais, 
  };
};
