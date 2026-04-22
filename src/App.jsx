import { BrowserRouter, Route, Routes } from 'react-router-dom'
import FanScreen from './screens/FanScreen'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FanScreen />} />
      </Routes>
    </BrowserRouter>
  )
}
