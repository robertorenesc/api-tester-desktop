import { createTheme } from '@mui/material/styles'

/** Height of the app header bar (px). Layout heights below it are derived from this. */
export const HEADER_HEIGHT = 44

/** Height of every tab bar (MUI default is 48). */
export const TAB_HEIGHT = 34

declare module '@mui/material/styles' {
    interface Palette {
        tertiary: Palette['primary']
    }
    interface PaletteOptions {
        tertiary?: PaletteOptions['primary']
    }
}

const theme = createTheme({
    palette: {
        primary: {
            main: '#636B2F',
        },
        secondary: {
            main: '#BAC095',
        },
        tertiary: {
            main: '#D4DE95',
        },
    },
    spacing: 6.4, // 8 * 0.8 = 6.4 (20% reduction in spacing)
    typography: {
        fontSize: 12.88, // 16 * 0.7 * 1.15 = 12.88 (30% reduction + 15% increase)
        h1: {
            fontSize: '2.415rem', // 3rem * 0.7 * 1.15
        },
        h2: {
            fontSize: '2.0125rem', // 2.5rem * 0.7 * 1.15
        },
        h3: {
            fontSize: '1.61rem', // 2rem * 0.7 * 1.15
        },
        h4: {
            fontSize: '1.40875rem', // 1.75rem * 0.7 * 1.15
        },
        h5: {
            fontSize: '1.2075rem', // 1.5rem * 0.7 * 1.15
        },
        h6: {
            fontSize: '1.00625rem', // 1.25rem * 0.7 * 1.15
        },
        subtitle1: {
            fontSize: '0.805rem', // 1rem * 0.7 * 1.15
        },
        subtitle2: {
            fontSize: '0.704375rem', // 0.875rem * 0.7 * 1.15
        },
        body1: {
            fontSize: '0.805rem', // 1rem * 0.7 * 1.15
        },
        body2: {
            fontSize: '0.704375rem', // 0.875rem * 0.7 * 1.15
        },
        button: {
            fontSize: '0.704375rem', // 0.875rem * 0.7 * 1.15
        },
        caption: {
            fontSize: '0.60375rem', // 0.75rem * 0.7 * 1.15
        },
        overline: {
            fontSize: '0.60375rem', // 0.75rem * 0.7 * 1.15
        },
    },
    components: {
        MuiTextField: {
            defaultProps: {
                slotProps: {
                    inputLabel: {
                        style: { fontSize: '0.805rem' },
                    },
                    input: {
                        style: { fontSize: '0.805rem' },
                    },
                },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                root: {
                    fontSize: '0.805rem',
                },
            },
        },
        MuiMenuItem: {
            styleOverrides: {
                root: {
                    fontSize: '0.805rem',
                },
            },
        },
        MuiTabs: {
            styleOverrides: {
                root: {
                    minHeight: TAB_HEIGHT,
                },
            },
        },
        MuiTab: {
            styleOverrides: {
                root: {
                    fontSize: '0.704375rem',
                    minHeight: TAB_HEIGHT,
                    padding: '6px 12.8px',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: {
                    fontSize: '0.805rem',
                    padding: '9.6px', // 12px * 0.8 = 9.6px
                },
                head: {
                    paddingTop: 5,
                    paddingBottom: 5,
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    fontSize: '0.704375rem',
                    padding: '4.8px 12.8px', // 6px 16px * 0.8
                },
            },
        },
        MuiFormControlLabel: {
            styleOverrides: {
                label: {
                    fontSize: '0.805rem',
                },
            },
        },
        MuiListItemText: {
            styleOverrides: {
                primary: {
                    fontSize: '0.805rem',
                },
            },
        },
    },
})

export default theme
