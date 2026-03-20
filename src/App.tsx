import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material'
import { ConfigBuilderPage } from './pages/ConfigBuilderPage'
import { ValidationResultsPage } from './pages/ResultsPage'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1565c0' },
    secondary: { main: '#7b1fa2' },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiCard: {
      defaultProps: { elevation: 1 },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none' },
      },
    },
  },
})

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ConfigBuilderPage />} />
          <Route path="/runs" element={<ValidationResultsPage />} />
          <Route path="/runs/:runId" element={<ValidationResultsPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}