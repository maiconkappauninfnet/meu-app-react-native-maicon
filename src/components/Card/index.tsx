import { useTheme } from "@/contexts/theme-provider";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";
import {
    Card,
    CardDescription,
    CardIconContainer,
    CardTextContainer,
    CardTitle
} from './styles';
import { CardProps } from "./type";

export default function CardCustom({
    title,
    description,
    icon,
    onClickCard,
}: CardProps) {
    const { themeStyle } = useTheme();

    return (
        <Card
            activeOpacity={0.85}
            onPress={onClickCard}
            bgColor={themeStyle.card}
        >
            <CardTextContainer>
                <CardTitle textColor={themeStyle.texto}>{title}</CardTitle>
                <CardDescription textColor={themeStyle.subtexto}>
                    {description}
                </CardDescription>
            </CardTextContainer>

            {icon && (
                <CardIconContainer>
                    <TouchableOpacity
                        activeOpacity={icon.onClick ? 0.6 : 1}
                        onPress={icon.onClick}
                    >
                        <Ionicons
                            onPress={onClickCard}
                            name={icon.name}
                            size={40}
                            color={icon.color || themeStyle.subtexto}
                        />
                    </TouchableOpacity>
                </CardIconContainer>
            )}
        </Card>
    );
}
