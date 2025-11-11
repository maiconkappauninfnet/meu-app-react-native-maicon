import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState
} from 'react';

interface ThemeStyle {
    primary: string;
    subtexto: string;
    cardBorder: string;
    card: string;
    background: string;
    texto: string;
    titulo: string;
}

type Themes = 'light' | 'dark'

interface ThemeContextStyle {
    theme: Themes,
    themeStyle: ThemeStyle,
    toggleTheme: () => void
}

const defaultContextValue: ThemeContextStyle = {
    theme: 'light',
    themeStyle: {
        primary: '#0000',
        subtexto: '#0000',
        cardBorder: '#0000',
        card: '#0000',
        background: '#FFF',
        titulo: '#FFF',
        texto: '#000'
    },
    toggleTheme: () => { },
}

const ThemeContext = createContext<ThemeContextStyle>(defaultContextValue);

export function ThemeProvider({ children }: {
    children: React.JSX.Element
}) {

    const [theme, setTheme] = useState<Themes>('light');

    const toggleTheme = useCallback(() => {
        setTheme(prev => prev === 'light' ? 'dark' : 'light')
    }, [])

    const themeStyle: ThemeStyle = theme === 'light' ? {
        primary: '#0000',
        cardBorder: '#00000023',
        card: '#0000',
        background: '#FFF',
        titulo: '#000000ff',
        texto: '#000',
        subtexto: '#201d1dff',
    } : {
        primary: '#000000',
        cardBorder: '#000000ff',
        card: '#0505053f',
        background: '#000000ff',
        titulo: '#ffffffff',
        texto: '#ffffffff',
        subtexto: '#ceccccff',
    }

    const contextValue: ThemeContextStyle = useMemo(() => ({
        theme,
        themeStyle,
        toggleTheme
    }), [theme, toggleTheme]);

    return (
        <ThemeContext.Provider value={contextValue}>
            {children}
        </ThemeContext.Provider>
    )
}

export const useTheme = () => useContext(ThemeContext);