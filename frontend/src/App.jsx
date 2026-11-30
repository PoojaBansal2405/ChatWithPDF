import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Dashboard from "./pages/Dashboard";
import Notebook from "./pages/Notebook";


function App() {
  

  return (
     <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/notebook/:notebookId" element={<Notebook />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
