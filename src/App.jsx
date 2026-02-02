import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import Exchange from './pages/Exchange'

function App() {
  return (
    <BrowserRouter basename='/Currency_Conversion'>
      <Routes>
        <Route path="/" element={<Exchange />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
