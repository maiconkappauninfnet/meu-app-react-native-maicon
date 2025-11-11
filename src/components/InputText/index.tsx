// InputText/index.tsx
import { useTheme } from "@/contexts/theme-provider";
import { StyledInput } from "./styles";
import { InputTextProps } from "./types";

export default function InputText(props: InputTextProps) {
    const { themeStyle } = useTheme();

    return (
        <StyledInput
            {...props}
            placeholder={props.placeholder || "Digite aqui..."}
            placeholderTextColor={themeStyle.subtexto}
            style={[
                {
                    color: themeStyle.texto,
                    backgroundColor: themeStyle.card,
                    borderColor: themeStyle.cardBorder,
                },
                props.style,
            ]}
        />
    );
}
